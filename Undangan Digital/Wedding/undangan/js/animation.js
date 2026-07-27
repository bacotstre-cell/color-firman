/**
 * Animation Module
 * Mengelola AOS (Animate On Scroll), Canvas Confetti, dan Vanilla Tilt 3D
 */

// 1. Inisialisasi Animate On Scroll (AOS)
function initAOS() {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-in-out',
            once: true,            // Animasi hanya berjalan 1 kali saat di-scroll
            offset: 100,           // Jarak pemicu animasi dari bawah viewport (px)
            disable: 'mobile'     // Opsional: set 'false' jika ingin aktif di mobile
        });
    }
}

// 2. Inisialisasi Vanilla Tilt (Efek 3D Card Hover)
function initTilt() {
    if (typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll("[data-tilt]"), {
            max: 12,              // Kemiringan maksimum (derajat)
            speed: 400,           // Kecepatan transisi tilt
            glare: true,          // Efek pantulan cahaya
            "max-glare": 0.25,    // Intensitas pantulan cahaya
            scale: 1.02           // Skala pembesaran saat hover
        });
    }
}

// 3. Trigger Ledakan Confetti Selebrasi
function triggerConfetti() {
    if (typeof confetti === 'function') {
        // Ledakan Sisi Kiri & Kanan
        const count = 200;
        const defaults = {
            origin: { y: 0.7 }
        };

        function fire(particleRatio, opts) {
            confetti({
                ...defaults,
                ...opts,
                particleCount: Math.floor(count * particleRatio)
            });
        }

        fire(0.25, {
            spread: 26,
            startVelocity: 55,
        });
        fire(0.2, {
            spread: 60,
        });
        fire(0.35, {
            spread: 100,
            decay: 0.91,
            scalar: 0.8
        });
        fire(0.1, {
            spread: 120,
            startVelocity: 25,
            decay: 0.92,
            scalar: 1.2
        });
        fire(0.1, {
            spread: 120,
            startVelocity: 45,
        });
    }
}