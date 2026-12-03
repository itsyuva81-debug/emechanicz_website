// UPLOAD PRODUCT
const uploadProductForm = document.getElementById('uploadProduct');
if (uploadProductForm) {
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

    function validateProductImages() {
        const files = imageInput ? Array.from(imageInput.files) : [];

        if (files.length === 0) {
            return 'Please select at least one product image.';
        }

        const invalidType = files.find((file) => !file.type.startsWith('image/'));
        if (invalidType) {
            return `${invalidType.name} is not an image file.`;
        }

        const oversizedFile = files.find((file) => file.size > maxImageSize);
        if (oversizedFile) {
            return `${oversizedFile.name} exceeds the 5MB image limit.`;
        }

        return '';
    }

    uploadProductForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const validationError = validateProductImages();
        if (validationError) {
            showUploadMessage(validationError, 'error');
            setTimeout(hideUploadMessage, 2200);
            return;
        }

        // SHOW UPOADING MSG
        showUploadMessage('Uploading Product Please Wait.', 'info');

        if (uploadBtn) {
            uploadBtn.disabled = true;
            uploadBtn.textContent = 'Uploading Product...';
        }

        const formData = new FormData(uploadProductForm);

        try {
            const response = await fetch('/api/upload-product', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (response.ok) {
                showUploadMessage(result.message, 'success');
                if (uploadBtn) {
                    uploadBtn.disabled = false;
                    uploadBtn.textContent = 'Upload Product';
                }
                uploadProductForm.reset();

                setTimeout(() => {
                    hideUploadMessage();
                }, 1800);

            } else {
                showUploadMessage(result.message || 'Internal Server Error !', 'error');

                if (uploadBtn) {
                    uploadBtn.disabled = false;
                    uploadBtn.textContent = 'Upload Product';
                }

                setTimeout(() => {
                    hideUploadMessage();
                }, 1800);
            }

        } catch (error) {
            showUploadMessage(error.message || 'Upload failed. Please try again.', 'error');
            if (uploadBtn) {
                uploadBtn.disabled = false;
                uploadBtn.textContent = 'Upload Product';
            }

            setTimeout(() => {
                hideUploadMessage();
            }, 1800);
        }
    });
}


// DELETE PRODUCT
const deleteProductOverlay = document.getElementById('deleteOverlay');
const deleteProductOverlayContent = document.getElementById('deleteOverlayContent');

async function handleDeleteProduct(id, urls) {
    if (!deleteOverlay) return;

    deleteProductOverlay.style.display = 'flex';

    try {
        const parsedUrls = JSON.parse(urls);

        const response = await fetch('/api/delete-product', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id, urls: parsedUrls })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Delete failed');
        }

        location.reload();

    } catch (error) {
        if (deleteProductOverlayContent) deleteProductOverlayContent.textContent = error.message;
        setTimeout(() => {
            location.reload();
        }, 1800);
    }
}


// SLIDER LOGIC
function moveSlider(button, direction) {
    const container = button.closest('.product-page-slider-container');
    const slider = container.querySelector('.product-page-slider');
    const slides = slider.querySelectorAll('.product-page-slide');
    const dots = container.querySelectorAll('.dot');

    let index = slider.dataset.index ? parseInt(slider.dataset.index) : 0;
    index += direction;

    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;

    slider.style.transform = `translateX(-${index * 100}%)`;
    slider.dataset.index = index;

    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
    });
}

// FILTER PRODUCTS
document.addEventListener("DOMContentLoaded", () => {
    const filter = document.getElementById("categoryFilter");
    const products = document.querySelectorAll(".admin-product-card");

    filter.addEventListener("change", () => {
        const value = filter.value;

        products.forEach((card) => {
            const category = card.getAttribute("data-category");

            if (value === "all" || category === value) {
                card.style.display = "flex"; // keep your card layout
            } else {
                card.style.display = "none";
            }
        });
    });
});
