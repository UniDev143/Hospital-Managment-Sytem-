// EMS controller for PayrollRecord CRUD operations.
const PayrollRecord = require('../../models/EMS/PayrollRecord')
const { createCrudController } = require('./crudFactory')

module.exports = createCrudController({
  Model: PayrollRecord,
  entityLabel: 'payrollRecord',
  populate: ['staffUserId', 'salaryStructureId', 'approvedBy', 'generatedBy'],
  defaultSort: { year: -1, month: -1, createdAt: -1 },
})