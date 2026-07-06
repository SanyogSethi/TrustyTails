require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const Listing = require("./models/listing");
const methodOverride = require("method-override");
const ejsmate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync");
const ExpressError = require("./utils/ExpressError");
const {listingSchema} = require("./schema");
const Review = require("./models/review");
const {reviewSchema} = require("./schema");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user");
const listingRouter = require("./routes/listings");
const reviewRouter = require("./routes/reviews");
const userRouter = require("./routes/user");



const MONGO_URL = "mongodb://127.0.0.1:27017/trustytails_petcare_2026";
main().catch(err => console.log(err));
async function main() {
    const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
    const dbName = process.env.MONGO_DB_NAME || "trustytails_petcare_2026";
    console.log('Connecting to MongoDB at', uri, 'dbName=', dbName);
    await mongoose.connect(uri, { dbName });
    console.log('Connected DB name:', mongoose.connection.name);
    const fs = require('fs');
    try {
        fs.appendFileSync('db-connect-debug.log', `Connected to URI: ${uri}\nDB name: ${mongoose.connection.name}\nTime: ${new Date().toISOString()}\n\n`);
    } catch (e) {
        console.error('Failed to write debug file', e.message);
    }
}

const sessOpt = {
    secret: process.env.SESSION_SECRET || "ShutUp",
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 1000 * 60 * 10,
        maxAge: 1000 * 60 * 10,
        httpOnly: true
    }
};


const app = express();
const port = process.env.PORT || 8080;
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static(path.join(__dirname, "static")));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine("ejs", ejsmate);


app.use(cookieParser("ShutUp"));
app.use(flash());
app.use(session(sessOpt));

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.get("/demoUser", async(req, res) => {
    let newUser = new User({
        email: "ssethi60@thapar.edu",
        username: "SanyogSethi"
    })
    let response = await User.register(newUser, "Mlhtra143");
    res.send(response);
})
app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.dell = req.flash("dell");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
})

// app.get("/setSigned", (req, res) => {
//     res.cookie("game", "Valo", {signed: true});
//     res.send("Signed set");
// })

// app.get("/verify", (req, res) => {
//     console.log(req.cookies);
//     console.log(req.signedCookies);
//     res.send("Verified");
// })

app.get("/", (req, res)=> {
    res.redirect("/listings");
});

// app.get("/cookie", (req, res) => {
//     res.cookie("Yassu", true);
//     res.cookie("Name", "Khalnayak");
//     res.send("Bye");
// })

// app.get("/greet", (req, res) => {
//     let {Name:name = "anony"} = req.cookies;
//     console.log(name);
//     res.send("Hello "+ name);
// })

// app.get("/home", (req, res) => {
//     console.dir(req.cookies);
//     res.send("Home route");
    
// })

//Express routes
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

// app.get("/testListing", wrapAsync(async (req, res) => {
//     let sampleData = {
//         title: "White house",
//         description: "Mandeep house",
//         price: 7000,
//         location: "Patiala",
//         country: "India"
//     }
//     await Listing
//         .insertMany([sampleData, sampleData])
//         .then(result => {
//             console.log(result);
//             console.log(result[0].image);
//             res.redirect(result[0].image);
//         })
//         .catch(err => {
//             console.log(err);
//         })
// }))

app.use((req, res, next) => {
    console.log(req.originalUrl);
    next(new ExpressError(404, "Page not found"));
})

app.use((err, req, res, next) => {
    let {statusCode = 500, message = "Sarkaari error"} = err;
    req.flash("error", message);
    console.log(err);
    res.redirect("/listings");
});


app.listen(port, () => {
    console.log("Listening at", port);
});