// HIDE DELETE BTN FROM IMAGE CARD
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname === '/studio/gallery') {
        const deleteButtons = document.querySelectorAll('.admin-action-btn');
        deleteButtons.forEach(btn => {
            btn.style.display = 'none';
        });
    }
});



// ADD IMAGE MODAL BTN
const addImageBtn = document.getElementById('addImageBtn');
if (addImageBtn) {
    addImageBtn.addEventListener('click', () => {
        const modal = document.getElementById('dashboard-modal-ovelay');
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    });
}

const closeModalBtn = document.getElementById('closeModalBtn');
if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
        const modal = document.getElementById('dashboard-modal-ovelay');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
    });
}



// UPLOAD IMAGE
const uploadForm = document.getElementById('uploadImage');
if (uploadForm) {
    const uploadMessageContainer = document.getElementById('upload-message-container');
    const uploadMessage = document.getElementById('upload-message');
    const uploadBtn = document.getElementById('uploadBtn');
    const imageInput = document.getElementById('imageInput');
    const maxImageSize = 5 * 1024 * 1024;

    function showUploadMessage(message, type) {
        if (!uploadMessageContainer || !uploadMessage) return;

        uploadMessageContainer.style.display = 'flex';
        uploadMessageContainer.style.backgroundColor = type === 'success' ? '#99fa9a' : type === 'info' ? '#b4defd' : '#fdb4b4';
        uploadMessageContainer.style.color = type === 'success' ? '#024705' : type === 'info' ? '#038df6' : '#f60303';
        uploadMessage.textContent = message;
    }

    function hideUploadMessage() {
        if (uploadMessageContainer) uploadMessageContainer.style.display = 'none';
    }

    function validateGalleryImage() {
        const file = imageInput && imageInput.files ? imageInput.files[0] : null;

        if (!file) {
            return 'Please select an image to upload.';
        }

        if (!file.type.startsWith('image/')) {
            return `${file.name} is not an image file.`;
        }

        if (file.size > maxImageSize) {
            return `${file.name} exceeds the 5MB image limit.`;
        }

        return '';
    }

    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const validationError = validateGalleryImage();
        if (validationError) {
            showUploadMessage(validationError, 'error');
            setTimeout(hideUploadMessage, 2200);
            return;
        }

        // SHOW UPOADING MSG
        showUploadMessage('Uploading Image Please Wait.', 'info');

        if (uploadBtn) {
            uploadBtn.disabled = true;
            uploadBtn.textContent = 'Uploading Image...';
        }

        const formData = new FormData(uploadForm);

        try {
            const response = await fetch('/api/upload-images', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (response.ok) {
                showUploadMessage(result.message, 'success');
                if (uploadBtn) {
                    uploadBtn.disabled = false;
                    uploadBtn.textContent = 'Upload Image';
                }
                uploadForm.reset();

                setTimeout(() => {
                    hideUploadMessage();
                }, 1800);

            } else {
                showUploadMessage(result.message || 'Internal Server Error !', 'error');

                if (uploadBtn) {
                    uploadBtn.disabled = false;
                    uploadBtn.textContent = 'Upload Image';
                }

                setTimeout(() => {
                    hideUploadMessage();
                }, 1800);
            }

        } catch (error) {
            showUploadMessage(error.message || 'Upload failed. Please try again.', 'error');
            if (uploadBtn) {
                uploadBtn.disabled = false;
                uploadBtn.textContent = 'Upload Image';
            }

            setTimeout(() => {
                hideUploadMessage();
            }, 1800);
        }
    });
}







// GALLERY JS
document.addEventListener('DOMContentLoaded', () => {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const captionText = document.getElementById('caption');
    const closeBtn = document.querySelector('.close-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    if (lightbox && lightboxImg && closeBtn) {
        // Open Lightbox
        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                const img = item.querySelector('img');
                if (img) {
                    const title = img.getAttribute('alt');
                    lightbox.style.display = 'flex';
                    lightboxImg.src = img.src;
                    if (captionText) captionText.innerHTML = title;
                }
            });
        });

        // Close Lightbox clicking the X
        closeBtn.addEventListener('click', () => {
            lightbox.style.display = 'none';
        });

        // Close Lightbox clicking outside the image
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                lightbox.style.display = 'none';
            }
        });
    }
});





// DELETE IMAGE
const deleteOverlay = document.getElementById('deleteOverlay');
const deleteOverlayContent = document.getElementById('deleteOverlayContent');

async function handleAdminAction(event, id, url) {
    event.stopPropagation();
    deleteOverlay.style.display = 'flex';
    // console.log(id, url);

    try {
        const response = await fetch('/api/delete-image', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id, url })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Delete failed');
        }

        location.reload();

    } catch (error) {
        deleteOverlayContent.textContent = error.message;

        setTimeout(() => {
            location.reload();
        }, 1800);
    }
}

