const express = require('express')

const departmentRoutes = require('./ems/departmentRoutes')
const employeeProfileRoutes = require('./ems/employeeProfileRoutes')
const shiftRoutes = require('./ems/shiftRoutes')
const shiftAssignmentRoutes = require('./ems/shiftAssignmentRoutes')
const attendanceRoutes = require('./ems/attendanceRoutes')
const salaryStructureRoutes = require('./ems/salaryStructureRoutes')
const payrollRecordRoutes = require('./ems/payrollRecordRoutes')

const router = express.Router()

router.use('/departments', departmentRoutes)
router.use('/employee-profiles', employeeProfileRoutes)
router.use('/shifts', shiftRoutes)
router.use('/shift-assignments', shiftAssignmentRoutes)
router.use('/attendances', attendanceRoutes)
router.use('/salary-structures', salaryStructureRoutes)
router.use('/payroll-records', payrollRecordRoutes)

module.exports = router