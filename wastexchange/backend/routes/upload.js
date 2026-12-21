const express = require('express');
const router = express.Router();
const { uploadToImageKit } = require('../controllers/uploadController');

// POST /api/upload/imagekit
router.post('/imagekit', uploadToImageKit);

module.exports = router;
