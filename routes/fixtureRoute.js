const express = require('express');
const multer = require('multer');

const { mongoose } = require('../config/mongodb');
const { supabase } = require('../config/supabase');

const verifyToken = require('../middleware/verifyToken.middleware');

const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ storage });


// UPLOAD ROUTE
router.post('/fixtures/upload-fixture', verifyToken, upload.single('fixtureFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const file = req.file;
        const industryType = req.body.industryType;
        const fixtureTitle = req.body.fixtureTitle;
        const fixtureDescription = req.body.fixtureDescription;

        // VALIDATE PDF ONLY
        if (file.mimetype !== 'application/pdf') {
            return res.status(400).json({ message: 'Only PDF Files Allowed' });
        }
        const fileName = `${Date.now()}-${file.originalname}`;


        // UPLOAD TO SUPABASE BUCKET
        const { data, error } = await supabase
            .storage
            .from('emechanicz_fixtures')
            .upload(fileName, file.buffer, {
                contentType: file.mimetype,
                upsert: false
            });

        if (error) {
            return res.status(500).json({ message: error.message });
        }

        // // GER PUBLIC URL OF FILE
        const { data: publicUrlData } = supabase
            .storage
            .from('emechanicz_fixtures')
            .getPublicUrl(data.path);


        const fixtureData = {
            fixtureURL: publicUrlData.publicUrl,
            industryType: industryType,
            fixtureTitle: fixtureTitle,
            fixtureDescription: fixtureDescription
        }

        // insert data to mongodb collection 
        const collection = mongoose.connection.db.collection('Fixtures');
        const result = await collection.insertOne(fixtureData);

        return res.status(200).json({
            status: result.acknowledged,
            success: true,
            message: "Fixture Uploaded Sucessfully !"
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
});



// DELETE FIXTURE
router.delete('/fixtures/delete-fixture', verifyToken, async (req, res) => {
    try {
        const { id, url } = req.body;
        // console.log(id, url);

        const urlParts = url.split('/storage/v1/object/public/');
        const fullPath = urlParts[1];
        const firstSlashIndex = fullPath.indexOf('/');
        const bucketName = fullPath.substring(0, firstSlashIndex);
        let filePath = fullPath.substring(firstSlashIndex + 1);
        filePath = decodeURIComponent(filePath);

        const { error: storageError } = await supabase
            .storage
            .from(bucketName)
            .remove([filePath]);

        if (storageError) {
            console.error("Error : ", storageError);
            return res.status(400).json({ success: false, message: storageError.message });
        }

        const collection = mongoose.connection.collection('Fixtures');
        const result = await collection.deleteOne({
            _id: new mongoose.Types.ObjectId(id)
        });

        res.status(200).json({ success: true });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});




module.exports = router;