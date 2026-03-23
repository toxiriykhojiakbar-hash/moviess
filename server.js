const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

const DATA_FILE = "videos.json";

// создаем файл если нет
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, "[]");
}

// multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// ЗАГРУЗКА
app.post("/upload", upload.fields([
  { name: "video", maxCount: 1 },
  { name: "subtitle", maxCount: 1 }
]), (req, res) => {
  try {
    const videoFile = req.files.video?.[0];
    const subtitleFile = req.files.subtitle?.[0];

    if (!videoFile) {
      return res.status(400).json({ error: "Видео не загружено" });
    }

    const newVideo = {
      id: Date.now(),
      src: `/uploads/${videoFile.filename}`,
      subtitle: subtitleFile ? `/uploads/${subtitleFile.filename}` : null,
      quality: req.body.quality || "720"
    };

    const videos = JSON.parse(fs.readFileSync(DATA_FILE));
    videos.push(newVideo);
    fs.writeFileSync(DATA_FILE, JSON.stringify(videos, null, 2));

    res.json(newVideo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Ошибка сервера" });
  }
});

// ПОЛУЧИТЬ ВСЕ
app.get("/videos", (req, res) => {
  const videos = JSON.parse(fs.readFileSync(DATA_FILE));
  res.json(videos);
});

app.listen(3000, () => {
  console.log("✅ Server: http://localhost:3000");
});