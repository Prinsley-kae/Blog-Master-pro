const express = require("express");
const router = express.Router();
const multer = require("multer");


const Blog = require("../models/Blog");

// Middleware
const { isAuthenticated, isAdmin } = require("../middleware/auth");

/* ======================================================
   MULTER CONFIG (IMAGE UPLOAD)
====================================================== */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null,"public/uploads");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

/* ======================================================
   GET /dashboard
   View all blogs (admin + users)
====================================================== */
router.get("/dashboard", isAuthenticated, async (req, res) => {
  try {
    const blogs = await Blog.find().populate("author");

    res.render("dashboard", {
      user: req.user,
      blogs,
      success_msg: req.flash("success_msg"),
      error_msg: req.flash("error_msg")
    });

  } catch (err) {
    console.log(err);
    req.flash("error_msg", "Failed to load dashboard");
    res.redirect("/login");
  }
});

/* ======================================================
   GET /blogs/new
   Show create blog form (ONLY USERS)
====================================================== */
router.get("/blogs/add", isAuthenticated, (req, res) => {
  try {
    if (req.user.role !== "user") {
      req.flash("error_msg", "Only users can create blogs");
      return res.redirect("/dashboard");
    }

    res.render("blog-form", {
      user: req.user,
      error_msg: req.flash("error_msg"),
      success_msg: req.flash("success_msg")
    });

  } catch (err) {
    console.log(err);
    res.redirect("/dashboard");
  }
});

/* ======================================================
   POST /blogs/add
   Create new blog (ONLY USERS)
====================================================== */
router.post(
  "/blogs/add",
  isAuthenticated,
  upload.single("image"),
  async (req, res) => {
    try {
      if (req.user.role !== "user") {
        req.flash("error_msg", "Only users can create blogs");
        return res.redirect("/dashboard");
      }

      const { title, description } = req.body;

      if (!title || !description) {
        req.flash("error_msg", "Title and description are required");
        return res.redirect("/blogs/add");
      }

      const blog = new Blog({
        title,
        description,
        approveStatus: "pending",
        author: req.user._id,

        // Image support (optional)
        image: req.file ? "/uploads/" + req.file.filename : null
      });

      await blog.save();

      req.flash("success_msg", "Blog created successfully!");
      res.redirect("/dashboard");

    } catch (err) {
      console.log(err);
      req.flash("error_msg", "Error creating blog");
      res.redirect("/blogs/add");
    }
  }
);

/* ======================================================
   POST /blogs/edit/:id
   Update blog status (ADMIN ONLY)
====================================================== */
router.post("/blogs/edit/:id", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const { approveStatus } = req.body;

    await Blog.findByIdAndUpdate(req.params.id, {
      approveStatus: approveStatus || "approved"
    });

    req.flash("success_msg", "Blog status updated successfully");
    res.redirect("/dashboard");

  } catch (err) {
    console.log(err);
    req.flash("error_msg", "Failed to update blog");
    res.redirect("/dashboard");
  }
});

/* ======================================================
   POST /blogs/delete/:id
   Delete blog (ADMIN ONLY)
====================================================== */
router.post("/blogs/delete/:id", isAuthenticated, isAdmin, async (req, res) => {
  try {
    await Blog.findByIdAndDelete(req.params.id);

    req.flash("success_msg", "Blog deleted successfully");
    res.redirect("/dashboard");

  } catch (err) {
    console.log(err);
    req.flash("error_msg", "Error deleting blog");
    res.redirect("/dashboard");
  }
});

module.exports = router;