const mongoose = require('mongoose')

const reportSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // owner user who registered patient
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'StaffUser', required: true },
  reportTitle: { type: String, default: null },
  reportType: { type: String, default: null },
  fileUrl: { type: String, required: true },
  filePublicId: { type: String, required: false },
  fileName: { type: String, required: false },
  mimeType: { type: String, required: false },
  notes: { type: String, default: null },
}, { timestamps: true })

module.exports = mongoose.models.Report || mongoose.model('Report', reportSchema)
