// --- middleware/upload.js ---

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer to handle file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Ensure the uploads directory exists
    const dir = 'uploads/';
    if (!fs.existsSync(dir)){
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    // Generate a unique filename to prevent clashes
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  },
});

// Export the configured upload middleware
const upload = multer({ storage: storage });

module.exports = upload;
