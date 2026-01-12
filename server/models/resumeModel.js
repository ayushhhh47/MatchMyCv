const mongoose = require('mongoose');

// Define the schema for the Resume document
const resumeSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  originalResumeUrl: {
    type: String,
    required: true,
  },
  jobDescription: {
    type: String,
    required: true,
  },
  customizedResumeUrl: {
    type: String,
    required: false,
  },
  // --- CRITICAL FIELD FOR AI DATA ---
  customizedResumeData: {
    type: Object,
    required: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create and export the model
// Check if the model exists before compiling it (prevents hot-reload errors)
const Resume = mongoose.models.Resume || mongoose.model('Resume', resumeSchema);

module.exports = Resume;