const express = require("express");
const { body, param, query } = require("express-validator");
const authMiddleware = require("../middlewares/authMiddleware");
const {
  createDoctorProfile,
  getAllDoctorProfiles,
  getDoctorProfileById,
  updateDoctorProfile,
  approveDoctorProfile,
  deleteDoctorProfile,
} = require("../controllers/doctorController");

const router = express.Router();

const doctorCreateRules = [
  body("staffUserId").isMongoId().withMessage("staffUserId is required"),
  body("specialization").isString().notEmpty().withMessage("specialization is required"),
  body("qualifications").optional().isArray().withMessage("qualifications must be an array"),
  body("licenseNumber").isString().notEmpty().withMessage("licenseNumber is required"),
  body("experienceYears").optional().isInt({ min: 0 }).withMessage("experienceYears must be a number"),
  body("bio").optional().isString(),
  body("isAcceptingPatients").optional().isBoolean().withMessage("isAcceptingPatients must be boolean"),
];

const doctorUpdateRules = [
  param("id").isMongoId().withMessage("Valid doctor profile id is required"),
  body("staffUserId").optional().isMongoId().withMessage("staffUserId must be a valid mongo id"),
  body("specialization").optional().isString().notEmpty(),
  body("qualifications").optional().isArray().withMessage("qualifications must be an array"),
  body("licenseNumber").optional().isString().notEmpty(),
  body("experienceYears").optional().isInt({ min: 0 }).withMessage("experienceYears must be a number"),
  body("bio").optional().isString(),
  body("isAcceptingPatients").optional().isBoolean().withMessage("isAcceptingPatients must be boolean"),
];

router.get(
  "/",
  query("approved").optional().isBoolean(),
  query("specialization").optional().isString(),
  query("search").optional().isString(),
  getAllDoctorProfiles
);

router.use(authMiddleware);

router.post("/", ...doctorCreateRules, createDoctorProfile);




router.get("/:id", param("id").isMongoId().withMessage("Valid doctor profile id is required"), getDoctorProfileById);
router.put("/:id", ...doctorUpdateRules, updateDoctorProfile);
router.patch(
  "/:id/approve",
  param("id").isMongoId().withMessage("Valid doctor profile id is required"),
  approveDoctorProfile
);
router.delete("/:id", param("id").isMongoId().withMessage("Valid doctor profile id is required"), deleteDoctorProfile);

module.exports = router;