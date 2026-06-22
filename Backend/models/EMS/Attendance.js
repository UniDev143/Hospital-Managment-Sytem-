const mongoose = require("mongoose");

/**
 * Attendance
 * Records daily check-in / check-out for each staff member.
 * Linked to their ShiftAssignment for that day.
 */
const attendanceSchema = new mongoose.Schema(
  {
    staffUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StaffUser",
      required: true,
      index: true,
    },
    shiftAssignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ShiftAssignment",
      default: null,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
    },
    checkIn: {
      time: { type: Date, default: null },
      method: {
        type: String,
        enum: ["manual", "biometric", "card", "app"],
        default: "manual",
      },
      recordedBy: {
        // If manual, who marked it
        type: mongoose.Schema.Types.ObjectId,
        ref: "StaffUser",
        default: null,
      },
    },
    checkOut: {
      time: { type: Date, default: null },
      method: {
        type: String,
        enum: ["manual", "biometric", "card", "app"],
        default: "manual",
      },
      recordedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "StaffUser",
        default: null,
      },
    },
    status: {
      type: String,
      enum: ["present", "absent", "late", "half_day", "on_leave", "holiday", "off"],
      default: "absent",
      index: true,
    },
    // Computed at check-out or EOD
    hoursWorked: {
      type: Number,
      default: null, // in decimal hours, e.g. 7.5
    },
    overtimeHours: {
      type: Number,
      default: 0,
    },
    isLate: {
      type: Boolean,
      default: false,
    },
    lateByMinutes: {
      type: Number,
      default: 0,
    },
    notes: {
      type: String,
      trim: true,
      default: null,
    },
  },
  { timestamps: true }
);

// One attendance record per employee per day
attendanceSchema.index({ staffUserId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ departmentId: 1, date: 1 });
attendanceSchema.index({ date: 1, status: 1 });

module.exports = mongoose.model("Attendance", attendanceSchema);
