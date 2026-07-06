const express = require("express");
const router = express.Router();
const User = require("../models/user");
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");

const userController = require("../controllers/user");

//Signup routes
router.route("/signup")
    .get(userController.renderSignup)
    .post(wrapAsync(userController.signupUser));

//login routes
router.route("/login")
    .get(userController.renderLogin)
    .post(
        passport.authenticate("local", {failureRedirect: '/login', failureFlash: true}), 
        wrapAsync(userController.loginUser)
    );

//logout route
router.get("/logout", userController.logoutUser);

module.exports = router;