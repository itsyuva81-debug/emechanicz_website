const uploadFixtureForm = document.getElementById('uploadFixture');

if (uploadFixtureForm) {
    const uploadMessageContainer = document.getElementById('upload-message-container');
    const uploadMessage = document.getElementById('upload-message');
    const uploadBtn = document.getElementById('uploadBtn');
    const fixtureFileInput = document.getElementById('fixtureFile');
    const maxPdfSize = 5 * 1024 * 1024;

    function showFixtureMessage(message, type) {
        if (!uploadMessageContainer || !uploadMessage) return;

        uploadMessageContainer.style.display = 'flex';
        uploadMessageContainer.style.backgroundColor = type === 'success' ? '#99fa9a' : type === 'info' ? '#b4defd' : '#fdb4b4';
        uploadMessageContainer.style.color = type === 'success' ? '#024705' : type === 'info' ? '#038df6' : '#f60303';
        uploadMessage.textContent = message;
    }

    function hideFixtureMessage() {
        if (uploadMessageContainer) uploadMessageContainer.style.display = 'none';
    }

    function validateFixturePdf() {
        const file = fixtureFileInput && fixtureFileInput.files ? fixtureFileInput.files[0] : null;

        if (!file) {
            return 'Please select a PDF fixture file.';
        }

        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        if (!isPdf) {
            return `${file.name} is not a PDF file.`;
        }

        if (file.size > maxPdfSize) {
            return `${file.name} exceeds the 5MB PDF limit.`;
        }

        return '';
    }

    uploadFixtureForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const validationError = validateFixturePdf();
        if (validationError) {
            showFixtureMessage(validationError, 'error');
            setTimeout(hideFixtureMessage, 2200);
            return;
        }

        // LOADING
        showFixtureMessage('Uploading Fixture Please Wait', 'info');

        uploadBtn.disabled = true;
        uploadBtn.textContent = 'Uploading...';

        const formData = new FormData(uploadFixtureForm);

        try {
            const response = await fetch('/api/fixtures/upload-fixture', {
                method: 'POST',
                body: formData
            });

            let result = {};
            try {
                result = await response.json();
            } catch {
                result.message = 'Invalid server response';
            }

            if (!response.ok) {
                throw new Error(result.message || 'Upload failed');
            }

            // SUCCESS
            showFixtureMessage(result.message || 'Fixture Uploaded Successfully!', 'success');

            uploadFixtureForm.reset();

        } catch (error) {
            console.error(error);

            // FAILURE
            showFixtureMessage(error.message || 'Fixture Upload Failed', 'error');
        } finally {
            uploadBtn.disabled = false;
            uploadBtn.textContent = 'Upload Fixture';

            setTimeout(() => {
                hideFixtureMessage();
            }, 4000);
        }
    });
}



// DELETE FIXTURE
const fixturedeleteOverlay = document.getElementById('deleteOverlay');
const fixturedeleteOverlayContent = document.getElementById('deleteOverlayContent');


async function handleDeleteFixture(id, url) {
    fixturedeleteOverlay.style.display = 'flex';
    // console.log(id, url);
    try {
        const response = await fetch('/api/fixtures/delete-fixture', {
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
        fixturedeleteOverlayContent.textContent = error.message;
        setTimeout(() => {
            location.reload();
        }, 1800);
    }

}
