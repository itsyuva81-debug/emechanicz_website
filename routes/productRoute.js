const express = require('express');
const multer = require('multer');
const fs = require('fs');

const router = express.Router();

const uploadImages = require('../controller/imageUpload.Controller');
const deleteImages = require('../controller/imageDelete.Controller');
const verifyToken = require('../middleware/verifyToken.middleware');

const { mongoose } = require('../config/mongodb');


// Multer Configuration
const storage = multer.diskStorage({
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    },
});

const upload = multer({ storage });


// Upload Image Route
router.post('/upload-product', verifyToken, upload.array('images', 2), async (req, res) => {

    try {

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No Images Received',
            });
        }

        const { category, productName, productDescription } = req.body;

        // console.log(category, productName, productDescription);
        const imagePaths = req.files.map(file => file.path);

        // UPLOAD IMAGES TO CLOUDINARY 
        const imageUrls = await uploadImages(imagePaths);

        const data = {
            category: category,
            productName: productName,
            productDescription: productDescription,
            productImagesUrl: imageUrls,
        }

        const collection = mongoose.connection.db.collection('Products');
        const result = await collection.insertOne(data);


        // CLEAR LOCAL STORAGE
        imagePaths.forEach(path => {
            fs.unlink(path, (err) => {
                if (err) console.log('File delete error:', err);
            });
        });

        return res.status(200).json({
            status: result.acknowledged,
            success: true,
            message: "Product Added Sucessfully !"
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: 'Product Upload Failed !',
        });
    }
});






// Delete Product Route
router.delete('/delete-product', verifyToken, async (req, res) => {
    try {
        const { id, urls } = req.body;

        if (!id) {
            return res.status(400).json({ success: false, message: 'Product ID is required' });
        }

        const collection = mongoose.connection.db.collection('Products');

        // Delete images from Cloudinary if they exist
        if (urls && urls.length > 0) {
            await deleteImages(urls);
        }

        const result = await collection.deleteOne({ _id: new mongoose.Types.ObjectId(id) });

        if (result.deletedCount === 1) {
            return res.status(200).json({ success: true, message: 'Product deleted successfully' });
        } else {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
    } catch (error) {
        console.error('Delete product error:', error);
        return res.status(500).json({ success: false, message: 'Failed to delete product' });
    }
});


module.exports = router;