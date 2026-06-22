const { validationResult } = require("express-validator");
const Appointment = require("../models/Appointment");
const DoctorGig = require("../models/DoctorGig");
const DoctorProfile = require("../models/doctors");
const Patient = require("../models/patient");
const StaffUser = require("../models/staffUser");
const User = require("../models/User");

const handleValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return false;
  }
  return true;
};

const dayValues = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const getDayLabel = (date) => dayValues[new Date(date).getUTCDay()];

const parseTimeToMinutes = (time) => {
  const [hours, minutes] = String(time).split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  return hours * 60 + minutes;
};

const isTimeWithinWindow = (time, startTime, endTime) => {
  const timeMinutes = parseTimeToMinutes(time);
  const startMinutes = parseTimeToMinutes(startTime);
  const endMinutes = parseTimeToMinutes(endTime);

  if ([timeMinutes, startMinutes, endMinutes].some((value) => value === null)) {
    return false;
  }

  return timeMinutes >= startMinutes && timeMinutes <= endMinutes;
};

const normalizeDateOnly = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
};

const buildLegacySchedule = (gig, gigScheduleDay) => {
  if (!Array.isArray(gig.days) || !gig.days.includes(gigScheduleDay)) {
    return null;
  }

  if (!gig.startTime || !gig.endTime || !Number.isFinite(Number(gig.maxSlotsPerDay))) {
    return null;
  }

  return {
    day: gigScheduleDay,
    startTime: gig.startTime,
    endTime: gig.endTime,
    maxPatients: Number(gig.maxSlotsPerDay),
  };
};

const getLoggedInUser = async (req) => {
  const userId = req.user && req.user.id;
  if (!userId) {
    return { status: 401, message: "Authentication required" };
  }

  const user = await User.findById(userId);
  if (!user) {
    return { status: 401, message: "Authentication required" };
  }

  return { user };
};

const getLoggedInDoctor = async (req) => {
  const staffUserId = req.user && req.user.id;
  if (!staffUserId) {
    return { status: 401, message: "Authentication required" };
  }

  const staffUser = await StaffUser.findById(staffUserId);
  if (!staffUser || staffUser.role !== "doctor") {
    return { status: 403, message: "Doctor access required" };
  }

  const doctorProfile = await DoctorProfile.findOne({ staffUserId: staffUser._id });
  if (!doctorProfile) {
    return { status: 404, message: "Doctor profile not found" };
  }

  return { staffUser, doctorProfile };
};

const createAppointment = async (req, res) => {
  try {
    if (!handleValidation(req, res)) return;

    const authContext = await getLoggedInUser(req);
    if (authContext.status) {
      return res.status(authContext.status).json({ message: authContext.message });
    }

    const { patientId, gigId, appointmentDate, appointmentTime, reasonForVisit } = req.body;
    const userId = authContext.user._id;

    const patient = await Patient.findOne({ _id: patientId, userId });
    if (!patient) {
      return res.status(404).json({ message: "Selected patient not found for this user" });
    }

    const gig = await DoctorGig.findById(gigId);
    if (!gig || gig.status !== "active") {
      return res.status(404).json({ message: "Doctor gig not found" });
    }

    const normalizedDate = normalizeDateOnly(appointmentDate);
    if (!normalizedDate) {
      return res.status(400).json({ message: "Valid appointmentDate is required" });
    }

    const gigScheduleDay = getDayLabel(normalizedDate);
    const gigSchedule = Array.isArray(gig.schedules)
      ? gig.schedules.find((schedule) => schedule.day === gigScheduleDay)
      : buildLegacySchedule(gig, gigScheduleDay);

    if (!gigSchedule) {
      return res.status(400).json({ message: "Selected date is not available for this gig" });
    }

    if (!isTimeWithinWindow(appointmentTime, gigSchedule.startTime, gigSchedule.endTime)) {
      return res.status(400).json({
        message: `Appointment time must be between ${gigSchedule.startTime} and ${gigSchedule.endTime}`,
      });
    }

    const currentBookings = await Appointment.countDocuments({
      gigId,
      gigScheduleDay,
      appointmentDate: normalizedDate,
      status: { $ne: "cancelled" },
    });

    if (currentBookings >= gigSchedule.maxPatients) {
      return res.status(409).json({ message: "This slot is fully booked" });
    }

    const appointment = await Appointment.create({
      userId,
      patientId,
      gigId,
      doctorProfileId: gig.doctorProfileId,
      gigScheduleDay,
      gigScheduleStartTime: gigSchedule.startTime,
      gigScheduleEndTime: gigSchedule.endTime,
      gigScheduleMaxPatients: gigSchedule.maxPatients,
      appointmentDate: normalizedDate,
      appointmentTime,
      feePaid: gig.consultationFee,
      roomNumber: gig.roomNumber,
      reasonForVisit: reasonForVisit ?? null,
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate({
        path: "patientId",
        select: "name email phone gender dob relation relationType address bloodGroup allergies emergencyContact medicalReports",
        populate: { path: "medicalReports" },
      })
      .populate("gigId", "title specialization roomNumber status schedules")
      .populate("doctorProfileId", "specialization qualifications licenseNumber experienceYears bio approved");

    return res.status(201).json({
      message: "Appointment created successfully",
      appointment: populatedAppointment,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create appointment",
      error: error.message,
    });
  }
};

const getMyAppointments = async (req, res) => {
  try {
    const authContext = await getLoggedInUser(req);
    if (authContext.status) {
      return res.status(authContext.status).json({ message: authContext.message });
    }

    const appointments = await Appointment.find({ userId: authContext.user._id })
      .populate({
        path: "patientId",
        select: "name email phone gender dob relation relationType address bloodGroup allergies emergencyContact medicalReports",
        populate: { path: "medicalReports" },
      })
      .populate("gigId", "title specialization roomNumber status schedules")
      .populate("doctorProfileId", "specialization qualifications licenseNumber experienceYears bio approved")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch appointments",
      error: error.message,
    });
  }
};

