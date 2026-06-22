const { body, param, query } = require('express-validator')
const { createCrudRouter } = require('./routeFactory')
const controller = require('../../controllers/ems/attendanceController')

module.exports = createCrudRouter({
  controller,
  createRules: [
    body('staffUserId').isMongoId().withMessage('staffUserId is required'),
    body('shiftAssignmentId').optional({ nullable: true }).isMongoId(),
    body('departmentId').isMongoId().withMessage('departmentId is required'),
    body('date').isISO8601().withMessage('date must be a valid date'),
    body('checkIn').optional({ nullable: true }).isObject(),
    body('checkOut').optional({ nullable: true }).isObject(),
    body('status').optional().isIn(['present', 'absent', 'late', 'half_day', 'on_leave', 'holiday', 'off']),
    body('hoursWorked').optional({ nullable: true }).isFloat({ min: 0 }),
    body('overtimeHours').optional().isFloat({ min: 0 }),
    body('isLate').optional().isBoolean(),
    body('lateByMinutes').optional().isInt({ min: 0 }),
    body('notes').optional({ nullable: true }).isString(),
  ],
  updateRules: [
    body('staffUserId').optional().isMongoId(),
    body('shiftAssignmentId').optional({ nullable: true }).isMongoId(),
    body('departmentId').optional().isMongoId(),
    body('date').optional().isISO8601(),
    body('checkIn').optional({ nullable: true }).isObject(),
    body('checkOut').optional({ nullable: true }).isObject(),
    body('status').optional().isIn(['present', 'absent', 'late', 'half_day', 'on_leave', 'holiday', 'off']),
    body('hoursWorked').optional({ nullable: true }).isFloat({ min: 0 }),
    body('overtimeHours').optional().isFloat({ min: 0 }),
    body('isLate').optional().isBoolean(),
    body('lateByMinutes').optional().isInt({ min: 0 }),
    body('notes').optional({ nullable: true }).isString(),
  ],
  listRules: [
    query('staffUserId').optional().isMongoId(),
    query('departmentId').optional().isMongoId(),
    query('status').optional().isIn(['present', 'absent', 'late', 'half_day', 'on_leave', 'holiday', 'off']),
  ],
  idRules: [param('id').isMongoId().withMessage('Valid id is required')],
})