function auth(req, res, next) {

    // Check whether the user is logged in
    if (!req.session || !req.session.user) {
        return res.status(401).json({
            error: 'Please log in'
        });
    }

    // Allow the request to continue
    next();
}

module.exports = auth;