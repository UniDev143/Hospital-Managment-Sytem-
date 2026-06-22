const Visit = require("../models/MedicalRecord");

// ── Create a new visit/record ──────────────────────────────────
exports.createVisit = async (req, res) => {
  try {
    const visit = await Visit.create({
      ...req.body,
      registeredBy: req.user._id, // from auth middleware
    });
    res.status(201).json({ success: true, data: visit });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ── Get full history of a patient (all visits) ─────────────────
exports.getPatientHistory = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { visitType, startDate, endDate, status } = req.query;

    const filter = { patient: patientId };
    if (visitType) filter.visitType = visitType;
    if (status) filter.admissionStatus = status;
    if (startDate || endDate) {
      filter.visitDate = {};
      if (startDate) filter.visitDate.$gte = new Date(startDate);
      if (endDate) filter.visitDate.$lte = new Date(endDate);
    }

    const visits = await Visit.find(filter)
      .populate("assignedDoctor", "name specialization")
      .sort({ visitDate: -1 });

    res.json({ success: true, count: visits.length, data: visits });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── Get a single visit detail ──────────────────────────────────
exports.getVisitById = async (req, res) => {
  try {
    const visit = await Visit.findById(req.params.visitId)
      .populate("assignedDoctor", "name specialization")
      .populate("labTests.orderedBy", "name");

    if (!visit) return res.status(404).json({ success: false, message: "Visit not found" });
    res.json({ success: true, data: visit });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── Update a visit (add lab results, update status, etc.) ──────
exports.updateVisit = async (req, res) => {
  try {
    const visit = await Visit.findByIdAndUpdate(req.params.visitId, req.body, {
      new: true,
      runValidators: true,
    });
    if (!visit) return res.status(404).json({ success: false, message: "Visit not found" });
    res.json({ success: true, data: visit });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ── Add lab test to existing visit ────────────────────────────
exports.addLabTest = async (req, res) => {
  try {
    const visit = await Visit.findByIdAndUpdate(
      req.params.visitId,
      { $push: { labTests: { ...req.body, orderedBy: req.user._id } } },
      { new: true }
    );
    res.json({ success: true, data: visit });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ── Update lab test result ─────────────────────────────────────
exports.updateLabResult = async (req, res) => {
  try {
    const visit = await Visit.findOneAndUpdate(
      { _id: req.params.visitId, "labTests._id": req.params.labTestId },
      {
        $set: {
          "labTests.$.resultSummary": req.body.resultSummary,
          "labTests.$.reportUrl": req.body.reportUrl,
          "labTests.$.status": "completed",
        },
      },
      { new: true }
    );
    res.json({ success: true, data: visit });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ── Delete a visit ─────────────────────────────────────────────
exports.deleteVisit = async (req, res) => {
  try {
    await Visit.findByIdAndDelete(req.params.visitId);
    res.json({ success: true, message: "Visit deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── Summary stats for a patient ───────────────────────────────
exports.getPatientSummary = async (req, res) => {
  try {
    const { patientId } = req.params;
    const summary = await Visit.aggregate([
      { $match: { patient: new require("mongoose").Types.ObjectId(patientId) } },
      {
        $group: {
          _id: "$visitType",
          count: { $sum: 1 },
          lastVisit: { $max: "$visitDate" },
        },
      },
    ]);
    res.json({ success: true, data: summary });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};