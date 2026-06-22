// models/DoctorProfile.js
const mongoose = require("mongoose");

const doctorProfileSchema = new mongoose.Schema(
  {
    staffUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StaffUser",
      required: true,
      unique: true,
      index: true,
    },
    specialization: {
      type: String,
      required: true,
      trim: true,
    },
    qualifications: [
      {
        type: String,
        trim: true,
      },
    ],
    licenseNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    experienceYears: {
      type: Number,
      default: 0,
    },
    bio: {
      type: String,
      trim: true,
      default: null,
    },
    isAcceptingPatients: {
      type: Boolean,
      default: true,
    },
    approved: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DoctorProfile", doctorProfileSchema);