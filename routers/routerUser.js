

const express = require("express");

const validateToken = require("../config/jwtvalidation");

const {
    doUserSignup,
    doUserLogin
} = require("../controllers/controllerUser");

let router = express.Router();

// Public routes
router.post("/signup", doUserSignup);
router.post("/login", doUserLogin);

// Protected route
router.get("/profile", validateToken, (req, resp) => {

    resp.json({
        status: true,
        msg: "Token Verified Successfully!",
        user: req.user
    });

});

module.exports = router;
