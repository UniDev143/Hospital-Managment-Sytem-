// models/StaffUser.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const staffUserSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["admin", "doctor", "nurse", "receptionist", "pharmacist", "lab_technician"],
      required: true,
    },
    // status: controls registration verification workflow
    status: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
      required: true,
    },
    phone: {
      type: String,
      trim: true,
      default: null,
    },
    avatar: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

staffUserSchema.pre("save", function () {
  if (this.email) {
    this.email = this.email.trim().toLowerCase();
  }
  if (this.employeeId) {
    this.employeeId = this.employeeId.trim().toUpperCase();
  }
});

staffUserSchema.methods.setPassword = async function (plainPassword) {
  const saltRounds = Number(10);
  this.passwordHash = await bcrypt.hash(plainPassword, saltRounds);
};

staffUserSchema.methods.comparePassword = async function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

staffUserSchema.methods.hasRole = function (allowedRoles) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  return roles.includes(this.role);
};

staffUserSchema.methods.markLoginNow = function () {
  this.lastLogin = new Date();
  return this.save();
};

staffUserSchema.statics.findByLogin = function (loginValue) {
  const value = String(loginValue || "").trim();
  if (!value) return null;
  const normalizedEmail = value.toLowerCase();
  const normalizedEmployeeId = value.toUpperCase();
  return this.findOne({
    $or: [{ email: normalizedEmail }, { employeeId: normalizedEmployeeId }],
  });
};

staffUserSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

module.exports = mongoose.model("StaffUser", staffUserSchema);