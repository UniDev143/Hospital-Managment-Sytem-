const express = require("express");
const router = express.Router();
const { searchPatient, getPatientQuickView } = require("../controllers/patientSearchController");
const protect = require("../middlewares/authMiddleware");

router.use(protect);

// Search by name + fatherName (or CNIC/phone)
// GET /api/patients/search?name=Ahmed&fatherName=Ali
// GET /api/patients/search?cnic=42101-1234567-1
// GET /api/patients/search?phone=03001234567
router.get("/search", searchPatient);

// Quick view: patient info + last 5 visits
// GET /api/patients/:patientId/quick-view
router.get("/:patientId/quick-view", getPatientQuickView);

module.exports = router;