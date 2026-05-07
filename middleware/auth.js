// Checks if a user is logged in
const isAuthenticated = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    res.redirect('/login');
};

// Checks if a logged in user is an admin
const isAdmin = (req, res, next) => {
    if (req.isAuthenticated() && req.user.role === 'admin') {
        return next();
    }
    res.status(403).send('Access denied: You are not an admin');
};

// ADD THIS LINE AT THE BOTTOM:
module.exports = { isAuthenticated, isAdmin };