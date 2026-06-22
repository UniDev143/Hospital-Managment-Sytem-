const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/Medicalrecordcontroller");
const protect = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roles");


// ── Create Visit — doctor or admin only ───────────────────────
router.post("/", protect, authorize("doctor", "admin"), ctrl.createVisit);

// ── Read — doctor, admin, patient_user ────────────────────────
router.get("/patient/:patientId",         protect, authorize("doctor", "admin", "patient_user"), ctrl.getPatientHistory);
router.get("/patient/:patientId/summary", protect, authorize("doctor", "admin", "patient_user"), ctrl.getPatientSummary);
router.get("/:visitId",                   protect, authorize("doctor", "admin", "patient_user"), ctrl.getVisitById);

// ── Update visit — doctor or admin only ───────────────────────
router.put("/:visitId", protect, authorize("doctor", "admin"), ctrl.updateVisit);

// ── Lab tests ─────────────────────────────────────────────────
router.post("/:visitId/lab-tests",              protect, authorize("doctor"),                    ctrl.addLabTest);
router.put("/:visitId/lab-tests/:labTestId",    protect, authorize("lab_technician", "doctor"),  ctrl.updateLabResult);

// ── Delete — admin only ───────────────────────────────────────
router.delete("/:visitId", protect, authorize("admin"), ctrl.deleteVisit);

module.exports = router;