const getAppointmentById = async (req, res) => {
  try {
    const authContext = await getLoggedInUser(req);
    if (authContext.status) {
      return res.status(authContext.status).json({ message: authContext.message });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      userId: authContext.user._id,
    })
      .populate({
        path: "patientId",
        select: "name email phone gender dob relation relationType address bloodGroup allergies emergencyContact medicalReports",
        populate: { path: "medicalReports" },
      })
      .populate("gigId", "title specialization roomNumber status schedules")
      .populate("doctorProfileId", "specialization qualifications licenseNumber experienceYears bio approved");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    return res.status(200).json({ appointment });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch appointment",
      error: error.message,
    });
  }
};

const deleteAppointment = async (req, res) => {
  try {
    const authContext = await getLoggedInUser(req);
    if (authContext.status) {
      return res.status(authContext.status).json({ message: authContext.message });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      userId: authContext.user._id,
    });

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.status === "cancelled") {
      return res.status(404).json({ message: "Appointment not found" });
    }

    appointment.status = "cancelled";
    appointment.cancelledBy = "patient";
    await appointment.save();

    return res.status(200).json({
      message: "Appointment cancelled successfully",
      appointment,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to cancel appointment",
      error: error.message,
    });
  }
};

const getDoctorAppointments = async (req, res) => {
  try {
    const doctorContext = await getLoggedInDoctor(req);
    if (doctorContext.status) {
      return res.status(doctorContext.status).json({ message: doctorContext.message });
    }

    const appointments = await Appointment.find({
      doctorProfileId: doctorContext.doctorProfile._id,
      status: { $ne: "cancelled" },
    })
      .populate({
        path: "patientId",
        select: "name email phone gender dob relation relationType bloodGroup allergies emergencyContact",
      })
      .populate("gigId", "title specialization roomNumber status schedules")
      .sort({ appointmentDate: 1, appointmentTime: 1, createdAt: -1 });

    return res.status(200).json({
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch doctor appointments",
      error: error.message,
    });
  }
};

const updateDoctorAppointmentStatus = async (req, res) => {
  try {
    if (!handleValidation(req, res)) return;

    const doctorContext = await getLoggedInDoctor(req);
    if (doctorContext.status) {
      return res.status(doctorContext.status).json({ message: doctorContext.message });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      doctorProfileId: doctorContext.doctorProfile._id,
    }).populate({
      path: "patientId",
      select: "name email phone gender dob relation relationType bloodGroup allergies emergencyContact",
    });

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (req.body.status !== "completed") {
      return res.status(400).json({ message: "Only completed status can be set by doctor" });
    }

    if (appointment.status !== "confirmed") {
      return res.status(409).json({ message: "Only confirmed appointments can be marked completed" });
    }

    appointment.status = "completed";
    await appointment.save();

    return res.status(200).json({
      message: "Appointment marked as completed",
      appointment,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update appointment status",
      error: error.message,
    });
  }
};

module.exports = {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  deleteAppointment,
  getDoctorAppointments,
  updateDoctorAppointmentStatus,
};