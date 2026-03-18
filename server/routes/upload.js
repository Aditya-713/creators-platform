import express from "express";
import upload from "../middleware/upload.js";
import cloudinary from "../config/cloudinary.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

/* -----------------------
   Helper: Upload buffer to Cloudinary
----------------------- */
const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "creator-platform" },
            (error, result) => {
                if (error) reject(error);
                else resolve(result);
            }
        );

        stream.end(buffer);
    });
};

/* -----------------------
   POST /api/upload
----------------------- */
router.post(
    "/",
    protect,
    upload.single("image"),
    async (req, res) => {
        try {
            // 1️⃣ Check file
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "No file uploaded"
                });
            }

            // 2️⃣ Upload to Cloudinary
            const result = await uploadToCloudinary(req.file.buffer);

            // 3️⃣ Return response
            res.status(200).json({
                success: true,
                url: result.secure_url,
                publicId: result.public_id
            });

        } catch (error) {
            console.error("Upload error:", error);

            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
);

router.use((error, req, res, next) => {

    // File too large
    if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
            success: false,
            message: "File is too large. Maximum size is 5MB."
        });
    }

    // Invalid file type or other multer errors
    return res.status(400).json({
        success: false,
        message: error.message || "File upload error"
    });

});

export default router;