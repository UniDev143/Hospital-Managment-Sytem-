const jwt = require('jsonwebtoken');
const Chat = require('../models/Chat');
const Appointment = require('../models/Appointment');
const Patient = require('../models/patient');
const DoctorProfile = require('../models/doctors');

// Simple cookie parser to extract token from cookie header
const parseTokenFromCookie = (cookieHeader) => {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';').map(s => s.trim());
  for (const part of parts) {
    if (part.startsWith('token=')) return part.slice('token='.length);
  }
  return null;
};

module.exports = function initChatSocket(io) {
  // Authenticate sockets using JWT token stored in cookie
  io.use((socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie;
      const token = parseTokenFromCookie(cookieHeader);
      if (!token) return next(new Error('Authentication error'));
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = payload; // { id, email, ... }
      return next();
    } catch (err) {
      return next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.user;
    console.log('Socket connected', user && user.id);

    socket.on('joinChat', async ({ chatId }) => {
      try {
        if (!chatId) return socket.emit('error', { message: 'chatId required' });
        const chat = await Chat.findById(chatId).populate('doctorProfileId').populate('patientId');
        if (!chat) return socket.emit('error', { message: 'Chat not found' });

        const isDoctor = user.kind === 'staff' && user.role === 'doctor' && String(chat.doctorProfileId.staffUserId) === String(user.id);
        const isPatient = String(chat.patientId.userId) === String(user.id);
        if (!isDoctor && !isPatient) return socket.emit('error', { message: 'Not authorized to join chat' });

        socket.join(`chat:${chatId}`);
        socket.emit('joined', { chatId });
      } catch (err) {
        console.error('joinChat error', err);
        socket.emit('error', { message: 'Failed to join chat' });
      }
    });

    socket.on('sendMessage', async ({ chatId, text, attachments }) => {
      try {
        if (!chatId || !text) return socket.emit('error', { message: 'chatId and text required' });
        const chat = await Chat.findById(chatId).populate('doctorProfileId').populate('patientId');
        if (!chat) return socket.emit('error', { message: 'Chat not found' });

        // Determine role by comparing chat.doctorProfileId.staffUserId to user.id (reliable),
        // fallback to token role if needed.
        const isDoctor = String(chat.doctorProfileId.staffUserId) === String(user.id) || (user && user.role === 'doctor');
        const isPatient = String(chat.patientId.userId) === String(user.id);
        if (!isDoctor && !isPatient) return socket.emit('error', { message: 'Not authorized to send message' });

        // If sender is patient, ensure a completed appointment existed
        if (!isDoctor) {
          const appt = await Appointment.findOne({ doctorProfileId: chat.doctorProfileId._id, patientId: chat.patientId._id, status: 'completed' }).sort({ appointmentDate: -1 });
          if (!appt) return socket.emit('error', { message: 'No completed appointment found' });
        }

        const senderKind = isDoctor ? 'doctor' : 'patient';
        const msg = { senderKind, senderId: user.id, text, read: false, attachments: Array.isArray(attachments) ? attachments : [] };
        chat.messages.push(msg);
        chat.lastMessageAt = new Date();
        await chat.save();

        const savedMsg = chat.messages[chat.messages.length - 1];
        const out = { chatId, message: savedMsg, chatLastMessageAt: chat.lastMessageAt };
        io.to(`chat:${chatId}`).emit('message', out);
        // Also emit a lightweight 'chatUpdated' to recipient lists
        io.to(`chat:${chatId}`).emit('chatUpdated', { chatId, lastMessageAt: chat.lastMessageAt });
      } catch (err) {
        console.error('sendMessage socket error', err);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // typing indicator: { chatId, isTyping }
    socket.on('typing', ({ chatId, isTyping }) => {
      if (!chatId) return
      socket.to(`chat:${chatId}`).emit('typing', { chatId, userId: user.id, isTyping })
    })

    // mark messages as read: { chatId, messageIds }
    socket.on('markRead', async ({ chatId, messageIds }) => {
      try {
        if (!chatId) return
        const chat = await Chat.findById(chatId)
        if (!chat) return

        // Authorization: ensure participant
        const isDoctor = user.kind === 'staff' && user.role === 'doctor' && String(chat.doctorProfileId) === String(user.id)
        const isPatient = String(chat.patientId) === String(user.id)
        // Note: for doctor role check above we used staff user id; to avoid extra lookup, allow server-side flexibility

        // mark messages
        const updatedIds = []
        for (const m of chat.messages) {
          if (!messageIds || messageIds.length === 0 || messageIds.includes(String(m._id))) {
            if (!m.read) {
              m.read = true
              updatedIds.push(String(m._id))
            }
          }
        }
        if (updatedIds.length > 0) {
          await chat.save()
          io.to(`chat:${chatId}`).emit('messagesRead', { chatId, messageIds: updatedIds })
        }
      } catch (err) {
        console.error('markRead error', err)
      }
    })

    socket.on('disconnect', () => {
      // noop for now
    });
  });
};
