const Listing = require("./models/listing");
const Review = require("./models/review");

module.exports.isLoggedIn = (req, res, next) => {
    if(!req.isAuthenticated()) {
        res.cookie("parentUrl", req.originalUrl, {signed: true});
        req.flash("error", "You must be logged in");
        return res.redirect("/login");
    }
    next();
}

module.exports.isOwner = async (req, res, next) => {
    let {id} = req.params;
    let ownerId = await Listing.findById(id);
    ownerId = ownerId.owner;
    let userId = req.user._id;
    if(userId && !ownerId.equals(userId)) {
        return res.redirect(`/listings/${id}`);
    }
    next();
}

module.exports.isAuthor = async(req, res, next) => {
    let userId = req.user._id;
    let {id, rid} = req.params;
    let review = await Review.findById(rid);
    if(!review.author.equals(userId)) {
        req.flash("error", "You didnt create that review!");
        return res.redirect(`/listings/${id}`);
    }
    next();
}