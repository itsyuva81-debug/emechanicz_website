const cloudinary = require('../config/cloudinary');

const uploadImages = async (input) => {
    try {
        if (!input) {
            throw new Error('No image(s) provided');
        }

        const images = Array.isArray(input) ? input : [input];

        const uploadPromises = images.map((image) =>
            cloudinary.uploader.upload(image, {
                folder: 'EmechaniczImages',
            })
        );

        const results = await Promise.all(uploadPromises);
        const urls = results.map((res) => res.secure_url);

        return Array.isArray(input) ? urls : urls[0];

    } catch (error) {
        console.error('Cloudinary Upload Error:', error);
        throw error;
    }
};

module.exports = uploadImages;