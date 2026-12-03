const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');


const verifyToken = require('../middleware/verifyToken.middleware')
const getAllGalleryImages = require('../controller/GalleryImages.Controller');
const { findAll } = require('../config/mongodb');

// Rate Limiter Configuration
const RateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        message: "internal server error"
    },
    standardHeaders: true,
    legacyHeaders: false,
});


// Admin Login Page
router.get('/', (req, res) => {
    res.render('adminPages/adminLoginPage');
});


// LOGIN ROUTE
router.post('/validate-credentials', RateLimiter, async (req, res) => {
    const { uid, password } = req.body;
    // console.log(uid, password);
    try {
        if (uid !== process.env.UID) {
            return res.status(401).json({ success: false, message: "invalid credentials" });
        }
        const isMatch = await bcrypt.compare(password, process.env.PASSWORD);

        if (isMatch) {
            const token = jwt.sign({ uid: process.env.UID }, process.env.JWT_SECRET, { expiresIn: '2h' });
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: 2 * 60 * 60 * 1000 //2HRS
            });
            return res.json({ success: true, message: "Logged in" });
        } else {
            res.status(401).json({ success: false, message: "invalid credentials" });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
});


// ADMIN DASHBOARD [ GALLERY ]
router.get('/dashboard/gallery', verifyToken, async (req, res) => {
    const data = await getAllGalleryImages();
    res.render('adminPages/adminDashboardGallery', {
        images: data,
        isAdminGallery: true
    });
});


// ADMIN DASHBOARD [ PRODUCTS ]
router.get('/dashboard/products', verifyToken, async (req, res) => {
    const data = await findAll('Products');
    res.render('adminPages/adminDashboardProducts', { products: data });
});


// ADMIN DASHBOARD [ GALLERY ]
router.get('/dashboard/fixtures', verifyToken, async (req, res) => {
    const data = await findAll('Fixtures');
    res.render('adminPages/adminDashboardFixtures', { fixtures: data });
});


module.exports = router;