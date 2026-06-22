const { validationResult } = require("express-validator");
const DoctorGig = require("../models/DoctorGig");
const DoctorProfile = require("../models/doctors");
const StaffUser = require("../models/staffUser");

const handleValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return false;
  }
  return true;
};

const normalizeDays = (days) => {
  if (!Array.isArray(days)) return [];
  return days.map((day) => String(day).trim());
};

const normalizeBlockedDates = (blockedDates) => {
  if (!Array.isArray(blockedDates)) return [];

  return blockedDates
    .map((value) => new Date(value))
    .filter((date) => !Number.isNaN(date.getTime()));
};

const normalizeSchedules = (schedules, fallback = {}) => {
  if (Array.isArray(schedules) && schedules.length > 0) {
    return schedules
      .map((schedule) => ({
        day: String(schedule.day || "").trim(),
        startTime: String(schedule.startTime || "").trim(),
        endTime: String(schedule.endTime || "").trim(),
        maxPatients: Number(schedule.maxPatients),
      }))
      .filter(
        (schedule) =>
          schedule.day &&
          schedule.startTime &&
          schedule.endTime &&
          Number.isInteger(schedule.maxPatients) &&
          schedule.maxPatients > 0
      );
  }

  const days = normalizeDays(fallback.days);
  const startTime = String(fallback.startTime || "").trim();
  const endTime = String(fallback.endTime || "").trim();
  const maxPatients = Number.isInteger(Number(fallback.maxSlotsPerDay))
    ? Number(fallback.maxSlotsPerDay)
    : calculateMaxSlotsPerDay(startTime, endTime, Number(fallback.slotDurationMinutes || 20));

  if (!days.length || !startTime || !endTime || !Number.isInteger(maxPatients) || maxPatients <= 0) {
    return [];
  }

  return days.map((day) => ({
    day,
    startTime,
    endTime,
    maxPatients,
  }));
};

const deriveGigWindowFields = (schedules, fallback = {}) => {
  if (Array.isArray(schedules) && schedules.length > 0) {
    return {
      days: schedules.map((schedule) => schedule.day),
      startTime: schedules[0].startTime,
      endTime: schedules[0].endTime,
      maxSlotsPerDay: Math.max(...schedules.map((schedule) => schedule.maxPatients)),
    };
  }

  const startTime = fallback.startTime;
  const endTime = fallback.endTime;
  const slotDurationMinutes = fallback.slotDurationMinutes ?? 20;
  const maxSlotsPerDay = calculateMaxSlotsPerDay(startTime, endTime, slotDurationMinutes);

  return {
    days: normalizeDays(fallback.days),
    startTime,
    endTime,
    maxSlotsPerDay,
  };
};

const calculateMaxSlotsPerDay = (startTime, endTime, slotDurationMinutes) => {
  const [startHours, startMinutes] = String(startTime).split(":").map(Number);
  const [endHours, endMinutes] = String(endTime).split(":").map(Number);

  if (
    [startHours, startMinutes, endHours, endMinutes].some((value) => Number.isNaN(value)) ||
    !Number.isFinite(slotDurationMinutes) ||
    slotDurationMinutes <= 0
  ) {
    return null;
  }

  const startTotalMinutes = startHours * 60 + startMinutes;
  const endTotalMinutes = endHours * 60 + endMinutes;
  const totalMinutes = endTotalMinutes - startTotalMinutes;

  if (totalMinutes <= 0) {
    return null;
  }

  return Math.floor(totalMinutes / slotDurationMinutes);
};

const getDoctorContext = async (req) => {
  const email = String(req.user?.email || "").trim().toLowerCase();
  if (!email) {
    return { status: 401, message: "Authentication required" };
  }

  const staffUser = await StaffUser.findOne({ email });
  if (!staffUser || staffUser.role !== "doctor") {
    return { status: 403, message: "Doctor access required" };
  }

  const doctorProfile = await DoctorProfile.findOne({ staffUserId: staffUser._id });
  if (!doctorProfile) {
    return { status: 403, message: "Doctor profile not found" };
  }

  if (!doctorProfile.approved) {
    return { status: 403, message: "Approved doctor profile required" };
  }

  return { staffUser, doctorProfile };
};

const buildGigPayload = (body, doctorProfileId, existingGig = null) => {
  const schedules = normalizeSchedules(body.schedules, {
    days: body.days ?? existingGig?.days,
    startTime: body.startTime ?? existingGig?.startTime,
    endTime: body.endTime ?? existingGig?.endTime,
    maxSlotsPerDay: body.maxSlotsPerDay ?? existingGig?.maxSlotsPerDay,
    slotDurationMinutes: body.slotDurationMinutes ?? existingGig?.slotDurationMinutes,
  });

  const windowFields = deriveGigWindowFields(schedules, {
    days: body.days ?? existingGig?.days,
    startTime: body.startTime ?? existingGig?.startTime,
    endTime: body.endTime ?? existingGig?.endTime,
    maxSlotsPerDay: body.maxSlotsPerDay ?? existingGig?.maxSlotsPerDay,
    slotDurationMinutes: body.slotDurationMinutes ?? existingGig?.slotDurationMinutes,
  });

  return {
    doctorProfileId,
    title: body.title ?? existingGig?.title,
    specialization: body.specialization ?? existingGig?.specialization,
    description:
      typeof body.description !== "undefined"
        ? body.description
        : existingGig?.description ?? null,
    schedules: schedules.length > 0 ? schedules : existingGig?.schedules ?? [],
    days: windowFields.days,
    startTime: windowFields.startTime,
    endTime: windowFields.endTime,
    slotDurationMinutes: body.slotDurationMinutes ?? existingGig?.slotDurationMinutes ?? 20,
    maxSlotsPerDay: windowFields.maxSlotsPerDay,
    consultationFee:
      typeof body.consultationFee !== "undefined"
        ? body.consultationFee
        : existingGig?.consultationFee,
    roomNumber: body.roomNumber ?? existingGig?.roomNumber,
    blockedDates:
      typeof body.blockedDates !== "undefined"
        ? normalizeBlockedDates(body.blockedDates)
        : existingGig?.blockedDates ?? [],
    status: body.status ?? existingGig?.status ?? "active",
  };
};

