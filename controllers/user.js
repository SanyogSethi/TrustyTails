const User = require("../models/user");

module.exports.renderSignup = (req, res) => {
    res.render("./users/signup.ejs");
};

module.exports.signupUser = async(req, res) => {
    let {username, email, password} = req.body;
    let newUser = new User({username, email});

    let regUser = await User.register(newUser, password);
    await req.login(regUser, (err) => {
        if(err) {
            return next(err);
        }
        req.flash("success", `${req.user.username}, welcome to TrustyTails!`);
        res.redirect("/listings");
    })
};

module.exports.renderLogin  = (req, res) => {
    res.render("./users/login.ejs");
};

module.exports.loginUser = async (req, res) => {
    let path = req.signedCookies.parentUrl;
    if(path) {
        res.clearCookie("parentUrl");
        return res.redirect(path);
    }
    res.redirect("/listings");
};

module.exports.logoutUser = (req, res) => {
    req.logout((err) => {
        if(err) {
            return next(err);
        }
        req.flash("success", "You have been logged out!");
        res.redirect("/listings");
    })
};