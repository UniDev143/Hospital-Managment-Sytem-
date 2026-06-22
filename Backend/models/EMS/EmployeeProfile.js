const mongoose = require("mongoose");

/**
 * EmployeeProfile
 * Extends StaffUser with HR/employment-specific details.
 * One-to-one with StaffUser (staffUserId is unique).
 *
 * Role-specific sub-profiles:
 *   - Doctors  → use existing DoctorProfile (linked via doctorProfileId)
 *   - Nurses, Receptionists, Pharmacists, Lab Technicians, Admins → stored here
 */

// ─── Role-specific sub-schemas ────────────────────────────────

const nurseProfileSchema = new mongoose.Schema(
  {
    nursingLicenseNumber: { type: String, trim: true, default: null },
    specialization: { type: String, trim: true, default: null }, // e.g. "ICU", "Pediatrics"
    yearsOfExperience: { type: Number, default: 0 },
    ward: { type: String, trim: true, default: null },
  },
  { _id: false }
);

const receptionistProfileSchema = new mongoose.Schema(
  {
    deskNumber: { type: String, trim: true, default: null },
    languagesSpoken: [{ type: String, trim: true }],
  },
  { _id: false }
);

const pharmacistProfileSchema = new mongoose.Schema(
  {
    pharmacyLicenseNumber: { type: String, trim: true, default: null },
    yearsOfExperience: { type: Number, default: 0 },
  },
  { _id: false }
);

const labTechnicianProfileSchema = new mongoose.Schema(
  {
    labCertificationNumber: { type: String, trim: true, default: null },
    specializations: [{ type: String, trim: true }], // e.g. ["Hematology", "Microbiology"]
    yearsOfExperience: { type: Number, default: 0 },
  },
  { _id: false }
);

const adminProfileSchema = new mongoose.Schema(
  {
    accessLevel: {
      type: String,
      enum: ["full", "limited", "read_only"],
      default: "limited",
    },
  },
  { _id: false }
);

// ─── Main EmployeeProfile Schema ──────────────────────────────

const employeeProfileSchema = new mongoose.Schema(
  {
    staffUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StaffUser",
      required: true,
      unique: true,
      index: true,
    },
    // If role === "doctor", link to the existing DoctorProfile
    doctorProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DoctorProfile",
      default: null,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
      index: true,
    },
    designation: {
      // Human-readable job title, e.g. "Senior Nurse", "Head Receptionist"
      type: String,
      trim: true,
      required: true,
    },
    employmentType: {
      type: String,
      enum: ["full_time", "part_time", "contract", "intern"],
      default: "full_time",
    },
    joiningDate: {
      type: Date,
      required: true,
    },
    leavingDate: {
      type: Date,
      default: null,
    },
    // National ID / CNIC
    nationalId: {
      type: String,
      trim: true,
      default: null,
    },
    // Role-specific sub-profiles (only one will be populated per employee)
    nurseProfile: { type: nurseProfileSchema, default: null },
    receptionistProfile: { type: receptionistProfileSchema, default: null },
    pharmacistProfile: { type: pharmacistProfileSchema, default: null },
    labTechnicianProfile: { type: labTechnicianProfileSchema, default: null },
    adminProfile: { type: adminProfileSchema, default: null },

    // Emergency contact
    emergencyContact: {
      name: { type: String, trim: true, default: null },
      relation: { type: String, trim: true, default: null },
      phone: { type: String, trim: true, default: null },
    },

    notes: {
      type: String,
      trim: true,
      default: null,
    },
  },
  { timestamps: true }
);

employeeProfileSchema.index({ departmentId: 1, staffUserId: 1 });

module.exports = mongoose.model("EmployeeProfile", employeeProfileSchema);
