const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const { body, param } = require('express-validator');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const { sendMessage, getMyChats, getChatMessages } = require('../controllers/chatController');

router.use(authMiddleware);

router.post(
  '/',
  [body('doctorProfileId').isMongoId(), body('patientId').isMongoId(), body('text').isString().notEmpty()],
  sendMessage
);

// upload attachment for a chat
router.post('/:id/attachments', upload.single('file'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    // return accessible URL
    const url = `/uploads/${req.file.filename}`;
    return res.status(201).json({ url });
  } catch (err) {
    console.error('upload attachment error', err);
    return res.status(500).json({ message: 'Failed to upload' });
  }
});

router.get('/mine', getMyChats);

router.get('/:id', [param('id').isMongoId()], getChatMessages);

module.exports = router;
