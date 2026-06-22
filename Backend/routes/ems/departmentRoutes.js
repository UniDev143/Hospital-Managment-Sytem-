const { body, param, query } = require('express-validator')
const { createCrudRouter } = require('./routeFactory')
const controller = require('../../controllers/ems/departmentController')

module.exports = createCrudRouter({
  controller,
  createRules: [
    body('name').isString().notEmpty().withMessage('name is required'),
    body('code').isString().notEmpty().withMessage('code is required'),
    body('description').optional({ nullable: true }).isString(),
    body('headStaffUserId').optional({ nullable: true }).isMongoId(),
    body('floor').optional({ nullable: true }).isString(),
    body('phone').optional({ nullable: true }).isString(),
    body('isActive').optional().isBoolean(),
  ],
  updateRules: [
    body('name').optional().isString().notEmpty(),
    body('code').optional().isString().notEmpty(),
    body('description').optional({ nullable: true }).isString(),
    body('headStaffUserId').optional({ nullable: true }).isMongoId(),
    body('floor').optional({ nullable: true }).isString(),
    body('phone').optional({ nullable: true }).isString(),
    body('isActive').optional().isBoolean(),
  ],
  listRules: [
    query('isActive').optional().isBoolean(),
    query('headStaffUserId').optional().isMongoId(),
  ],
  idRules: [param('id').isMongoId().withMessage('Valid id is required')],
})