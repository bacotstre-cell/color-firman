/**
 * Main Controller Module
 * Mengintegrasikan URL Params, Splash Screen, Scroll behavior, & Utility
 */

// 1. Ambil Nama Tamu dari Parameter URL (?to=Nama%20Tamu)
function initGuestName() {
    const urlParams = new URLSearchParams(window.location.search);
    const guestNameParam = urlParams.get('to');
    const guestNameElement = document.getElementById('guest-name');

    if (guestNameElement) {
        if (guestNameParam) {
            guestNameElement.textContent = decodeURIComponent(guestNameParam);
        } else {
            guestNameElement.textContent = 'Tamu Undangan';
        }
    }
}

// 2. Handler Buka Undangan
function initOpenInvitation() {
    const btnOpen = document.getElementById('btn-open');
    const splash = document.getElementById('splash');
    const mainContent = document.getElementById('main-content');
    const audio = document.getElementById('bg-music');
    const musicBtn = document.getElementById('btn-music');

    if (!btnOpen) return;

    btnOpen.addEventListener('click', () => {
        // Play Audio
        if (audio) {
            audio.play().then(() => {
                if (musicBtn) musicBtn.classList.add('playing');
            }).catch(err => console.log('Autoplay blocked:', err));
        }

        // Tampilkan Konten Utama & Fade Out Splash
        if (mainContent) mainContent.classList.remove('hidden');
        if (splash) splash.classList.add('fade-out');

        document.body.style.overflow = 'auto';

        // Pemicu Efek Confetti Selebrasi
        triggerConfetti();

        // Refresh AOS agar kalkulasi posisi elemen diperbarui setelah splash hilang
        setTimeout(() => {
            if (splash) splash.style.display = 'none';
            if (typeof AOS !== 'undefined') AOS.refresh();
        }, 800);
    });
}

// 3. Scroll to Top & Floating Navigation Effects
function initScrollEffects() {
    const btnScrollTop = document.getElementById('btn-scroll-top');

    window.addEventListener('scroll', () => {
        // Tampilkan/sembunyikan tombol scroll to top berdasarkan posisi scroll
        if (window.scrollY > 400) {
            if (btnScrollTop) btnScrollTop.style.display = 'flex';
        } else {
            if (btnScrollTop) btnScrollTop.style.display = 'none';
        }
    });

    if (btnScrollTop) {
        btnScrollTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// 4. Utility: Salin Teks ke Clipboard (Rekening / QRIS)
function copyText(elementId) {
    const textElement = document.getElementById(elementId);
    if (!textElement) return;

    const textToCopy = textElement.textContent || textElement.innerText;

    navigator.clipboard.writeText(textToCopy).then(() => {
        alert('Nomor rekening/teks berhasil disalin: ' + textToCopy);
    }).catch(err => {
        console.error('Gagal menyalin:', err);
    });
}

// 5. Inisialisasi Semua Modul Saat DOM Siap
document.addEventListener('DOMContentLoaded', () => {
    document.body.style.overflow = 'hidden';

    initGuestName();
    initOpenInvitation();
    initMusic();
    initScrollEffects();
    initCountdown('2026-10-20T08:00:00');

    // Inisialisasi Modul Animasi & Galeri Baru
    initGallery();
    initAOS();
    initTilt();
});