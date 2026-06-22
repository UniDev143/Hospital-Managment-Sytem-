const { body, param, query } = require('express-validator')
const { createCrudRouter } = require('./routeFactory')
const controller = require('../../controllers/ems/shiftController')

module.exports = createCrudRouter({
  controller,
  createRules: [
    body('name').isString().notEmpty().withMessage('name is required'),
    body('code').isString().notEmpty().withMessage('code is required'),
    body('startTime').isString().notEmpty().withMessage('startTime is required'),
    body('endTime').isString().notEmpty().withMessage('endTime is required'),
    body('durationHours').isFloat({ min: 1, max: 24 }).withMessage('durationHours must be between 1 and 24'),
    body('allowedRoles').optional().isArray(),
    body('isActive').optional().isBoolean(),
  ],
  updateRules: [
    body('name').optional().isString().notEmpty(),
    body('code').optional().isString().notEmpty(),
    body('startTime').optional().isString().notEmpty(),
    body('endTime').optional().isString().notEmpty(),
    body('durationHours').optional().isFloat({ min: 1, max: 24 }),
    body('allowedRoles').optional().isArray(),
    body('isActive').optional().isBoolean(),
  ],
  listRules: [query('isActive').optional().isBoolean()],
  idRules: [param('id').isMongoId().withMessage('Valid id is required')],
})