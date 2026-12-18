require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const cookieParser = require("cookie-parser");

const app = express();
const connectDB = require("./config/db.js");
const User = require("./models/User.js");
const Post = require("./models/Post.js");
const { isLoggedIn, optionalAuth } = require("./middleware/auth");
const authRoutes = require("./routes/auth.js");
const postRoutes = require("./routes/posts.js");
const profileRoutes = require("./routes/profie.js");

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// View Engine Setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Home Page
app.get("/", optionalAuth, async (req, res) => {
  try {
    const posts = await Post.find({ status: "published" }).sort({ createdAt: -1 }).limit(20);
    res.render("blog", { user: req.user || null, posts });
  } catch (err) {
    console.error(err);
    res.render("blog", { user: req.user || null, posts: [] });
  }
});

// Dashboard
app.get("/dashboard", isLoggedIn, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      res.clearCookie("token");
      return res.redirect("/login");
    }

    const filter = req.query.filter || "all";
    const query = { author: req.user.id };

    if (filter === "published") query.status = "published";
    if (filter === "drafts") query.status = "draft";

    const posts = await Post.find(query).sort({ createdAt: -1 });
    const publishedCount = await Post.countDocuments({ author: req.user.id, status: "published" });
    const draftCount = await Post.countDocuments({ author: req.user.id, status: "draft" });

    res.render("dashboard", {
      user,
      posts,
      publishedCount,
      draftCount,
      filter
    });
  } catch (err) {
    console.error(err);
    res.render("dashboard", {
      user: null,
      posts: [],
      publishedCount: 0,
      draftCount: 0,
      filter: "all"
    });
  }
});

// User Profile Page
app.get("/user/:id", async (req, res) => {
  try {
    const profile = await User.findById(req.params.id);

    if (!profile) {
      return res.status(404).send("User not found.");
    }

    const posts = await Post.find({ author: profile._id, status: "published" }).sort({ createdAt: -1 });

    res.render("user-profile", {
      profile,
      posts
    });
  } catch (err) {
    console.error(err);
    res.render("user-profile", {
      profile: null,
      posts: []
    });
  }
});

app.use(authRoutes);
app.use(postRoutes);
app.use(profileRoutes);

connectDB().catch((err) => {
  console.log("MongoDB connection warning:", err.message);
});

// Port
const PORT = process.env.PORT || 5000;

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});