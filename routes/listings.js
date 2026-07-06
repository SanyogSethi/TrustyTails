require("dotenv").config();

const express = require("express");
const router = express.Router();
const {listingSchema} = require("../schema");
const ExpressError = require("../utils/ExpressError");
const wrapAsync = require("../utils/wrapAsync");
const Listing = require("../models/listing");
const {isLoggedIn} = require("../middleware");
const {isOwner} = require("../middleware");
const multer  = require('multer');
const {storage} = require("../cloudConfig");
const upload = multer({ storage});


const listingController = require("../controllers/listing");

const validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body, {abortEarly: false});

    if(error) {
        req.flash("error", "Failed to add listing");
        console.log(error);
        let erMsg = error.details.map((el) => el.message).join(", ");
        throw new ExpressError(400, erMsg);
    }
    next();
}

router.get("/", wrapAsync(listingController.index));

//New listing
router.route("/new")
    .get(
        isLoggedIn, 
        listingController.renderNewForm
    )
    .post(
        isLoggedIn,
        upload.single("image"),
        validateListing, 
        wrapAsync(listingController.createListing)
    )
    // .post(upload.single("image"), (req, res) => {
    //     res.send(req.file);
    // })

//show route
router.get("/:id", wrapAsync(listingController.showListing));

//Edit route
router.route("/:id/edit")
    .get(
        isLoggedIn, 
        isOwner ,
        wrapAsync(listingController.showEditForm)
    )
    .put(
        isLoggedIn,
        isOwner,
        upload.single("image"),
        validateListing,
        wrapAsync(listingController.editListing)
    )

//Delete property listing
router.delete("/:id/delete",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.deleteListing)
);

module.exports = router;
// router.get("/:id/edit", (req, res) => {
//     let id = req.params.id;
//     console.log(id);
//     Listing.findById(id).then((data) => {
//         res.render("edit.ejs", {property: data});
//     })
//     .catch(err => {
//         req.flash("error", "The listing is not present.");
//         return res.redirect("/listings");
//     });//Fix later
    
// })

