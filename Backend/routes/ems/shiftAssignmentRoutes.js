const { body, param, query } = require('express-validator')
const { createCrudRouter } = require('./routeFactory')
const controller = require('../../controllers/ems/shiftAssignmentController')

module.exports = createCrudRouter({
  controller,
  createRules: [
    body('staffUserId').isMongoId().withMessage('staffUserId is required'),
    body('departmentId').isMongoId().withMessage('departmentId is required'),
    body('shiftId').isMongoId().withMessage('shiftId is required'),
    body('date').isISO8601().withMessage('date must be a valid date'),
    body('assignedBy').optional({ nullable: true }).isMongoId(),
    body('status').optional().isIn(['scheduled', 'swapped', 'cancelled']),
    body('swappedWithStaffUserId').optional({ nullable: true }).isMongoId(),
    body('notes').optional({ nullable: true }).isString(),
  ],
  updateRules: [
    body('staffUserId').optional().isMongoId(),
    body('departmentId').optional().isMongoId(),
    body('shiftId').optional().isMongoId(),
    body('date').optional().isISO8601(),
    body('assignedBy').optional({ nullable: true }).isMongoId(),
    body('status').optional().isIn(['scheduled', 'swapped', 'cancelled']),
    body('swappedWithStaffUserId').optional({ nullable: true }).isMongoId(),
    body('notes').optional({ nullable: true }).isString(),
  ],
  listRules: [
    query('staffUserId').optional().isMongoId(),
    query('departmentId').optional().isMongoId(),
    query('shiftId').optional().isMongoId(),
  ],
  idRules: [param('id').isMongoId().withMessage('Valid id is required')],
})