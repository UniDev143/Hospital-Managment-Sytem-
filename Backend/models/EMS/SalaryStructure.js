const mongoose = require("mongoose");

/**
 * SalaryStructure
 * Defines the pay configuration for an employee.
 * One active structure per employee at a time.
 * Historical structures are kept (effectiveTo set) for audit.
 */
const salaryStructureSchema = new mongoose.Schema(
  {
    staffUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StaffUser",
      required: true,
      index: true,
    },
    effectiveFrom: {
      type: Date,
      required: true,
    },
    effectiveTo: {
      // null = currently active
      type: Date,
      default: null,
    },
    currency: {
      type: String,
      default: "PKR",
      trim: true,
    },
    basicSalary: {
      type: Number,
      required: true,
      min: 0,
    },
    allowances: {
      house: { type: Number, default: 0 },
      transport: { type: Number, default: 0 },
      medical: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
    deductions: {
      providentFund: { type: Number, default: 0 },
      incomeTax: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
    overtimeRatePerHour: {
      type: Number,
      default: 0,
      min: 0,
    },
    createdBy: {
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

salaryStructureSchema.index({ staffUserId: 1, effectiveFrom: -1 });

module.exports = mongoose.model("SalaryStructure", salaryStructureSchema);
