const { body, param, query } = require('express-validator')
const { createCrudRouter } = require('./routeFactory')
const controller = require('../../controllers/ems/salaryStructureController')

module.exports = createCrudRouter({
  controller,
  createRules: [
    body('staffUserId').isMongoId().withMessage('staffUserId is required'),
    body('effectiveFrom').isISO8601().withMessage('effectiveFrom must be a valid date'),
    body('effectiveTo').optional({ nullable: true }).isISO8601(),
    body('currency').optional().isString(),
    body('basicSalary').isFloat({ min: 0 }).withMessage('basicSalary must be >= 0'),
    body('allowances').optional().isObject(),
    body('deductions').optional().isObject(),
    body('overtimeRatePerHour').optional().isFloat({ min: 0 }),
    body('createdBy').optional({ nullable: true }).isMongoId(),
    body('notes').optional({ nullable: true }).isString(),
  ],
  updateRules: [
    body('staffUserId').optional().isMongoId(),
    body('effectiveFrom').optional().isISO8601(),
    body('effectiveTo').optional({ nullable: true }).isISO8601(),
    body('currency').optional().isString(),
    body('basicSalary').optional().isFloat({ min: 0 }),
    body('allowances').optional().isObject(),
    body('deductions').optional().isObject(),
    body('overtimeRatePerHour').optional().isFloat({ min: 0 }),
    body('createdBy').optional({ nullable: true }).isMongoId(),
    body('notes').optional({ nullable: true }).isString(),
  ],
  listRules: [query('staffUserId').optional().isMongoId()],
  idRules: [param('id').isMongoId().withMessage('Valid id is required')],
})