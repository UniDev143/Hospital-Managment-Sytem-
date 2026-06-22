const { validationResult } = require('express-validator');
const Chat = require('../models/Chat');
const Appointment = require('../models/Appointment');
const Patient = require('../models/patient');
const DoctorProfile = require('../models/doctors');

// Helper: ensure there is at least one completed appointment between user and doctor
const hasCompletedAppointment = async ({ userId, patientId, doctorProfileId }) => {
  // If we have a patientId, check by patientId
  const query = {
    doctorProfileId,
    status: 'completed',
  };

  if (patientId) {
    query.patientId = patientId;
  } else if (userId) {
    query.userId = userId;
  } else {
    return false;
  }

  const appt = await Appointment.findOne(query).sort({ appointmentDate: -1 });
  return !!appt;
};

// Create or get chat and append a message
const sendMessage = async (req, res) => {
  try {
    const { doctorProfileId, patientId, text } = req.body;
    const sender = req.user; // { id, email, role?, kind? }

    if (!doctorProfileId || !patientId || !text) {
      return res.status(400).json({ message: 'doctorProfileId, patientId and text are required' });
    }

    // Verify doctor/ patient existence
    const doctor = await DoctorProfile.findById(doctorProfileId);
    const patient = await Patient.findById(patientId);
    if (!doctor || !patient) {
      return res.status(404).json({ message: 'Doctor or patient not found' });
    }

    // Determine if sender is a staff doctor or a patient.
    // Prefer explicit role in token, fallback to checking DoctorProfile by staffUserId.
    let isStaffDoctor = false;
    try {
      if (sender && (sender.role === 'doctor' || (sender.kind === 'staff' && sender.role === 'doctor'))) {
        isStaffDoctor = true;
      } else {
        const maybeDoctor = await DoctorProfile.findOne({ staffUserId: sender.id }).select('_id').lean();
        if (maybeDoctor) isStaffDoctor = true;
      }
    } catch (e) {
      isStaffDoctor = false;
    }

    const isPatientUser = !isStaffDoctor;

    // If sender is a patient, ensure they own the patient record
    if (isPatientUser) {
      if (String(patient.userId) !== String(sender.id)) {
        return res.status(403).json({ message: 'Unauthorized to message for this patient' });
      }
    }

    // Ensure completed appointment exists between patient and doctor
    const canChat = await hasCompletedAppointment({ userId: sender.id, patientId: patientId, doctorProfileId });
    if (!canChat && !isStaffDoctor) {
      return res.status(403).json({ message: 'No completed appointment found between patient and doctor' });
    }

    // For doctor staff, also verify the staff owns the doctor profile
    if (isStaffDoctor) {
      if (String(doctor.staffUserId) !== String(sender.id)) {
        return res.status(403).json({ message: 'Doctor profile does not belong to you' });
      }
    }

    // Upsert chat (unique per doctor+patient)
    let chat = await Chat.findOne({ doctorProfileId, patientId });
    if (!chat) {
      chat = await Chat.create({ doctorProfileId, patientId, lastMessageAt: new Date(), messages: [] });
    }

    const senderKind = isStaffDoctor ? 'doctor' : 'patient';
    const msg = { senderKind, senderId: sender.id, text };
    chat.messages.push(msg);
    chat.lastMessageAt = new Date();
    await chat.save();

    return res.status(201).json({ message: 'Message sent', chat });
  } catch (error) {
    console.error('sendMessage error:', error);
    return res.status(500).json({ message: 'Failed to send message' });
  }
};

const getMyChats = async (req, res) => {
  try {
    const user = req.user;
    let chats = [];

    if (user.kind === 'staff' && user.role === 'doctor') {
      // doctor - find doctorProfile then chats
      const doctorProfile = await DoctorProfile.findOne({ staffUserId: user.id });
      if (!doctorProfile) return res.status(200).json({ count: 0, chats: [] });
      chats = await Chat.find({ doctorProfileId: doctorProfile._id }).populate('patientId').sort({ lastMessageAt: -1 }).limit(100);
    } else {
      // patient user - find their patient records
      const patients = await Patient.find({ userId: user.id }).select('_id');
      const ids = patients.map((p) => p._id);
      if (ids.length === 0) return res.status(200).json({ count: 0, chats: [] });

      // Find completed appointments for these patient records
      const completedAppts = await Appointment.find({ patientId: { $in: ids }, status: 'completed' }).select('patientId doctorProfileId appointmentDate').sort({ appointmentDate: -1 }).lean();

      // Ensure a Chat exists for each completed appointment (patientId + doctorProfileId)
      for (const appt of completedAppts) {
        if (!appt.patientId || !appt.doctorProfileId) continue;
        const exists = await Chat.findOne({ patientId: appt.patientId, doctorProfileId: appt.doctorProfileId });
        if (!exists) {
          try {
            await Chat.create({ patientId: appt.patientId, doctorProfileId: appt.doctorProfileId, messages: [], lastMessageAt: appt.appointmentDate || new Date() });
          } catch (err) {
            // ignore duplicate errors or others
            console.error('ensure chat create error', err.message || err);
          }
        }
      }

      // Now return chats for patient's records
      chats = await Chat.find({ patientId: { $in: ids } }).populate('doctorProfileId').sort({ lastMessageAt: -1 }).limit(100);
    }

    return res.status(200).json({ count: chats.length, chats });
  } catch (error) {
    console.error('getMyChats error:', error);
    return res.status(500).json({ message: 'Failed to fetch chats' });
  }
};

const getChatMessages = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    const chat = await Chat.findById(id).populate('doctorProfileId').populate('patientId');
    if (!chat) return res.status(404).json({ message: 'Chat not found' });

    // Authorization: ensure requester is participant (doctor's staff user or patient owner)
    const isDoctor = user.kind === 'staff' && user.role === 'doctor' && String(chat.doctorProfileId.staffUserId) === String(user.id);
    const isPatientOwner = String(chat.patientId.userId) === String(user.id);
    if (!isDoctor && !isPatientOwner) return res.status(403).json({ message: 'Not authorized to view messages' });

    return res.status(200).json({ chat });
  } catch (error) {
    console.error('getChatMessages error:', error);
    return res.status(500).json({ message: 'Failed to fetch messages' });
  }
};

module.exports = {
  sendMessage,
  getMyChats,
  getChatMessages,
};
