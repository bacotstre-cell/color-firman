/**
 * Background Music Module
 * Mengelola state pemutaran audio & animasi tombol floating music
 */

function initMusic() {
    const audio = document.getElementById('bg-music');
    const musicBtn = document.getElementById('btn-music');

    if (!audio || !musicBtn) return;

    // Toggle Play / Pause
    function toggleAudio() {
        if (audio.paused) {
            audio.play().then(() => {
                musicBtn.classList.add('playing');
                musicBtn.classList.remove('paused');
            }).catch(err => {
                console.warn('Playback terhalang oleh kebijakan browser:', err);
            });
        } else {
            audio.pause();
            musicBtn.classList.remove('playing');
            musicBtn.classList.add('paused');
        }
    }

    musicBtn.addEventListener('click', toggleAudio);
}