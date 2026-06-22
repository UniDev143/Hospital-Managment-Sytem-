const mongoose = require("mongoose");

const medicalReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },
    uploadedBy: {
      type: String,
      enum: ["patient", "admin", "staff"],
      default: "patient",
    },
    reportTitle: {
      type: String,
      trim: true,
      default: null,
    },
    reportType: {
      type: String,
      trim: true,
      default: null,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    reportUrl: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
      trim: true,
    },
    size: {
      type: Number,
      required: true,
      min: 0,
    },
    notes: {
      type: String,
      trim: true,
      default: null,
    },
    reportDate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

medicalReportSchema.index({ patientId: 1, createdAt: -1 });

module.exports = mongoose.model("MedicalReport", medicalReportSchema);