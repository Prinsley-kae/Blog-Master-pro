const express = require("express");
const router = express.Router();
const passport = require('passport')
const User = require("../models/User");

// =========================
// GET / - Show Register Page
// =========================
router.get("/", (req, res) => {
  res.render("register", {
    // Passing these allows the Pug template to display flash messages
    error_msg: req.flash("error_msg"),
    success_msg: req.flash("success_msg")
  });
});

// =========================
// POST /register - Handle Registration
// =========================
router.post("/register", async (req, res) => {
  try {
    const { firstName, lastName, email, password, confirmPassword, role } = req.body;

    // 1. Validation Logic
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      req.flash("error_msg", "All fields are required");
      return res.redirect("/");
    }

    if (password.length < 6) {
      req.flash("error_msg", "Password must be at least 6 characters");
      return res.redirect("/");
    }

    if (password !== confirmPassword) {
      req.flash("error_msg", "Passwords do not match");
      return res.redirect("/");
    }

    // 2. Prepare the User Object
    // We do NOT put the password here because the plugin handles hashing separately
    const newUser = new User({
      firstName,
      lastName,
      email,
      role: role || "user"
    });

    // 3. Save to Database using Passport-Local-Mongoose's .register()
    // This is the CRITICAL change to ensure data is posted to the DB
    await User.register(newUser, password);

    console.log(`Success: Account created for ${email}`);
    req.flash("success_msg", "Registration successful. Please login.");
    res.redirect("/login");

  } catch (err) {
    console.error("Registration Error:", err);

    // Handle common plugin errors (like duplicate emails)
    if (err.name === 'UserExistsError') {
      req.flash("error_msg", "A user with that email is already registered");
    } else {
      req.flash("error_msg", "An error occurred: " + err.message);
    }
    
    res.redirect("/");
  }
});

// =========================
// GET /login - Show Login Page
// =========================
router.get("/login", (req, res) => {
  res.render("login", {
    error_msg: req.flash("error_msg"),
    success_msg: req.flash("success_msg"),
    // Passport often stores login errors in 'error'
    login_error: req.flash("error") 
  });
});

// =========================
// POST /login - Handle Login Logic
// =========================
router.post("/login", passport.authenticate("local", {
  successRedirect: "/dashboard", // Where to go on success
  failureRedirect: "/login",    // Where to go on failure
  failureFlash: true,           // Allow Passport to use flash messages
  successFlash: "Welcome back!" // Optional success message
}));

// =========================
// GET /logout - Handle Logout
// =========================
router.get("/logout", (req, res) => {
  req.logout((err) => {
    if (err) { return next(err); }
    req.flash("success_msg", "You are logged out");
    res.redirect("/login");
  });
});

module.exports = router;