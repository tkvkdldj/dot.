//이미지 서버 업로드
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();

// uploads 디렉터리 설정
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const filename = `cover_${Date.now()}${ext}`;
        cb(null, filename);
    },
});

const upload = multer({ storage });


router.post("/image", upload.single("image"), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
    }

    const { oldFile } = req.body;
    if (oldFile) {
        const oldPath = path.join("uploads", oldFile);
        fs.unlink(oldPath, (err) => {
            if (err) console.warn("기존 파일 삭제 실패:", err);
        });
    }

    return res.json({
        filename: req.file.filename,
        url: ``,
    });
});

module.exports = router;