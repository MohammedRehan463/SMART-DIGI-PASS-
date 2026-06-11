
const multer = require('multer');
const cloudinary = require('../utils/cloudinary');
const streamifier = require('streamifier');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp'
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and PDF files are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 // 5MB default
  }
});

// Middleware to upload a single file to Cloudinary
const uploadToCloudinary = (fieldName, folder = 'documents') => async (req, res, next) => {
  if (!req.file) return next();
  try {
    const stream = cloudinary.uploader.upload_stream({
      folder,
      resource_type: req.file.mimetype === 'application/pdf' ? 'raw' : 'auto',
      type: 'private'
    }, (error, result) => {
      if (error) {
        return next(error);
      }
      req.file.cloudinaryUrl = result.secure_url; // Store secure_url for controller
      req.file.cloudinaryPublicId = result.public_id;
      next();
    });
    streamifier.createReadStream(req.file.buffer).pipe(stream);
  } catch (err) {
    next(err);
  }
};

// Middleware to upload multiple files to Cloudinary for each field
const uploadMultipleToCloudinary = (fields, folder = 'documents') => async (req, res, next) => {
  if (!req.files) return next();
  try {
    const uploadPromises = [];
    fields.forEach(field => {
      const files = req.files[field];
      if (files && files.length > 0) {
        files.forEach((file, idx) => {
          uploadPromises.push(new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream({
              folder,
              resource_type: file.mimetype === 'application/pdf' ? 'raw' : 'auto',
            }, (error, result) => {
              if (error) {
                console.error('Cloudinary upload error:', error);
                return reject(error);
              }
              req.files[field][idx].cloudinaryUrl = result.secure_url;
              req.files[field][idx].cloudinaryPublicId = result.public_id;
              // Remove buffer to avoid saving raw data in MongoDB
              delete req.files[field][idx].buffer;
              console.log(`[Cloudinary] Uploaded ${field} file, url:`, result.secure_url);
              resolve();
            });
            streamifier.createReadStream(file.buffer).pipe(stream);
          }));
        });
      }
    });
    await Promise.all(uploadPromises);
    next();
  } catch (err) {
    console.error('Cloudinary upload middleware error:', err);
    res.status(500).json({ success: false, message: 'File upload failed', error: err.message });
  }
};

module.exports = {
  upload,
  uploadToCloudinary,
  uploadMultipleToCloudinary
};
