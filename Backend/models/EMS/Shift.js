const mongoose = require("mongoose");

/**
 * Shift
 * Defines reusable shift templates (e.g. Morning, Evening, Night).
 * ShiftAssignment links employees to these shifts on specific dates.
 */
const shiftSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      // e.g. "Morning", "Evening", "Night", "On-Call"
    },
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      // e.g. "MRN", "EVN", "NGT"
    },
    startTime: {
      // 24-hour format string e.g. "08:00"
      type: String,
      required: true,
      trim: true,
    },
    endTime: {
      type: String,
      required: true,
      trim: true,
    },
    durationHours: {
      type: Number,
      required: true,
      min: 1,
      max: 24,
    },
    allowedRoles: {
      // Which staff roles this shift applies to; empty = all roles
      type: [String],
      enum: ["admin", "doctor", "nurse", "receptionist", "pharmacist", "lab_technician"],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Shift", shiftSchema);
