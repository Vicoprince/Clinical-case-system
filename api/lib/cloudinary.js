const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const streamifier = require('streamifier');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Files land in memory (not disk - Vercel serverless has no writable disk anyway),
// then get streamed up to Cloudinary explicitly in the route handler below.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB per file
});

/**
 * Streams an in-memory file buffer to Cloudinary.
 * @param {Buffer} buffer
 * @param {string} folder - e.g. `clinical-case-files/PT-0001`
 * @param {string} originalName - used to build a readable public_id
 */
function uploadBufferToCloudinary(buffer, folder, originalName) {
  return new Promise((resolve, reject) => {
    const publicId = `${Date.now()}-${originalName.replace(/\.[^/.]+$/, '')}`;
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto', public_id: publicId }, // resource_type auto handles images + PDFs
      (error, result) => (error ? reject(error) : resolve(result))
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
}

module.exports = { cloudinary, upload, uploadBufferToCloudinary };
