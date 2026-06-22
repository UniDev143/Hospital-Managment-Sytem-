const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  senderKind: { type: String, enum: ['patient', 'doctor'], required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, required: true },
  text: { type: String, trim: true },
  attachments: [{ type: String }], // file paths or URLs
  read: { type: Boolean, default: false },
}, { timestamps: true });

const chatSchema = new mongoose.Schema({
  doctorProfileId: { type: mongoose.Schema.Types.ObjectId, ref: 'DoctorProfile', required: true, index: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
  appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', default: null },
  messages: [messageSchema],
  lastMessageAt: { type: Date, default: null, index: true },
}, { timestamps: true });

chatSchema.index({ doctorProfileId: 1, patientId: 1 }, { unique: true });

module.exports = mongoose.models.Chat || mongoose.model('Chat', chatSchema);
