const express = require("express");
const { body, param, query } = require("express-validator");
const authMiddleware = require("../middlewares/authMiddleware");
const {
  createDoctorGig,
  getAllDoctorGigs,
  getDoctorGigById,
  updateDoctorGig,
  deleteDoctorGig,
} = require("../controllers/doctorGigController");

const router = express.Router();

const dayValues = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const gigCreateRules = [
  body("title").isString().notEmpty().withMessage("title is required"),
  body("specialization").isString().notEmpty().withMessage("specialization is required"),
  body("description").optional().isString(),
  body("schedules").optional().isArray({ min: 1 }).withMessage("schedules must be a non-empty array"),
  body("schedules.*.day").optional().isIn(dayValues).withMessage("Invalid schedule day value"),
  body("schedules.*.startTime")
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage("schedule startTime must be HH:mm"),
  body("schedules.*.endTime")
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage("schedule endTime must be HH:mm"),
  body("schedules.*.maxPatients")
    .optional()
    .isInt({ min: 1 })
    .withMessage("schedule maxPatients must be a positive integer"),
  body("days").isArray({ min: 1 }).withMessage("days must be a non-empty array"),
  body("days.*").isIn(dayValues).withMessage("Invalid day value"),
  body("startTime").matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage("startTime must be HH:mm"),
  body("endTime").matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage("endTime must be HH:mm"),
  body("slotDurationMinutes")
    .isInt({ min: 5, max: 120 })
    .withMessage("slotDurationMinutes must be between 5 and 120"),
  body("consultationFee").isFloat({ min: 0 }).withMessage("consultationFee must be a number"),
  body("roomNumber").isString().notEmpty().withMessage("roomNumber is required"),
  body("blockedDates").optional().isArray().withMessage("blockedDates must be an array"),
  body("status")
    .optional()
    .isIn(["active", "paused"])
    .withMessage("Invalid status"),
];

const gigUpdateRules = [
  param("id").isMongoId().withMessage("Valid doctor gig id is required"),
  body("title").optional().isString().notEmpty(),
  body("specialization").optional().isString().notEmpty(),
  body("description").optional().isString(),
  body("schedules").optional().isArray({ min: 1 }).withMessage("schedules must be a non-empty array"),
  body("schedules.*.day").optional().isIn(dayValues).withMessage("Invalid schedule day value"),
  body("schedules.*.startTime")
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage("schedule startTime must be HH:mm"),
  body("schedules.*.endTime")
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage("schedule endTime must be HH:mm"),
  body("schedules.*.maxPatients")
    .optional()
    .isInt({ min: 1 })
    .withMessage("schedule maxPatients must be a positive integer"),
  body("days").optional().isArray({ min: 1 }).withMessage("days must be a non-empty array"),
  body("days.*").optional().isIn(dayValues).withMessage("Invalid day value"),
  body("startTime").optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage("startTime must be HH:mm"),
  body("endTime").optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage("endTime must be HH:mm"),
  body("slotDurationMinutes")
    .optional()
    .isInt({ min: 5, max: 120 })
    .withMessage("slotDurationMinutes must be between 5 and 120"),
  body("consultationFee").optional().isFloat({ min: 0 }).withMessage("consultationFee must be a number"),
  body("roomNumber").optional().isString().notEmpty(),
  body("blockedDates").optional().isArray().withMessage("blockedDates must be an array"),
  body("status")
    .optional()
    .isIn(["active", "paused"])
    .withMessage("Invalid status"),
];

router.get(
  "/",
  query("specialization").optional().isString(),
  query("status").optional().isIn(["active", "paused"]),
  query("doctorProfileId").optional().isMongoId(),
  query("search").optional().isString(),
  getAllDoctorGigs
);

router.get(
  "/:id",
  param("id").isMongoId().withMessage("Valid doctor gig id is required"),
  getDoctorGigById
);

router.post("/", authMiddleware, ...gigCreateRules, createDoctorGig);
router.put("/:id", authMiddleware, ...gigUpdateRules, updateDoctorGig);
router.delete(
  "/:id",
  authMiddleware,
  param("id").isMongoId().withMessage("Valid doctor gig id is required"),
  deleteDoctorGig
);

module.exports = router;