// NAVBAR 
(function () {
    'use strict';

    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const overlay = document.getElementById('navOverlay');
    const dropdowns = document.querySelectorAll('.has-dropdown');

    function handleScroll() {
        navbar.classList.toggle('scrolled', window.scrollY > 24);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    dropdowns.forEach(function (dropdown) {
        let closeTimer;

        function openDropdown() {
            clearTimeout(closeTimer);
            dropdowns.forEach(function (d) {
                if (d !== dropdown) closeOne(d);
            });
            dropdown.classList.add('active');
            dropdown.querySelector('.nav-btn') && dropdown.querySelector('.nav-btn').setAttribute('aria-expanded', 'true');
            overlay.classList.add('active');
        }

        function scheduleClose() {
            closeTimer = setTimeout(function () {
                closeOne(dropdown);
                if (![...dropdowns].some(function (d) { return d.classList.contains('active'); })) {
                    overlay.classList.remove('active');
                }
            }, 130);
        }

        dropdown.addEventListener('mouseenter', openDropdown);
        dropdown.addEventListener('mouseleave', scheduleClose);
        const menu = dropdown.querySelector('.mega-menu');
        if (menu) {
            menu.addEventListener('mouseenter', function () { clearTimeout(closeTimer); });
            menu.addEventListener('mouseleave', scheduleClose);
        }
    });

    function closeOne(dropdown) {
        dropdown.classList.remove('active');
        const btn = dropdown.querySelector('.nav-btn');
        if (btn) btn.setAttribute('aria-expanded', 'false');
    }

    function closeAllDropdowns() {
        dropdowns.forEach(closeOne);
        overlay.classList.remove('active');
    }

    overlay.addEventListener('click', closeAllDropdowns);

    hamburger.addEventListener('click', function () {
        const isOpen = hamburger.classList.toggle('open');
        mobileMenu.classList.toggle('open', isOpen);
        mobileMenu.setAttribute('aria-hidden', String(!isOpen));
        hamburger.setAttribute('aria-expanded', String(isOpen));
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    const mobileToggles = [
        { toggleId: 'mobProducts', subId: 'mobProductsSub' },
        { toggleId: 'mobServices', subId: 'mobServicesSub' }
    ];

    function closeAllMobileSubs() {
        mobileToggles.forEach(function (item) {
            const t = document.getElementById(item.toggleId);
            const s = document.getElementById(item.subId);
            if (t && s) {
                t.classList.remove('open');
                t.setAttribute('aria-expanded', 'false');
                s.classList.remove('open');
                s.setAttribute('aria-hidden', 'true');
            }
        });
    }

    mobileToggles.forEach(function (item) {
        const toggle = document.getElementById(item.toggleId);
        const sub = document.getElementById(item.subId);
        if (!toggle || !sub) return;

        toggle.addEventListener('click', function () {
            const willOpen = !toggle.classList.contains('open');
            closeAllMobileSubs();
            if (willOpen) {
                toggle.classList.add('open');
                toggle.setAttribute('aria-expanded', 'true');
                sub.classList.add('open');
                sub.setAttribute('aria-hidden', 'false');
            }
        });
    });

    document.querySelectorAll('.mobile-link').forEach(function (link) {
        link.addEventListener('click', closeMobileMenu);
    });

    function closeMobileMenu() {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            closeAllDropdowns();
            closeMobileMenu();
        }
    });
    const currentPath = window.location.pathname;
    document.querySelectorAll('.nav-link[href], .mobile-link[href]').forEach(function (link) {
        const href = link.getAttribute('href');
        if (href === currentPath || (href !== '/' && currentPath.startsWith(href))) {
            link.style.color = 'var(--accent)';
            link.style.fontWeight = '500';
        }
    });

})();




// PRODUCT IMAGE SLIDER
function moveSlider(btn, direction) {
    const container = btn.closest('.product-page-slider-container');
    const slider = container.querySelector('.product-page-slider');
    const dots = container.querySelectorAll('.dot');
    const slides = container.querySelectorAll('.product-page-slide');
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

document.querySelectorAll('.product-page-slider-container').forEach((container) => {
    const slider = container.querySelector('.product-page-slider');
    const slides = container.querySelectorAll('.product-page-slide');
    const dots = container.querySelectorAll('.dot');

    let startX = 0;
    let endX = 0;

    slider.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
    }, { passive: true });

    slider.addEventListener('touchend', (e) => {
        endX = e.changedTouches[0].clientX;

        let diff = startX - endX;

        let index = slider.dataset.index ? parseInt(slider.dataset.index) : 0;

        if (diff > 50) {
            index++;
        } else if (diff < -50) {
            index--;
        } else {
            return;
        }

        if (index < 0) index = slides.length - 1;
        if (index >= slides.length) index = 0;

        slider.style.transform = `translateX(-${index * 100}%)`;
        slider.dataset.index = index;

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
    });
});



// CUSTOMER CROUSEL
const track = document.getElementById('carouselTrack');

if (track) {
    function moveSlide() {
        const cardWidth = track.firstElementChild.offsetWidth;
        const gap = 26;
        const scrollAmount = cardWidth + gap;
        track.style.transition = "transform 0.8s cubic-bezier(0.45, 0, 0.55, 1)";
        track.style.transform = `translateX(-${scrollAmount}px)`;
        setTimeout(() => {
            track.style.transition = "none";
            track.appendChild(track.firstElementChild);
            track.style.transform = `translateX(0)`;
            void track.offsetWidth;
        }, 800);
    }

    let carouselTimer = setInterval(moveSlide, 3000);

    track.addEventListener('mouseenter', () => clearInterval(carouselTimer));
    track.addEventListener('mouseleave', () => {
        clearInterval(carouselTimer);
        carouselTimer = setInterval(moveSlide, 3000);
    });
}






// SEND EMAIL 
const sendEmail = document.getElementById('inquiryForm');
const contactLoadingOverlay = document.getElementById('contactLoadingOverlay');

if (sendEmail) {
    sendEmail.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitButton = sendEmail.querySelector('button[type="submit"]');
        const formData = new FormData(sendEmail);
        const data = Object.fromEntries(formData.entries());
        let alertMessage = '';

        if (submitButton) {
            submitButton.disabled = true;
        }

        if (contactLoadingOverlay) {
            contactLoadingOverlay.classList.add('active');
            contactLoadingOverlay.setAttribute('aria-hidden', 'false');
        }

        try {
            const response = await fetch('/api/send-email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || `Status: ${response.status}`);
            }
            alertMessage = result.message;
            sendEmail.reset();
            console.log(result);
        } catch (error) {
            console.error("Error:", error);
            alertMessage = error.message || error;
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }

            if (contactLoadingOverlay) {
                contactLoadingOverlay.classList.remove('active');
                contactLoadingOverlay.setAttribute('aria-hidden', 'true');
            }

            if (alertMessage) {
                alert(alertMessage);
            }
        }
    });
}
