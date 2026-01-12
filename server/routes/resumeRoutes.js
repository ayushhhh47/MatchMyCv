// --- routes/resumeRoutes.js ---

const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const resumeController = require('../controllers/resumeController');

// Define the API route for resume upload
// The `upload.single('resumeFile')` middleware handles the file before the controller logic
router.post('/upload', upload.single('resumeFile'), resumeController.uploadResume);

module.exports = router;
