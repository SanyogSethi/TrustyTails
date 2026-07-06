const mongoose = require("mongoose");
const Review = require("./review");

let listingSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    image: {
        filename: {
            type: String
        },
        url: {
            type: String,
            default: "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80"
        }
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    location: {
        type: String,
        required: true
    },
    petType: {
        type: String,
        required: true
    },
    breed: {
        type: String
    },
    age: {
        type: String
    },
    reviews: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Review"
    }],
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
});

listingSchema.post('findOneAndDelete', async(data) => {
    let rids = data.reviews;
    await Review.deleteMany({_id: {$in: rids}});
});

let Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;