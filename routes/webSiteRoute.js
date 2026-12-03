const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();

const getAllGalleryImages = require('../controller/GalleryImages.Controller');
const { findAll } = require('../config/mongodb');

// Home
router.get('/', (req, res) => {
    res.render('index');
});

// About
router.get('/about', (req, res) => {
    res.render('about');
});

// Contact
router.get('/contact', (req, res) => {
    res.render('contact');
});

function getServicesData() {
    const servicesPath = path.join(__dirname, '../public/services.json');
    const servicesJson = fs.readFileSync(servicesPath, 'utf8');
    return JSON.parse(servicesJson);
}

// Catalog products kept in code (not the database), shown as detailed cards
function getCatalogData() {
    const catalogPath = path.join(__dirname, '../data/productCatalog.json');
    return JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
}


// Products
router.get('/products/:id', async (req, res) => {
    try {
        const category = req.params.id;

        const filteredProducts = await findAll('Products', { category: category });
        const catalogProducts = getCatalogData().filter((item) => item.category === category);

        // Categories shown as swipeable showcase cards (catalog + admin-added products together)
        const SHOWCASE_CATEGORIES = ['automatic-test-fixtures'];
        if (SHOWCASE_CATEGORIES.includes(category)) {
            const showcaseProducts = [
                ...catalogProducts,
                ...filteredProducts.map((p) => ({
                    productName: p.productName,
                    productDescription: p.productDescription,
                    productImagesUrl: p.productImagesUrl || [],
                    features: [],
                    industries: [],
                })),
            ];
            return res.render('products', { products: [], showcaseProducts, category });
        }

        res.render('products', {
            products: filteredProducts,
            showcaseProducts: catalogProducts,
            category,
        });

    } catch (error) {
        console.error("Error fetching from MongoDB:", error);
        res.status(500).send("Error loading products data");
    }
});

// Services
router.get('/services', async (req, res) => {
    try {
        res.render('services', {
            services: getServicesData(),
            category: 'all-services'
        });
    } catch (error) {
        console.error("Error loading services data:", error);
        res.status(500).send("Error loading services data");
    }
});

router.get('/services/:id', async (req, res) => {
    try {
        const category = req.params.id;
        const services = getServicesData().filter((service) => service.category === category);

        res.render('services', {
            services,
            category
        });

    } catch (error) {
        console.error("Error loading services data:", error);
        res.status(500).send("Error loading services data");
    }
});



// Studio
router.get('/studio', (req, res) => {
    res.render('studio');
});


// Studio Gallery
router.get('/studio/gallery', async (req, res) => {
    const data = await getAllGalleryImages();
    res.render('studioGallery', {
        images: data,
        isAdminGallery: true
    });
});


// Studio Fixtures
router.get('/studio/fixtures', async (req, res) => {
    const data = await findAll('Fixtures');
    res.render('studioFixtures', { fixtures: data });
});

module.exports = router;
