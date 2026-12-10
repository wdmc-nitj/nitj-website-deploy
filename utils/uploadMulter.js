//imports ----------------------------------------------------->
const fs = require("fs");
const multer = require("multer");
const path = require("path");

let sharp = null;
try {
  sharp = require("sharp");
} catch (_) {
  // Optional fallback if sharp has not been installed yet
}

const OPTIMIZABLE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const MAX_DIMENSION = 1920;

/**
 * Resize and compress uploaded raster images in-place when sharp is available.
 * Non-image uploads and failures fall back to keeping the original file intact.
 */
async function optimizeUploadedImage(file) {
  if (!sharp || !file || !file.path) return;

  const ext = path.extname(file.originalname || file.path).toLowerCase();
  if (!OPTIMIZABLE_EXTS.has(ext)) return;

  const tmpPath = `${file.path}.opt_tmp${ext}`;
  try {
    let pipeline = sharp(file.path)
      .rotate()
      .resize(MAX_DIMENSION, MAX_DIMENSION, {
        fit: "inside",
        withoutEnlargement: true,
      });

    if (ext === ".png") {
      pipeline = pipeline.png({ compressionLevel: 8 });
    } else if (ext === ".webp") {
      pipeline = pipeline.webp({ quality: 82 });
    } else {
      pipeline = pipeline.jpeg({ quality: 82, progressive: true });
    }

    await pipeline.toFile(tmpPath);

    const [origStat, optStat] = await Promise.all([
      fs.promises.stat(file.path),
      fs.promises.stat(tmpPath),
    ]);

    if (optStat.size < origStat.size) {
      await fs.promises.rename(tmpPath, file.path);
      file.size = optStat.size;
    } else {
      await fs.promises.unlink(tmpPath);
    }
  } catch (err) {
    console.warn("Image optimization skipped:", err.message);
    await fs.promises.unlink(tmpPath).catch(() => {});
  }
}

//config ------------------------------------------------------>
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "..", "..", "nitj_files"));
  },
  filename: (req, file, cb) => {
    let newfilename = `${Date.now()}-${file.originalname}`;
    file.newfilename = newfilename;
    cb(null, newfilename);
  },
});

//multer ------------------------------------------------------>
const multerFunction = multer({
  storage: storage,
});

const uploadSingle = multerFunction.single("file");

//*Here file fieldname is "file" in the form
const singleFileMiddleware = (req, res, next) => {
  uploadSingle(req, res, async (err) => {
    if (err) return next(err);
    await optimizeUploadedImage(req.file);
    return next();
  });
};

//Exports ---------------------------------------------------->
module.exports = { singleFileMiddleware, optimizeUploadedImage };
