// controllers/patientController.js - handles patient record creation and lookup for the logged-in user.
// Uses req.user.id from the JWT cookie so each patient record stays linked to the authenticated User.
const Patient = require("../models/patient");
const MedicalReport = require("../models/MedicalReport");

const createPatient = async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    const {
      name,
      email,
      phone,
      gender,
      dob,
      relation,
      relationType,
      address,
      bloodGroup,
      allergies,
      emergencyContact,
    } = req.body;
    const uploadedFiles = Array.isArray(req.files)
      ? req.files
      : req.file
        ? [req.file]
        : [];

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    if (!name || !gender || !dob || !relation) {
      return res.status(400).json({
        message: "name, gender, dob, and relation are required",
      });
    }

    if (relation === "other" && !relationType) {
      return res.status(400).json({
        message: "relationType is required when relation is other",
      });
    }

    const patient = await Patient.create({
      userId,
      name,
      email,
      phone,
      gender,
      dob,
      relation,
      relationType: relation === "other" ? relationType : null,
      address,
      bloodGroup,
      allergies: Array.isArray(allergies) ? allergies : [],
      medicalReports: [],
      emergencyContact,
    });

    if (uploadedFiles.length > 0) {
      const medicalReports = await MedicalReport.insertMany(
        uploadedFiles.map((file) => ({
          userId,
          patientId: patient._id,
          uploadedBy: "patient",
          reportTitle: req.body.reportTitle ?? null,
          reportType: req.body.reportType ?? null,
          originalName: file.originalname,
          fileName: file.filename,
          filePath: file.path,
          mimeType: file.mimetype,
          size: file.size,
          notes: req.body.reportNotes ?? null,
        }))
      );

      patient.medicalReports = medicalReports.map((report) => report._id);
      await patient.save();
    }

    return res.status(201).json({
      message: "Patient record created successfully",
      patient,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create patient record",
      error: error.message,
    });
  }
};

const getMyPatients = async (req, res) => {
  try {
    const userId = req.user && req.user.id;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const patients = await Patient.find({ userId })
      .populate("medicalReports")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: patients.length,
      patients,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch patient records",
      error: error.message,
    });
  }
};

const getPatientById = async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const patient = await Patient.findOne({ _id: id, userId }).populate("medicalReports");

    if (!patient) {
      return res.status(404).json({ message: "Patient record not found" });
    }

    return res.status(200).json({ patient });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch patient record",
      error: error.message,
    });
  }
};

const updatePatient = async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const patient = await Patient.findOne({ _id: id, userId });
    if (!patient) {
      return res.status(404).json({ message: "Patient record not found" });
    }

    const updatableFields = [
      "name",
      "email",
      "phone",
      "gender",
      "dob",
      "relation",
      "relationType",
      "address",
      "bloodGroup",
      "allergies",
      "emergencyContact",
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        patient[field] = req.body[field];
      }
    });

    const uploadedFiles = Array.isArray(req.files)
      ? req.files
      : req.file
      ? [req.file]
      : [];

    if (uploadedFiles.length > 0) {
      const medicalReports = await MedicalReport.insertMany(
        uploadedFiles.map((file) => ({
          userId,
          patientId: patient._id,
          uploadedBy: "patient",
          reportTitle: req.body.reportTitle ?? null,
          reportType: req.body.reportType ?? null,
          originalName: file.originalname,
          fileName: file.filename,
          filePath: file.path,
          mimeType: file.mimetype,
          size: file.size,
          notes: req.body.reportNotes ?? null,
        }))
      );

      patient.medicalReports = (patient.medicalReports || []).concat(
        medicalReports.map((r) => r._id)
      );
    }

    await patient.save();

    return res.status(200).json({ message: "Patient updated", patient });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update patient record",
      error: error.message,
    });
  }
};

const deletePatient = async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const patient = await Patient.findOneAndDelete({ _id: id, userId });
    if (!patient) {
      return res.status(404).json({ message: "Patient record not found" });
    }

    // remove associated medical reports
    await MedicalReport.deleteMany({ patientId: id });

    return res.status(200).json({ message: "Patient deleted successfully" });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete patient record",
      error: error.message,
    });
  }
};

module.exports = {
  createPatient,
  getMyPatients,
  getPatientById,
  updatePatient,
  deletePatient,
};
