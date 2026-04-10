const multer = require('multer');

// Store file identically in memory map so streaming services can hook it
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Reject non-PDFs since standard verification checks PDF fingerprints
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only valid PDF documents are allowed to be uploaded!'), false);
  }
};

const upload = multer({ 
  storage, 
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // Hard limit 10MB chunk threshold
  }
});

module.exports = upload;
