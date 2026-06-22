const mongoose = require("mongoose");

/**
 * PayrollRecord
 * Monthly payroll slip generated per employee.
 * Calculated from SalaryStructure + Attendance for the month.
 */
const payrollRecordSchema = new mongoose.Schema(
  {
    staffUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StaffUser",
      required: true,
      index: true,
    },
    salaryStructureId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SalaryStructure",
      required: true,
    },
    // The payroll period
    month: {
      type: Number, // 1–12
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "PKR",
      trim: true,
    },

    // ── Earnings ───────────────────────────────────────────────
    basicSalary: { type: Number, required: true },
    allowances: {
      house: { type: Number, default: 0 },
      transport: { type: Number, default: 0 },
      medical: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
    overtimePay: { type: Number, default: 0 },
    bonuses: { type: Number, default: 0 },
    grossSalary: { type: Number, required: true }, // sum of all earnings

    // ── Deductions ─────────────────────────────────────────────
    deductions: {
      providentFund: { type: Number, default: 0 },
      incomeTax: { type: Number, default: 0 },
      absenceDeduction: { type: Number, default: 0 },
      lateDeduction: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
    totalDeductions: { type: Number, required: true },

    // ── Net Pay ────────────────────────────────────────────────
    netSalary: { type: Number, required: true }, // grossSalary - totalDeductions

    // ── Attendance Summary (for this payroll month) ───────────
    attendanceSummary: {
      workingDays: { type: Number, default: 0 },
      presentDays: { type: Number, default: 0 },
      absentDays: { type: Number, default: 0 },
      lateDays: { type: Number, default: 0 },
      leaveDays: { type: Number, default: 0 },
      overtimeHours: { type: Number, default: 0 },
    },

    status: {
      type: String,
      enum: ["draft", "approved", "paid", "cancelled"],
      default: "draft",
      index: true,
    },
    paidAt: {
      type: Date,
      default: null,
    },
    paymentMethod: {
      type: String,
      enum: ["bank_transfer", "cash", "cheque", null],
      default: null,
    },
    paymentReference: {
      // Bank transaction ref, cheque number, etc.
      type: String,
      trim: true,
      default: null,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StaffUser",
      default: null,
    },
    generatedBy: {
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

// One payroll record per employee per month/year
payrollRecordSchema.index(
  { staffUserId: 1, month: 1, year: 1 },
  { unique: true }
);
payrollRecordSchema.index({ status: 1, year: 1, month: 1 });

module.exports = mongoose.model("PayrollRecord", payrollRecordSchema);
