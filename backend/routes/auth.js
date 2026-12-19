const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const { rateLimit } = require("../middleware/rateLimit");

const router = express.Router();

function makeToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
  };
}

function usernameFromName(name) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 12);

  return base || "user";
}

router.post("/signup", rateLimit, async (req, res) => {
  try {
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password should be at least 6 characters" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "This email is already registered" });
    }

    let username = usernameFromName(name);
    let taken = await User.findOne({ username });
    while (taken) {
      username = usernameFromName(name) + Math.floor(100 + Math.random() * 900);
      taken = await User.findOne({ username });
    }

    const hashed = await bcrypt.hash(password, 10);
    let user = null;

    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        user = await User.create({
          name,
          username,
          email,
          password: hashed,
        });
        break;
      } catch (err) {
        if (err.code === 11000 && err.keyPattern && err.keyPattern.email) {
          return res.status(400).json({ message: "This email is already registered" });
        }
        if (err.code === 11000 && err.keyPattern && err.keyPattern.username) {
          username = usernameFromName(name) + Math.floor(100 + Math.random() * 900);
          continue;
        }
        throw err;
      }
    }

    if (!user) {
      return res.status(500).json({ message: "Could not create account" });
    }

    res.status(201).json({
      token: makeToken(user._id),
      user: publicUser(user),
    });
  } catch (err) {
    console.log("signup error", err.message);
    res.status(500).json({ message: "Could not create account" });
  }
});

router.post("/login", rateLimit, async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    res.json({
      token: makeToken(user._id),
      user: publicUser(user),
    });
  } catch (err) {
    console.log("login error", err.message);
    res.status(500).json({ message: "Could not login" });
  }
});

router.get("/me", protect, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

module.exports = router;
