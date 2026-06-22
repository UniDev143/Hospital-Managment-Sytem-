const { body, param, query } = require('express-validator')
const { createCrudRouter } = require('./routeFactory')
const controller = require('../../controllers/ems/employeeProfileController')

module.exports = createCrudRouter({
  controller,
  createRules: [
    body('staffUserId').isMongoId().withMessage('staffUserId is required'),
    body('doctorProfileId').optional({ nullable: true }).isMongoId(),
    body('departmentId').isMongoId().withMessage('departmentId is required'),
    body('designation').isString().notEmpty().withMessage('designation is required'),
    body('employmentType').optional().isIn(['full_time', 'part_time', 'contract', 'intern']),
    body('joiningDate').isISO8601().withMessage('joiningDate must be a valid date'),
    body('leavingDate').optional({ nullable: true }).isISO8601(),
    body('nationalId').optional({ nullable: true }).isString(),
    body('nurseProfile').optional({ nullable: true }).isObject(),
    body('receptionistProfile').optional({ nullable: true }).isObject(),
    body('pharmacistProfile').optional({ nullable: true }).isObject(),
    body('labTechnicianProfile').optional({ nullable: true }).isObject(),
    body('adminProfile').optional({ nullable: true }).isObject(),
    body('emergencyContact').optional({ nullable: true }).isObject(),
    body('notes').optional({ nullable: true }).isString(),
  ],
  updateRules: [
    body('staffUserId').optional().isMongoId(),
    body('doctorProfileId').optional({ nullable: true }).isMongoId(),
    body('departmentId').optional().isMongoId(),
    body('designation').optional().isString().notEmpty(),
    body('employmentType').optional().isIn(['full_time', 'part_time', 'contract', 'intern']),
    body('joiningDate').optional().isISO8601(),
    body('leavingDate').optional({ nullable: true }).isISO8601(),
    body('nationalId').optional({ nullable: true }).isString(),
    body('nurseProfile').optional({ nullable: true }).isObject(),
    body('receptionistProfile').optional({ nullable: true }).isObject(),
    body('pharmacistProfile').optional({ nullable: true }).isObject(),
    body('labTechnicianProfile').optional({ nullable: true }).isObject(),
    body('adminProfile').optional({ nullable: true }).isObject(),
    body('emergencyContact').optional({ nullable: true }).isObject(),
    body('notes').optional({ nullable: true }).isString(),
  ],
  listRules: [query('staffUserId').optional().isMongoId(), query('departmentId').optional().isMongoId()],
  idRules: [param('id').isMongoId().withMessage('Valid id is required')],
})