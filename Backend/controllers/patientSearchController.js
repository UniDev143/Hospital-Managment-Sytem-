// ─── In your existing Patient model, make sure these fields exist ───
// name: String
// fatherName: String
// (plus whatever else you have: DOB, phone, CNIC etc.)

const Patient = require("../models/Patient");
const Visit = require("../models/MedicalRecord");

// ── Search patient by name + phone ───────────────────────
// Used at emergency desk to find existing patient
exports.searchPatient = async (req, res) => {
  try {
    const { name,phone } = req.query;

    if (!name && !phone) {
      return res.status(400).json({
        success: false,
        message: "Provide at least name, CNIC, or phone to search",
      });
    }

    const filter = {};

    // Case-insensitive partial match on name
    if (name) filter.name = { $regex: name, $options: "i" };

    // Exact match on CNIC or phone (if provided)
    
    if (phone) filter.phone = phone;

    const patients = await Patient.find(filter).select(
      "name phone cnic bloodGroup address"
    );

    if (patients.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No patient found. You may register a new patient.",
      });
    }

    res.json({ success: true, count: patients.length, data: patients });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── Get patient + their last 5 visits (quick overview at desk) ─
exports.getPatientQuickView = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.patientId).select(
      "name fatherName dob phone cnic bloodGroup allergies"
    );

    if (!patient)
      return res.status(404).json({ success: false, message: "Patient not found" });

    const recentVisits = await Visit.find({ patient: req.params.patientId })
      .sort({ visitDate: -1 })
      .limit(5)
      .select("visitType chiefComplaint diagnosis admissionStatus visitDate");

    res.json({
      success: true,
      data: {
        patient,
        recentVisits,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};