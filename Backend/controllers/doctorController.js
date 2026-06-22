const { validationResult } = require("express-validator");
const DoctorProfile = require("../models/doctors");

const handleValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return false;
  }
  return true;
};

const createDoctorProfile = async (req, res) => {
  try {
    if (!handleValidation(req, res)) return;

    const doctorProfile = await DoctorProfile.create({
      staffUserId: req.body.staffUserId,
      specialization: req.body.specialization,
      qualifications: Array.isArray(req.body.qualifications) ? req.body.qualifications : [],
      licenseNumber: req.body.licenseNumber,
      experienceYears: req.body.experienceYears ?? 0,
      bio: req.body.bio ?? null,
      isAcceptingPatients:
        typeof req.body.isAcceptingPatients === "boolean" ? req.body.isAcceptingPatients : true,
    });

    return res.status(201).json({
      message: "Doctor profile created successfully",
      doctorProfile,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create doctor profile",
      error: error.message,
    });
  }
};

const getAllDoctorProfiles = async (req, res) => {
  try {
    const { approved, specialization, search } = req.query;
    const filter = {};

    if (typeof approved !== "undefined") {
      filter.approved = approved === "true";
    }

    if (specialization) {
      filter.specialization = specialization;
    }

    if (search) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { specialization: regex },
        { licenseNumber: regex },
        { bio: regex },
      ];
    }

    const doctorProfiles = await DoctorProfile.find(filter)
      .populate("staffUserId", "name email role employeeId isActive")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: doctorProfiles.length,
      doctorProfiles,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch doctor profiles",
      error: error.message,
    });
  }
};

const getDoctorProfileById = async (req, res) => {
  try {
    const { id } = req.params;
    const doctorProfile = await DoctorProfile.findById(id).populate(
      "staffUserId",
      "name email role employeeId isActive"
    );

    if (!doctorProfile) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    return res.status(200).json({ doctorProfile });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch doctor profile",
      error: error.message,
    });
  }
};

const updateDoctorProfile = async (req, res) => {
  try {
    if (!handleValidation(req, res)) return;

    const { id } = req.params;
    const doctorProfile = await DoctorProfile.findById(id);

    if (!doctorProfile) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    const updatableFields = [
      "staffUserId",
      "specialization",
      "qualifications",
      "licenseNumber",
      "experienceYears",
      "bio",
      "isAcceptingPatients",
    ];

    updatableFields.forEach((field) => {
      if (typeof req.body[field] !== "undefined") {
        doctorProfile[field] = req.body[field];
      }
    });

    if (Array.isArray(req.body.qualifications)) {
      doctorProfile.qualifications = req.body.qualifications;
    }

    await doctorProfile.save();

    return res.status(200).json({
      message: "Doctor profile updated successfully",
      doctorProfile,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update doctor profile",
      error: error.message,
    });
  }
};

const approveDoctorProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const doctorProfile = await DoctorProfile.findById(id);

    if (!doctorProfile) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    doctorProfile.approved = true;
    await doctorProfile.save();

    return res.status(200).json({
      message: "Doctor profile approved successfully",
      doctorProfile,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to approve doctor profile",
      error: error.message,
    });
  }
};

const deleteDoctorProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const doctorProfile = await DoctorProfile.findByIdAndDelete(id);

    if (!doctorProfile) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    return res.status(200).json({
      message: "Doctor profile deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete doctor profile",
      error: error.message,
    });
  }
};

module.exports = {
  createDoctorProfile,
  getAllDoctorProfiles,
  getDoctorProfileById,
  updateDoctorProfile,
  approveDoctorProfile,
  deleteDoctorProfile,
};