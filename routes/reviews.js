const express = require("express");
const router = express.Router( {mergeParams: true} );
const ExpressError = require("../utils/ExpressError");
const wrapAsync = require("../utils/wrapAsync");
const Review = require("../models/review");
const {reviewSchema} = require("../schema");
const Listing = require("../models/listing");
const {isLoggedIn, isAuthor} = require("../middleware");

const reviewController = require("../controllers/review");


const validateReview = (req, res, next) => {
    let {error} = reviewSchema.validate(req.body, {abortEarly: false});
    if(error) {
        let errMsg = error.details.map((el) => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    }
    else next();
}

//Add review
router.post("/",
    isLoggedIn,
    validateReview,
    wrapAsync(reviewController.addReview)
);

//Delete review
router.delete("/:rid", 
    isLoggedIn,
    isAuthor,
    wrapAsync(reviewController.destroyReview)
);

module.exports = router;