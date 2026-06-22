const mongoose = require("mongoose");

const gigScheduleSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      required: true,
      trim: true,
    },
    startTime: {
      type: String,
      required: true,
      trim: true,
    },
    endTime: {
      type: String,
      required: true,
      trim: true,
    },
    maxPatients: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

const doctorGigSchema = new mongoose.Schema(
  {
    doctorProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DoctorProfile",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    specialization: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: null,
    },
    schedules: {
      type: [gigScheduleSchema],
      required: true,
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0,
        message: "At least one schedule window is required",
      },
    },
    days: {
      type: [String],
      enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      required: true,
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0,
        message: "At least one day is required",
      },
    },
    startTime: {
      type: String,
      required: true,
      trim: true,
    },
    endTime: {
      type: String,
      required: true,
      trim: true,
    },
    slotDurationMinutes: {
      type: Number,
      required: true,
      default: 20,
      min: 5,
      max: 120,
    },
    maxSlotsPerDay: {
      type: Number,
      required: true,
    },
    consultationFee: {
      type: Number,
      required: true,
      min: 0,
    },
    roomNumber: {
      type: String,
      required: true,
      trim: true,
    },
    blockedDates: [
      {
        type: Date,
      },
    ],
    status: {
      type: String,
      enum: ["active", "paused", "deleted"],
      default: "active",
      index: true,
    },
  },
  { timestamps: true }
);

doctorGigSchema.index({ specialization: 1, status: 1 });

module.exports = mongoose.model("DoctorGig", doctorGigSchema);