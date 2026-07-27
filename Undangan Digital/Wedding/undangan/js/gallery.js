/**
 * Gallery Lightbox Module
 * Menginisialisasi LightGallery.js untuk penampil foto interaktif
 */

function initGallery() {
    const galleryGrid = document.querySelector('.gallery-grid');

    if (!galleryGrid) return;

    if (typeof lightGallery !== 'undefined') {
        lightGallery(galleryGrid, {
            selector: '.gallery-item',
            plugins: [lgZoom, lgThumbnail],
            speed: 500,
            download: false,
            mobileSettings: {
                controls: true,
                showCloseIcon: true,
                download: false
            }
        });
    } else {
        console.warn('LightGallery library belum terikat dengan benar.');
    }
}