// Product showcase cards (views/products.ejs): arrow scrolling and detail dialogs
(() => {
    const track = document.getElementById('ats-track');
    if (!track) return;

    // ARROWS: scroll by one card; disable at the ends
    const navButtons = document.querySelectorAll('[data-ats-scroll]');
    const step = () => {
        const card = track.querySelector('.ats-card');
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        return card ? card.getBoundingClientRect().width + gap : track.clientWidth;
    };
    const nav = document.querySelector('.ats-nav');
    const updateNav = () => {
        const max = track.scrollWidth - track.clientWidth - 2;
        // Hide the arrows entirely when every card already fits on screen
        if (nav) nav.hidden = max <= 0;
        navButtons.forEach((btn) => {
            const dir = Number(btn.dataset.atsScroll);
            btn.disabled = dir < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max;
        });
    };
    navButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            track.scrollBy({ left: Number(btn.dataset.atsScroll) * step(), behavior: 'smooth' });
        });
    });
    track.addEventListener('scroll', updateNav, { passive: true });
    window.addEventListener('resize', updateNav);
    updateNav();

    // DETAIL DIALOGS
    document.querySelectorAll('[data-ats-open]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const dialog = document.getElementById(trigger.dataset.atsOpen);
            if (!dialog) return;
            dialog.showModal();
            document.body.style.overflow = 'hidden';
        });
    });

    document.querySelectorAll('.ats-detail').forEach((dialog) => {
        dialog.addEventListener('close', () => {
            document.body.style.overflow = '';
        });
        // Close on the X button or a click on the backdrop
        dialog.addEventListener('click', (event) => {
            if (event.target.closest('[data-ats-close]') || event.target === dialog) {
                dialog.close();
            }
        });
    });
})();
