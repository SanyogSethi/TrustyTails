const Listing = require("../models/listing");
module.exports.index = async (req, res) => {
    let properties = await Listing.find().populate("reviews");
    res.render("index.ejs", {properties});
};

module.exports.renderNewForm = (req, res) => {
    res.render("newprop.ejs");
};

module.exports.showListing = async (req, res) => {
    let id = req.params.id;
    const property = await Listing.findById(id)
    .populate({path: "reviews", populate: {path: "author"}})
    .populate("owner");
    if(!property) {
        req.flash("error", "The listing is not present.");
        return res.redirect("/listings");
    }
    console.log(property.reviews.length);
    
    res.render("show.ejs", {property});
}

module.exports.createListing = async (req, res, next) => {
    let data = req.body;
    let url = req.file?.path || "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80";
    let filename = req.file?.filename || "pet-default";
    data = {...data, image: {url, filename}, owner: req.user && req.user._id};
    await Listing.create(data);
    req.flash("success", "Listing added successfully!");
    res.redirect("/listings");
};

module.exports.showEditForm = async (req, res) => {
    let id = req.params.id;
    console.log(id);
    let property = await Listing.findById(id);
    let ogImage = property.image.url;
    ogImage = ogImage.replace("/upload", "/upload/c_fill,g_auto,h_169,w_300");
    //Maan zora
    if(!property) {
        req.flash("error", "The listing is not present.");
        return res.redirect("/listings");
    }
    res.render("edit.ejs", {property, ogImage});

};

module.exports.editListing = async(req, res) => {
    let id = req.params.id;
    let data = req.body;
    if(typeof req.file !== "undefined") {
        data = {...data, image: {url: req.file.path, filename: req.file.filename}};
    }

    await Listing.findByIdAndUpdate(id, data, {runValidators: true, new: true});
    req.flash("success", "Listing edited!");
    res.redirect("/listings");
};

module.exports.deleteListing = async(req, res) => {
    let id = req.params.id;
    let propName = (await Listing.findById(id)).title;
    await Listing.findByIdAndDelete(id);
    req.flash("success", `${propName} deleted!`);
    res.redirect("/listings");
};