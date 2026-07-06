require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');

const Listing = require('./models/Listing');
const Review = require('./models/Review');

const app = express();
const PORT = process.env.PORT || 3000;

const DB_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.MONGO_DB_NAME || 'trustytails_petcare_2026';
mongoose.connect(DB_URI, { dbName: DB_NAME })
  .then(() => console.log('MongoDB connected to', mongoose.connection.name, 'via', DB_URI))
  .catch(err => console.error('MongoDB error:', err));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'trusty-tail-secret',
  resave: false,
  saveUninitialized: true
}));

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

app.get('/', async (req, res) => {
  const listings = await Listing.find({}).sort({ createdAt: -1 }).limit(6);
  res.render('home', { listings });
});

app.get('/listings', async (req, res) => {
  const listings = await Listing.find({}).sort({ createdAt: -1 });
  res.render('listings/index', { listings });
});

app.get('/listings/new', (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  res.render('listings/new');
});

app.post('/listings', async (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  const listing = new Listing({ ...req.body, owner: req.session.user });
  await listing.save();
  res.redirect('/listings');
});

app.get('/listings/:id', async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate('reviews');
  if (!listing) return res.status(404).send('Listing not found');
  res.render('listings/show', { listing, canReview: !!req.session.user });
});

app.post('/listings/:id/reviews', async (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).send('Listing not found');
  const review = new Review({ ...req.body, listing: listing._id, author: req.session.user });
  await review.save();
  listing.reviews.push(review._id);
  await listing.save();
  res.redirect(`/listings/${listing._id}`);
});

app.get('/signup', (req, res) => res.render('auth/signup'));
app.post('/signup', (req, res) => {
  req.session.user = req.body.username;
  res.redirect('/listings');
});

app.get('/login', (req, res) => res.render('auth/login'));
app.post('/login', (req, res) => {
  req.session.user = req.body.username;
  res.redirect('/listings');
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

app.listen(PORT, () => console.log(`TrustyTails running on http://localhost:${PORT}`));
