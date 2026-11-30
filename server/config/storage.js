const path = require("path");
const fs = require("fs");

// Render persistent disk uses UPLOADS_DIR.
// Local development uses server/uploads.
const uploadsDir =
  process.env.UPLOADS_DIR || path.join(__dirname, "../uploads");

// Create storage directory if it does not exist.
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

module.exports = uploadsDir;
