const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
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
    gigId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DoctorGig",
      required: true,
      index: true,
    },
    gigScheduleDay: {
      type: String,
      enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      required: true,
      trim: true,
    },
    gigScheduleStartTime: {
      type: String,
      required: true,
      trim: true,
    },
    gigScheduleEndTime: {
      type: String,
      required: true,
      trim: true,
    },
    gigScheduleMaxPatients: {
      type: Number,
      required: true,
      min: 1,
    },
    doctorProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DoctorProfile",
      required: true,
      index: true,
    },
    appointmentDate: {
      type: Date,
      required: true,
    },
    appointmentTime: {
      type: String,
      required: true,
      trim: true,
    },
    feePaid: {
      type: Number,
      required: true,
    },
    roomNumber: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["unconfirmed", "confirmed", "cancelled", "completed", "no_show"],
      default: "unconfirmed",
      index: true,
    },
    aiCall: {
      callAttempts: {
        type: Number,
        default: 0,
      },
      lastCalledAt: {
        type: Date,
        default: null,
      },
      callSid: {
        type: String,
        default: null,
      },
      outcome: {
        type: String,
        enum: ["confirmed", "cancelled", "no_answer", "rescheduled", null],
        default: null,
      },
      nextRetryAt: {
        type: Date,
        default: null,
      },
      transcript: {
        type: String,
        default: null,
      },
    },
    reasonForVisit: {
      type: String,
      trim: true,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: null,
    },
    cancelledBy: {
      type: String,
      enum: ["patient", "doctor", "admin", "ai_agent", null],
      default: null,
    },
    cancelReason: {
      type: String,
      trim: true,
      default: null,
    },
    tokenNumber: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true }
);

appointmentSchema.index(
  { gigId: 1, gigScheduleDay: 1, appointmentDate: 1, appointmentTime: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $nin: ["cancelled"] },
    },
  }
);

appointmentSchema.index({ doctorProfileId: 1, appointmentDate: 1 });
appointmentSchema.index({ status: 1, "aiCall.nextRetryAt": 1 });

module.exports = mongoose.model("Appointment", appointmentSchema);