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
router.post('/upload-images', verifyToken, upload.array('images', 3), async (req, res) => {

    try {

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No Images Received',
            });
        }

        const { imageTitle, imageDescription } = req.body;
        const imagePaths = req.files.map(file => file.path);

        // UPLOAD IMAGES TO CLOUDINARY 
        const imageUrls = await uploadImages(imagePaths);

        const data = {
            imageUrl: imageUrls[0],
            imageTitle: imageTitle,
            imageDescription: imageDescription
        }

        const collection = mongoose.connection.db.collection('GalleryImages');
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
            message: "Image Uploaded Sucessfully !"
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: 'Image Upload Failed !',
        });
    }
});



// Delete Images
router.delete('/delete-image', verifyToken, async (req, res) => {
    try {
        const { id, url } = req.body;
        const cloudinaryResponse = await deleteImages(url);

        // console.log(cloudinaryResponse);

        if (cloudinaryResponse.status) {
            const collection = mongoose.connection.collection('GalleryImages');
            const result = await collection.deleteOne({
                _id: new mongoose.Types.ObjectId(id)
            });

            if (result.acknowledged) {
                res.status(200).json({
                    success: true,
                    message: 'Image deleted successfully'
                });
            }
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});



module.exports = router;