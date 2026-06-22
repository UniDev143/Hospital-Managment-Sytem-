const multer = require('multer')
const streamifier = require('streamifier')
const cloudinary = require('cloudinary').v2
const Report = require('../models/Report')
const Patient = require('../models/patient')
const StaffUser = require('../models/staffUser')

// multer memory storage
const storage = multer.memoryStorage()
const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024 } }) // 25MB

// configure cloudinary via env CLOUDINARY_URL or explicit config in main.js

// POST /api/lab/reports
const uploadReport = [
  upload.single('file'),
  async (req, res) => {
    try {
        // verify Cloudinary configuration early to provide a clear error
        const cloudConfig = cloudinary.config ? cloudinary.config() : null
        const cloudName = (cloudConfig && cloudConfig.cloud_name) || process.env.CLOUDINARY_CLOUD_NAME || null
        if (!cloudName || String(cloudName).toLowerCase() === 'untitled') {
          console.error('Cloudinary misconfigured - cloud_name:', cloudName)
          return res.status(500).json({ message: 'Cloudinary is not configured correctly. Set CLOUDINARY_URL or CLOUDINARY_CLOUD_NAME/CLOUDINARY_API_KEY/CLOUDINARY_API_SECRET in environment.' })
        }

        const uploader = async (buffer) => new Promise((resolve, reject) => {
        const writeStream = cloudinary.uploader.upload_stream({ resource_type: 'auto' }, (error, result) => {
          if (error) return reject(error)
          resolve(result)
        })
        streamifier.createReadStream(buffer).pipe(writeStream)
      })

      const user = req.user
      const staffId = user && user.id
      const staff = await StaffUser.findById(staffId)
      if (!staff || staff.role !== 'lab_technician') {
        return res.status(403).json({ message: 'Only lab staff can upload reports' })
      }

      const { patientId, notes, reportTitle, reportType } = req.body
      if (!patientId) return res.status(400).json({ message: 'patientId required' })

      const patient = await Patient.findById(patientId)
      if (!patient) return res.status(404).json({ message: 'Patient not found' })

      if (!req.file || !req.file.buffer) return res.status(400).json({ message: 'file required' })

      // upload to cloudinary
      const result = await uploader(req.file.buffer)

      const report = await Report.create({
        userId: patient.userId,
        patientId: patient._id,
        uploadedBy: staff._id,
        reportTitle: reportTitle || null,
        reportType: reportType || null,
        fileUrl: result.secure_url,
        filePublicId: result.public_id,
        fileName: req.file.originalname,
        mimeType: req.file.mimetype,
        notes: notes || null,
      })

      return res.status(201).json({ success: true, report })
    } catch (err) {
      console.error('uploadReport error', err)
      return res.status(500).json({ message: 'Failed to upload report' })
    }
  }
]

// GET /api/lab/patients?name=&phone= or ?query=
const searchPatients = async (req, res) => {
  try {
    const name = String(req.query.name || '').trim()
    const phone = String(req.query.phone || '').trim()
    const query = String(req.query.query || '').trim()

    let patients = []

    // Preferred mode: verify with both name and phone.
    if (name && phone) {
      const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const nameRegex = new RegExp(escapedName, 'i')
      const normalizedPhone = phone.replace(/\D/g, '')
      const candidates = await Patient.find({ name: nameRegex }).limit(100)

      // Compare phone values in a format-insensitive way (+92, spaces, dashes, etc.).
      patients = candidates.filter((patient) => {
        const stored = String(patient.phone || '').replace(/\D/g, '')
        if (!stored || !normalizedPhone) return false
        return (
          stored === normalizedPhone ||
          stored.endsWith(normalizedPhone) ||
          normalizedPhone.endsWith(stored)
        )
      })
      return res.status(200).json({ patients })
    }

    // Backward-compatible mode: single query by name or phone.
    if (!query) return res.status(200).json({ patients: [] })
    const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    patients = await Patient.find({ $or: [{ name: regex }, { phone: regex }] }).limit(50)
    return res.status(200).json({ patients })
  } catch (err) {
    console.error('searchPatients', err)
    return res.status(500).json({ message: 'Failed to search patients' })
  }
}

// GET /api/patients/:id/reports
const getPatientReports = async (req, res) => {
  try {
    const { id } = req.params
    const user = req.user
    const reports = await Report.find({ patientId: id }).populate('uploadedBy', 'name email')

    // authorization: allow if requester is lab staff, doctor, or the owner user
    const isLabOrDoctor = user && ['lab_technician', 'doctor'].includes(user.role)
    // find patient to check owner
    const patient = await Patient.findById(id)
    if (!patient) return res.status(404).json({ message: 'Patient not found' })

    if (!isLabOrDoctor && String(patient.userId) !== String(user.id)) {
      return res.status(403).json({ message: 'Not authorized to view reports' })
    }

    return res.status(200).json({ reports })
  } catch (err) {
    console.error('getPatientReports', err)
    return res.status(500).json({ message: 'Failed to fetch reports' })
  }
}

module.exports = {
  uploadReport,
  searchPatients,
  getPatientReports,
}
