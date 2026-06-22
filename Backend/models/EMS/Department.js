const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      // e.g. "CARD", "NEURO", "ADMIN", "LAB"
    },
    description: {
      type: String,
      trim: true,
      default: null,
    },
    headStaffUserId: {
      // Department head (references StaffUser)
      type: mongoose.Schema.Types.ObjectId,
      ref: "StaffUser",
      default: null,
    },
    floor: {
      type: String,
      trim: true,
      default: null,
    },
    phone: {
      type: String,
      trim: true,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Department", departmentSchema);
