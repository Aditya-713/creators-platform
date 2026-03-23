import multer from "multer";

/* -----------------------
   Use memory storage
----------------------- */
const storage = multer.memoryStorage();

/* -----------------------
   File filter (only images)
----------------------- */
const fileFilter = (req, file, cb) => {

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed"), false);
    }
};

/* -----------------------
   Multer configuration
----------------------- */
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB
    },
    fileFilter: fileFilter
});

export default upload;