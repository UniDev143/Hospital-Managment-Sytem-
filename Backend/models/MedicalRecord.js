const mongoose = require("mongoose");

// ─── Sub-schemas ──────────────────────────────────────────────

const VitalSchema = new mongoose.Schema({
  bloodPressure: String,   // e.g. "120/80"
  heartRate: Number,       // bpm
  temperature: Number,     // Celsius
  oxygenSaturation: Number,// %
  weight: Number,          // kg
  height: Number,          // cm
}, { _id: false });

const LabTestSchema = new mongoose.Schema({
  testName: { type: String, required: true },
  orderedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // doctor
  orderedAt: { type: Date, default: Date.now },
  resultSummary: String,
  reportUrl: String,       // file upload link
  status: { type: String, enum: ["pending", "completed", "cancelled"], default: "pending" },
});

const MedicationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dosage: String,          // e.g. "500mg"
  frequency: String,       // e.g. "twice daily"
  duration: String,        // e.g. "7 days"
  prescribedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { _id: false });

const ProcedureSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g. "Appendectomy"
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  performedAt: { type: Date, default: Date.now },
  notes: String,
  outcome: String,
}, { _id: false });

// ─── Main Visit Schema ─────────────────────────────────────────

const VisitSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    registeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // the app user (father/son/self)
      required: true,
    },

    visitType: {
      type: String,
      enum: ["checkup", "emergency", "surgery", "lab_only", "follow_up", "other"],
      required: true,
    },

    visitDate: { type: Date, default: Date.now },

    chiefComplaint: { type: String, required: true }, // why they came

    assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    department: String, // e.g. "Cardiology"

    vitals: VitalSchema,

    diagnosis: [String], // array of diagnoses

    labTests: [LabTestSchema],

    medications: [MedicationSchema],

    procedures: [ProcedureSchema], // surgeries, minor procedures

    // for emergency
    emergencyDetails: {
      triageLevel: { type: String, enum: ["critical", "urgent", "semi-urgent", "non-urgent"] },
      arrivalMode: { type: String, enum: ["walk-in", "ambulance", "referred"] },
      stabilized: Boolean,
    },

    // for surgery
    surgeryDetails: {
      type: { type: String },       // e.g. "Laparoscopic"
      anesthesia: String,
      duration: Number,             // minutes
      complications: String,
    },

    admissionStatus: {
      type: String,
      enum: ["outpatient", "admitted", "discharged", "transferred"],
      default: "outpatient",
    },
    admittedAt: Date,
    dischargedAt: Date,
    ward: String,
    roomNumber: String,

    notes: String,                  // doctor's general notes
    followUpDate: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Visit", VisitSchema);