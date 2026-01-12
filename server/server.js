// --- server.js ---

const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors'); // <--- IMPORT THIS

// Load environment variables
dotenv.config();

// Import API routes
const resumeRoutes = require('./routes/resumeRoutes');

// --- Initialization ---
const app = express();
const port = process.env.PORT || 5000;

// --- Middleware ---
app.use(cors()); // <--- ADD THIS LINE (Allows Frontend to connect)
app.use(express.json());

// --- MongoDB Connection ---
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('MongoDB connected successfully.'))
.catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
});

// --- API Routes ---
app.use('/api/resumes', resumeRoutes);

// --- Server Startup ---
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});