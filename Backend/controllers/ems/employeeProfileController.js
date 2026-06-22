// EMS controller for EmployeeProfile CRUD operations.
const EmployeeProfile = require('../../models/EMS/EmployeeProfile')
const { createCrudController } = require('./crudFactory')

module.exports = createCrudController({
  Model: EmployeeProfile,
  entityLabel: 'employeeProfile',
  populate: ['staffUserId', 'doctorProfileId', 'departmentId'],
})