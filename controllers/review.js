const Review = require("../models/review");
const Listing = require("../models/listing");

module.exports.addReview = async (req, res) => {
    let review = req.body.review;
    //Mabe kal nu ptaka pe jye
    review.author = req.user;
    let rv = new Review(review);
    let listing = await Listing.findById(req.params.id);
    let rev = await rv.save();
    listing.reviews.push(rv);
    await listing.save();
    req.flash("success", "Review added successfully!");

    res.redirect("/listings/" + req.params.id);
};

module.exports.destroyReview = async(req, res) => {
    let rid = req.params.rid;
    let result = await Review.findByIdAndDelete(rid);
    await Listing.findByIdAndUpdate(req.params.id, {$pull: {reviews: rid}});
    console.log(result);
    req.flash("dell", "Review deleted successfully!");
    res.redirect("/listings/" + req.params.id);
};