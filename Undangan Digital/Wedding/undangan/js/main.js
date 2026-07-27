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
        // Play Audio jika tersedia
        if (audio) {
            audio.play().then(() => {
                if (musicBtn) musicBtn.classList.add('playing');
            }).catch(err => {
                console.log('Autoplay ditolak browser:', err);
            });
        }

        // Tampilkan Konten Utama & Animasi Fade Out Splash
        if (mainContent) mainContent.classList.remove('hidden');
        if (splash) splash.classList.add('fade-out');

        // Kembalikan Scroll pada Body
        document.body.style.overflow = 'auto';

        // Hapus elemen splash dari DOM setelah transisi selesai
        setTimeout(() => {
            if (splash) splash.style.display = 'none';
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
    // Lock scroll awal saat splash screen aktif
    document.body.style.overflow = 'hidden';

    initGuestName();
    initOpenInvitation();
    initMusic();
    initScrollEffects();

    // Jalankan Countdown menuju tanggal target (Format: YYYY-MM-DDTHH:mm:ss)
    initCountdown('2026-10-20T08:00:00');
});