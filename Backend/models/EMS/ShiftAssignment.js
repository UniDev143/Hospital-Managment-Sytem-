const mongoose = require("mongoose");

/**
 * ShiftAssignment
 * Assigns a specific Shift to an employee for a given date.
 * One employee can only have one shift per date (enforced via unique index).
 */
const shiftAssignmentSchema = new mongoose.Schema(
  {
    staffUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StaffUser",
      required: true,
      index: true,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
      index: true,
    },
    shiftId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shift",
      required: true,
    },
    date: {
      // The calendar date this assignment is for
      type: Date,
      required: true,
    },
    assignedBy: {
      // Admin/manager who created this assignment
      type: mongoose.Schema.Types.ObjectId,
      ref: "StaffUser",
      default: null,
    },
    status: {
      type: String,
      enum: ["scheduled", "swapped", "cancelled"],
      default: "scheduled",
    },
    swappedWithStaffUserId: {
      // If this shift was swapped with another employee
      type: mongoose.Schema.Types.ObjectId,
      ref: "StaffUser",
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: null,
    },
  },
  { timestamps: true }
);

// One employee → one shift per date
shiftAssignmentSchema.index(
  { staffUserId: 1, date: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $ne: "cancelled" } },
  }
);

shiftAssignmentSchema.index({ departmentId: 1, date: 1 });

module.exports = mongoose.model("ShiftAssignment", shiftAssignmentSchema);
