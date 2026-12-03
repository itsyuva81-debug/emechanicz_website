const loginForm = document.getElementById('loginForm');
const alertContainer = document.getElementById('alertContainer');
const alertContent = document.getElementById('alertContent');


const sanitize = (str) => {
    if (typeof str !== 'string') return '';
    return str
        .trim()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
};


loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(loginForm);
    const formFields = Object.fromEntries(formData.entries());

    // Sanitize Inputs
    const cleanUid = sanitize(formFields.uid);
    const cleanPassword = formFields.password.trim();

    try {
        // Check Input lenghts
        if (cleanUid.length === 0 || cleanPassword.length === 0) {
            throw new Error("fields cannot be empty");
        }

        if (cleanUid.length > 12) {
            throw new Error("invalid credentials");
        }

        if (cleanPassword.length > 15) {
            throw new Error("invalid credentials");
        }

        // Request to Server
        const response = await fetch('/admin/validate-credentials', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                uid: formFields.uid,
                password: formFields.password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || `Status: ${response.status}`);
        }

        alertContainer.style.display = 'flex';
        alertContainer.style.backgroundColor = '#cdf8cd';
        alertContainer.style.border = '1px solid #439243';
        alertContainer.style.color = '#004000';

        alertContent.style.display = 'flex';
        alertContent.textContent = `${result.message}`;

        loginForm.reset();

        setTimeout(() => {
            window.location.href = '/admin/dashboard/gallery';
        }, 1500);

    } catch (error) {

        alertContainer.style.display = 'flex';
        alertContainer.style.backgroundColor = '#fbbcbc';
        alertContainer.style.border = '1px solid #fc4848';
        alertContainer.style.color = '#fc4848';

        alertContent.style.display = 'flex';
        alertContent.textContent = `${error.message}`;

        loginForm.reset();
    }
});

// Password Toggle Functionality
const passwordInput = document.getElementById('passwordInput');
const passwordToggleBtn = document.getElementById('passwordToggle');

passwordToggleBtn.addEventListener('click', (e) => {
    e.preventDefault();

    const isPasswordVisible = passwordInput.type === 'text';

    if (isPasswordVisible) {
        passwordInput.type = 'password';
        passwordToggleBtn.classList.remove('active');
    } else {
        passwordInput.type = 'text';
        passwordToggleBtn.classList.add('active');
    }
});