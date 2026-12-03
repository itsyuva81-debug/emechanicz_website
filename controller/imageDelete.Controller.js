const cloudinary = require('../config/cloudinary');

const getPublicIdFromUrl = (url) => {
    try {
        const parts = url.split('/upload/')[1];
        const withoutVersion = parts.split('/').slice(1).join('/');
        const publicIdWithExt = withoutVersion;
        const publicId = publicIdWithExt.substring(0, publicIdWithExt.lastIndexOf('.'));
        return publicId;
    } catch (error) {
        console.error('Invalid Cloudinary URL:', error);
        return null;
    }
};


// Delete Single Image
const deleteSingle = async (imageUrl) => {
    const publicId = getPublicIdFromUrl(imageUrl);
    if (!publicId) throw new Error('Invalid public_id');
    return cloudinary.uploader.destroy(publicId);
};


// Delete Bulk Images
const deleteImages = async (imageUrls) => {
    try {
        if (!imageUrls) throw new Error('No image URL(s) provided');

        const urls = Array.isArray(imageUrls) ? imageUrls : [imageUrls];

        const results = await Promise.allSettled(
            urls.map(async (url) => {
                return await deleteSingle(url);
            })
        );
        return { status: true, message: 'All Images Deleted' };
    } catch (error) {
        return { status: false, message: error.message };
    }
};

module.exports = deleteImages;