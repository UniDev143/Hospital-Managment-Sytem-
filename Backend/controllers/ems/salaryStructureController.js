// EMS controller for SalaryStructure CRUD operations.
const SalaryStructure = require('../../models/EMS/SalaryStructure')
const { createCrudController } = require('./crudFactory')

module.exports = createCrudController({
  Model: SalaryStructure,
  entityLabel: 'salaryStructure',
  populate: ['staffUserId', 'createdBy'],
  defaultSort: { effectiveFrom: -1, createdAt: -1 },
})