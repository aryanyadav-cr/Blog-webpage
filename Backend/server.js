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
const apiRoutes = require("./routes/api.js");
const passport = require("passport");
require("./config/passport");
// ---------- CORS ----------
// Origins allowed to call this API (React dev server + preview + production domain)
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  `http://localhost:${process.env.PORT || 5000}`,
  `http://127.0.0.1:${process.env.PORT || 5000}`,
  process.env.FRONTEND_URL, // e.g. https://your-frontend-domain.com
  process.env.CLIENT_URL,
  process.env.BACKEND_URL,
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // allow requests with no origin (Postman, curl, server-to-server)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    const err = new Error("Not allowed by CORS: " + origin);
    err.status = 403;
    return callback(err);
  },
  credentials: true, // required so the browser can send/receive the "token" cookie
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

// Note: Express 5 rejects bare "*" in app.options("*", ...); cors() middleware already handles preflight OPTIONS.
app.use(cors(corsOptions));
app.use(passport.initialize());
// ---------- Middleware ----------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// ---------- View Engine Setup ----------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ---------- Home Page ----------
app.get("/", optionalAuth, async (req, res) => {
  try {
    const posts = await Post.find({ status: "published" })
      .sort({ createdAt: -1 })
      .limit(20);
    res.render("blog", { user: req.user || null, posts });
  } catch (err) {
    console.error(err);
    res.render("blog", { user: req.user || null, posts: [] });
  }
});

// ---------- Dashboard ----------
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
    const publishedCount = await Post.countDocuments({
      author: req.user.id,
      status: "published",
    });
    const draftCount = await Post.countDocuments({
      author: req.user.id,
      status: "draft",
    });

    res.render("dashboard", {
      user,
      posts,
      publishedCount,
      draftCount,
      filter,
    });
  } catch (err) {
    console.error(err);
    res.render("dashboard", {
      user: null,
      posts: [],
      publishedCount: 0,
      draftCount: 0,
      filter: "all",
    });
  }
});

// ---------- User Profile Page ----------
app.get("/user/:id", async (req, res) => {
  try {
    const profile = await User.findById(req.params.id);

    if (!profile) {
      return res.status(404).send("User not found.");
    }

    const posts = await Post.find({
      author: profile._id,
      status: "published",
    }).sort({ createdAt: -1 });

    res.render("user-profile", { profile, posts });
  } catch (err) {
    console.error(err);
    res.render("user-profile", { profile: null, posts: [] });
  }
});

// ---------- JSON API Routes ----------
app.use("/api", apiRoutes);

// ---------- Legacy EJS Routes ----------
app.use(authRoutes);
app.use(postRoutes);
app.use(profileRoutes);

// ---------- API 404 Handler ----------
app.use("/api", (req, res) => {
  res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.originalUrl}` });
});

// ---------- Error Handler ----------
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  if (req.originalUrl.startsWith("/api")) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ error: "Image must be 5 MB or smaller." });
    }
    const status = err.status || (err.name === "CastError" ? 400 : 500);
    return res.status(status).json({ error: err.message || "Internal server error." });
  }
  return next(err);
});

// ---------- Database ----------
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error("Server startup stopped:", err.message);
        process.exit(1);
    }
}

startServer();