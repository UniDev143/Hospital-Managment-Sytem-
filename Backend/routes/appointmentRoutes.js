const express = require("express");
const { body, param } = require("express-validator");
const authMiddleware = require("../middlewares/authMiddleware");
const {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  deleteAppointment,
  getDoctorAppointments,
  updateDoctorAppointmentStatus,
} = require("../controllers/appointmentController");

const router = express.Router();

const appointmentCreateRules = [
  body("patientId").isMongoId().withMessage("patientId is required"),
  body("gigId").isMongoId().withMessage("gigId is required"),
  body("appointmentDate").isISO8601().withMessage("Valid appointmentDate is required"),
  body("appointmentTime")
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage("appointmentTime must be HH:mm"),
  body("reasonForVisit").optional().isString(),
];

router.use(authMiddleware);

router.post("/", ...appointmentCreateRules, createAppointment);
router.get("/mine", getMyAppointments);
router.get("/doctor", getDoctorAppointments);
router.patch(
  "/:id/status",
  param("id").isMongoId().withMessage("Valid appointment id is required"),
  body("status").isIn(["completed"]).withMessage("status must be completed"),
  updateDoctorAppointmentStatus
);
router.get("/:id", param("id").isMongoId().withMessage("Valid appointment id is required"), getAppointmentById);
router.delete("/:id", param("id").isMongoId().withMessage("Valid appointment id is required"), deleteAppointment);

module.exports = router;