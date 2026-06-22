const express = require('express')
const router = express.Router()
const auth = require('../middlewares/authMiddleware')
const { authorize } = require('../middlewares/roles')
const controller = require('../controllers/labReportsController')

// upload report (only lab staff)
router.post('/reports', auth, authorize('lab_technician'), controller.uploadReport)

// search patients by name/phone
router.get('/patients', auth, authorize('lab_technician', 'doctor'), controller.searchPatients)

// get reports for patient (patient owner or lab staff)
router.get('/patients/:id/reports', auth, controller.getPatientReports)

module.exports = router