const createDoctorGig = async (req, res) => {
  try {
    if (!handleValidation(req, res)) return;

    const doctorContext = await getDoctorContext(req);
    if (doctorContext.status) {
      return res.status(doctorContext.status).json({ message: doctorContext.message });
    }

    const payload = buildGigPayload(req.body, doctorContext.doctorProfile._id);

    if (!payload.days || payload.days.length === 0) {
      return res.status(400).json({ message: "At least one day is required" });
    }

    if (!payload.schedules || payload.schedules.length === 0) {
      return res.status(400).json({ message: "At least one schedule window is required" });
    }

    if (!payload.maxSlotsPerDay && payload.maxSlotsPerDay !== 0) {
      return res.status(400).json({ message: "Invalid time window or slot duration" });
    }

    const doctorGig = await DoctorGig.create(payload);

    return res.status(201).json({
      message: "Doctor gig created successfully",
      doctorGig,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create doctor gig",
      error: error.message,
    });
  }
};

const getAllDoctorGigs = async (req, res) => {
  try {
    const { specialization, status, doctorProfileId, search } = req.query;
    const filter = { status: { $ne: "deleted" } };

    if (specialization) {
      filter.specialization = specialization;
    }

    if (status) {
      filter.status = status;
    }

    if (doctorProfileId) {
      filter.doctorProfileId = doctorProfileId;
    }

    if (search) {
      const regex = new RegExp(String(search).trim(), "i");
      filter.$or = [
        { title: regex },
        { specialization: regex },
        { description: regex },
        { roomNumber: regex },
      ];
    }

    const doctorGigs = await DoctorGig.find(filter)
      .populate({
        path: "doctorProfileId",
        select: "staffUserId specialization qualifications licenseNumber experienceYears bio approved",
        populate: {
          path: "staffUserId",
          select: "name email avatar",
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: doctorGigs.length,
      doctorGigs,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch doctor gigs",
      error: error.message,
    });
  }
};

const getDoctorGigById = async (req, res) => {
  try {
    const { id } = req.params;
    const doctorGig = await DoctorGig.findById(id).populate({
      path: "doctorProfileId",
      select: "staffUserId specialization qualifications licenseNumber experienceYears bio approved",
      populate: {
        path: "staffUserId",
        select: "name email avatar",
      },
    });

    if (!doctorGig) {
      return res.status(404).json({ message: "Doctor gig not found" });
    }

    if (doctorGig.status === "deleted") {
      return res.status(404).json({ message: "Doctor gig not found" });
    }

    return res.status(200).json({ doctorGig });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch doctor gig",
      error: error.message,
    });
  }
};

const updateDoctorGig = async (req, res) => {
  try {
    if (!handleValidation(req, res)) return;

    const doctorContext = await getDoctorContext(req);
    if (doctorContext.status) {
      return res.status(doctorContext.status).json({ message: doctorContext.message });
    }

    const { id } = req.params;
    const doctorGig = await DoctorGig.findById(id);

    if (!doctorGig) {
      return res.status(404).json({ message: "Doctor gig not found" });
    }

    if (doctorGig.status === "deleted") {
      return res.status(404).json({ message: "Doctor gig not found" });
    }

    if (doctorGig.doctorProfileId.toString() !== doctorContext.doctorProfile._id.toString()) {
      return res.status(403).json({ message: "You can only update your own gigs" });
    }

    const nextPayload = buildGigPayload(req.body, doctorContext.doctorProfile._id, doctorGig);

    Object.assign(doctorGig, nextPayload);

    if (!doctorGig.days || doctorGig.days.length === 0) {
      return res.status(400).json({ message: "At least one day is required" });
    }

    if (!doctorGig.schedules || doctorGig.schedules.length === 0) {
      return res.status(400).json({ message: "At least one schedule window is required" });
    }

    if (!doctorGig.maxSlotsPerDay && doctorGig.maxSlotsPerDay !== 0) {
      return res.status(400).json({ message: "Invalid time window or slot duration" });
    }

    await doctorGig.save();

    return res.status(200).json({
      message: "Doctor gig updated successfully",
      doctorGig,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update doctor gig",
      error: error.message,
    });
  }
};

const deleteDoctorGig = async (req, res) => {
  try {
    const doctorContext = await getDoctorContext(req);
    if (doctorContext.status) {
      return res.status(doctorContext.status).json({ message: doctorContext.message });
    }

    const { id } = req.params;
    const doctorGig = await DoctorGig.findById(id);

    if (!doctorGig) {
      return res.status(404).json({ message: "Doctor gig not found" });
    }

    if (doctorGig.status === "deleted") {
      return res.status(404).json({ message: "Doctor gig not found" });
    }

    if (doctorGig.doctorProfileId.toString() !== doctorContext.doctorProfile._id.toString()) {
      return res.status(403).json({ message: "You can only delete your own gigs" });
    }

    doctorGig.status = "deleted";
    await doctorGig.save();

    return res.status(200).json({
      message: "Doctor gig deleted successfully",
      doctorGig,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete doctor gig",
      error: error.message,
    });
  }
};

module.exports = {
  createDoctorGig,
  getAllDoctorGigs,
  getDoctorGigById,
  updateDoctorGig,
  deleteDoctorGig,
};