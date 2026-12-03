// HERO SECTION
(function () {
    const canvas = document.getElementById('hero-canvas');
    const ctx = canvas.getContext('2d');
    const container = document.getElementById('hero-container');

    const text1 = document.getElementById('text-1'); // slide 1 left
    const text2 = document.getElementById('text-2'); // slide 1 right
    const text3 = document.getElementById('text-3'); // slide 2 top-right
    const text4 = document.getElementById('text-4'); // slide 2 bottom-left
    const text5 = document.getElementById('text-5'); // slide 3 center

    const blurOverlay = document.getElementById('blur-overlay');
    const FRAME_COUNT = 118;
    const FRAME_PATH = i => `/ProductImages/ezgif-frame-${String(i).padStart(3, '0')}.jpg`;

    const images = new Array(FRAME_COUNT);
    let loadedCount = 0;
    let allLoaded = false;
    let rafPending = false;
    let currentFrameIndex = -1;

    function resizeCanvas() {
        const rect = canvas.parentElement?.getBoundingClientRect();
        if (rect) {
            canvas.width = rect.width;
            canvas.height = rect.height;
        } else {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        }
    }

    function renderImage(img) {
        if (!img || !img.complete || img.naturalWidth === 0) return;

        const cw = canvas.width, ch = canvas.height;
        const iw = img.naturalWidth, ih = img.naturalHeight;

        if (cw === 0 || ch === 0) return;

        // Clear canvas
        ctx.clearRect(0, 0, cw, ch);

        // Fill canvas with gradient matching the left-to-right image background transition
        const bgGrad = ctx.createLinearGradient(0, 0, cw, 0);
        bgGrad.addColorStop(0, '#fafafa');
        bgGrad.addColorStop(1, '#fcfcfc');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, cw, ch);

        const scale = Math.min(cw / iw, ch / ih) * 0.85;
        const nw = iw * scale, nh = ih * scale;
        const dx = (cw - nw) / 2;
        const dy = (ch - nh) / 2;

        // Draw the main image
        ctx.drawImage(img, 0, 0, iw, ih, dx, dy, nw, nh);

        // Feather the image edges to blend perfectly and seamlessly into the canvas background
        const featherWidth = 30; // 30px smooth blend area

        // Left Edge Feather (fades from solid #fafafa to transparent image)
        const gradLeft = ctx.createLinearGradient(dx - 1, 0, dx + featherWidth, 0);
        gradLeft.addColorStop(0, 'rgba(250, 250, 250, 1)');
        gradLeft.addColorStop(1, 'rgba(250, 250, 250, 0)');
        ctx.fillStyle = gradLeft;
        ctx.fillRect(dx - 2, dy - 2, featherWidth + 4, nh + 4);

        // Right Edge Feather (fades from transparent image to solid #fcfcfc)
        const gradRight = ctx.createLinearGradient(dx + nw - featherWidth, 0, dx + nw + 1, 0);
        gradRight.addColorStop(0, 'rgba(252, 252, 252, 0)');
        gradRight.addColorStop(1, 'rgba(252, 252, 252, 1)');
        ctx.fillStyle = gradRight;
        ctx.fillRect(dx + nw - featherWidth - 2, dy - 2, featherWidth + 4, nh + 4);

        // Top Edge Feather (fades from solid #fafafa to transparent image)
        const gradTop = ctx.createLinearGradient(0, dy - 1, 0, dy + featherWidth);
        gradTop.addColorStop(0, 'rgba(250, 250, 250, 1)');
        gradTop.addColorStop(1, 'rgba(250, 250, 250, 0)');
        ctx.fillStyle = gradTop;
        ctx.fillRect(dx - 2, dy - 2, nw + 4, featherWidth + 4);

        // Bottom Edge Feather (fades from transparent image to solid #fafafa)
        const gradBottom = ctx.createLinearGradient(0, dy + nh - featherWidth, 0, dy + nh + 1);
        gradBottom.addColorStop(0, 'rgba(250, 250, 250, 0)');
        gradBottom.addColorStop(1, 'rgba(250, 250, 250, 1)');
        ctx.fillStyle = gradBottom;
        ctx.fillRect(dx - 2, dy + nh - featherWidth - 2, nw + 4, featherWidth + 4);
    }

    function setVisible(el, visible) {
        if (!el) return;
        if (visible) el.classList.add('is-visible');
        else el.classList.remove('is-visible');
    }

    function setBlurEffect(active) {
        if (!blurOverlay) return;
        if (active) {
            blurOverlay.style.opacity = '1';
        } else {
            blurOverlay.style.opacity = '0';
        }
    }

    function render() {
        rafPending = false;

        const scrollTop = window.scrollY;
        const containerTop = container.offsetTop;
        const containerH = container.offsetHeight;
        const windowH = window.innerHeight;

        let p = 0;
        const maxScroll = containerH - windowH;
        if (maxScroll > 0) {
            p = Math.max(0, Math.min(1, (scrollTop - containerTop) / maxScroll));
        }

        if (allLoaded && FRAME_COUNT > 0) {
            const idx = Math.min(Math.floor(p * (FRAME_COUNT - 1)), FRAME_COUNT - 1);
            if (idx !== currentFrameIndex) {
                currentFrameIndex = idx;
                const img = images[currentFrameIndex];
                if (img && img.complete) {
                    renderImage(img);
                }
            }
        }

        const slide1Active = p >= 0.00 && p <= 0.30;
        const slide2Active = p >= 0.35 && p <= 0.65;
        const slide3Active = p >= 0.70;

        setVisible(text1, slide1Active);
        setVisible(text2, slide1Active);
        setVisible(text3, slide2Active);
        setVisible(text4, slide2Active);
        setVisible(text5, slide3Active);

        setBlurEffect(slide3Active);
    }

    function scheduleRender() {
        if (!rafPending) {
            rafPending = true;
            requestAnimationFrame(render);
        }
    }

    function loadImages() {
        for (let i = 1; i <= FRAME_COUNT; i++) {
            const img = new Image();
            const idx = i - 1;
            images[idx] = img;

            img.onload = () => {
                loadedCount++;
                if (idx === 0) {
                    resizeCanvas();
                    renderImage(img);
                    scheduleRender();
                }
                if (loadedCount === FRAME_COUNT) {
                    allLoaded = true;
                    scheduleRender();
                }
            };

            img.onerror = () => {
                console.warn(`Failed to load frame ${i}: ${FRAME_PATH(i)}`);
                loadedCount++;
                if (loadedCount === FRAME_COUNT && !allLoaded) {
                    allLoaded = true;
                    scheduleRender();
                }
            };

            img.src = FRAME_PATH(i);
        }
    }

    window.addEventListener('scroll', scheduleRender, { passive: true });
    window.addEventListener('resize', () => {
        resizeCanvas();
        if (allLoaded && currentFrameIndex >= 0 && images[currentFrameIndex]?.complete) {
            renderImage(images[currentFrameIndex]);
        }
        scheduleRender();
    });

    resizeCanvas();
    loadImages();

    setTimeout(() => {
        resizeCanvas();
        scheduleRender();
    }, 100);

    window.addEventListener('orientationchange', () => {
        setTimeout(() => {
            resizeCanvas();
            scheduleRender();
        }, 30);
    });

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            resizeCanvas();
            scheduleRender();
        });
    }

    scheduleRender();
})();