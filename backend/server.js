require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const postRoutes = require("./routes/posts");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

app.use((err, req, res, next) => {
  console.log("server error", err.message);
  res.status(400).json({ message: err.message || "Something went wrong" });
});

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log("Backend running on http://localhost:" + PORT);
    });
  })
  .catch((err) => {
    console.log("Database connection failed:", err.message);
    process.exit(1);
  });
