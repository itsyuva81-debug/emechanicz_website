const { findAll } = require('../config/mongodb');

const getAllGalleryImages = () => findAll('GalleryImages');

module.exports = getAllGalleryImages;
