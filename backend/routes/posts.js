const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const Post = require("../models/Post");
const { protect } = require("../middleware/auth");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, Date.now() + "-" + Math.round(Math.random() * 1e6) + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const allowedExt = [".jpg", ".jpeg", ".png", ".gif", ".webp"];
    const allowedMime = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExt.includes(ext) || !allowedMime.includes(file.mimetype)) {
      return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
  },
});

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isValidId(id) {
  return /^[a-fA-F0-9]{24}$/.test(id);
}

function formatPost(post, currentUserId) {
  const likes = post.likes || [];
  const comments = post.comments || [];

  return {
    id: post._id,
    username: post.username,
    text: post.text,
    image: post.image,
    createdAt: post.createdAt,
    likeCount: likes.length,
    commentCount: comments.length,
    likedByMe: currentUserId
      ? likes.some((item) => String(item.user) === String(currentUserId))
      : false,
    likedUsernames: likes.map((item) => item.username),
    comments: comments.map((item) => ({
      id: item._id,
      username: item.username,
      text: item.text,
      createdAt: item.createdAt,
    })),
  };
}

router.get("/", async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 6, 20);
    const skip = (page - 1) * limit;
    const search = (req.query.search || "").trim();
    const sortBy = req.query.sort || "latest";

    const filter = {};
    if (search) {
      const safeSearch = escapeRegex(search);
      filter.$or = [
        { text: { $regex: safeSearch, $options: "i" } },
        { username: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const sortStage =
      sortBy === "likes"
        ? { likeCount: -1, createdAt: -1 }
        : sortBy === "comments"
          ? { commentCount: -1, createdAt: -1 }
          : { createdAt: -1 };

    const total = await Post.countDocuments(filter);
    const posts = await Post.aggregate([
      { $match: filter },
      {
        $addFields: {
          likeCount: { $size: { $ifNull: ["$likes", []] } },
          commentCount: { $size: { $ifNull: ["$comments", []] } },
        },
      },
      { $sort: sortStage },
      { $skip: skip },
      { $limit: limit },
    ]);

    let currentUserId = null;
    const header = req.headers.authorization || "";
    if (header.startsWith("Bearer ")) {
      try {
        const jwt = require("jsonwebtoken");
        const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);
        currentUserId = decoded.id;
      } catch (err) {
        currentUserId = null;
      }
    }

    res.json({
      posts: posts.map((post) => formatPost(post, currentUserId)),
      page,
      total,
      hasMore: skip + posts.length < total,
    });
  } catch (err) {
    console.log("feed error", err.message);
    res.status(500).json({ message: "Could not load posts" });
  }
});

router.get("/activity", protect, async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const myPostsToday = await Post.countDocuments({
      user: req.user._id,
      createdAt: { $gte: startOfDay },
    });

    const allPosts = await Post.find({}, "likes comments");
    let likesToday = 0;
    let commentsToday = 0;

    allPosts.forEach((post) => {
      post.likes.forEach((like) => {
        if (
          String(like.user) === String(req.user._id) &&
          new Date(like.createdAt || 0) >= startOfDay
        ) {
          likesToday += 1;
        }
      });
      post.comments.forEach((comment) => {
        if (
          String(comment.user) === String(req.user._id) &&
          new Date(comment.createdAt) >= startOfDay
        ) {
          commentsToday += 1;
        }
      });
    });

    res.json({
      postedToday: myPostsToday > 0,
      likesToday,
      commentsToday,
    });
  } catch (err) {
    console.log("activity error", err.message);
    res.status(500).json({ message: "Could not load activity" });
  }
});

router.post("/", protect, upload.single("image"), async (req, res) => {
  try {
    const text = (req.body.text || "").trim();
    const image = req.file ? "/uploads/" + req.file.filename : "";

    if (!text && !image) {
      return res.status(400).json({ message: "Write something or add an image" });
    }

    const post = await Post.create({
      user: req.user._id,
      username: req.user.username,
      text,
      image,
    });

    res.status(201).json({ post: formatPost(post, req.user._id) });
  } catch (err) {
    console.log("create post error", err.message);
    res.status(500).json({ message: err.message || "Could not create post" });
  }
});

router.post("/:id/like", protect, async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: "Post not found" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const alreadyLiked = post.likes.find(
      (item) => String(item.user) === String(req.user._id)
    );

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (item) => String(item.user) !== String(req.user._id)
      );
    } else {
      post.likes.push({
        user: req.user._id,
        username: req.user.username,
      });
    }

    await post.save();
    res.json({ post: formatPost(post, req.user._id) });
  } catch (err) {
    console.log("like error", err.message);
    res.status(500).json({ message: "Could not update like" });
  }
});

router.post("/:id/comment", protect, async (req, res) => {
  try {
    const text = (req.body.text || "").trim();
    if (!text) {
      return res.status(400).json({ message: "Comment cannot be empty" });
    }

    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: "Post not found" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    post.comments.push({
      user: req.user._id,
      username: req.user.username,
      text,
    });

    await post.save();
    res.json({ post: formatPost(post, req.user._id) });
  } catch (err) {
    console.log("comment error", err.message);
    res.status(500).json({ message: "Could not add comment" });
  }
});

module.exports = router;
