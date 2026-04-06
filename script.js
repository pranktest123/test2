document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('bg-video');
    const audio = document.getElementById('prank-audio');

    let audioPlayed = false;

    // The "Force Play" Audio Hack
    function forcePlayAudio() {
        if (!audioPlayed) {
            video.muted = false;

            // Re-affirm video is playing
            if (video.paused) {
                video.play().catch(e => console.log('Video play error:', e));
            }

            audio.play().then(() => {
                audioPlayed = true;
                // Remove listeners immediately so it only triggers once
                window.removeEventListener('click', forcePlayAudio);
                window.removeEventListener('touchstart', forcePlayAudio);
                window.removeEventListener('scroll', forcePlayAudio);
                window.removeEventListener('mousemove', forcePlayAudio);
            }).catch(e => {
                console.log('Audio play blocked or pending:', e);
            });
        }
    }

    // Attach interaction events that fire upon the absolute millisecond the user touches or scrolls
    window.addEventListener('click', forcePlayAudio);
    window.addEventListener('touchstart', forcePlayAudio, { passive: true });
    window.addEventListener('scroll', forcePlayAudio, { passive: true });
    window.addEventListener('mousemove', forcePlayAudio);

    // Countdown Timer Logic (April 8, 2026)
    const deadline = new Date("April 8, 2026 23:15:59").getTime();
    const timerElement = document.getElementById('countdown-timer');

    function updateTimer() {
        const now = new Date().getTime();
        const distance = deadline - now;

        if (distance <= 0) {
            timerElement.innerHTML = "EXPIRED";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        const formattedHours = hours.toString().padStart(2, '0');
        const formattedMinutes = minutes.toString().padStart(2, '0');
        const formattedSeconds = seconds.toString().padStart(2, '0');

        timerElement.innerHTML = `${days}d ${formattedHours}h ${formattedMinutes}m ${formattedSeconds}s`;
    }

    // Initialize timer immediately, then update every second
    updateTimer();
    setInterval(updateTimer, 1000);

    // --- Likes Counter Logic ---
    const likesCountElem = document.getElementById('likes-count');
    const likeBtn = document.getElementById('like-btn');
    const NAMESPACE = "ai_prank_likes_v2";
    const KEY = "global_counter";

    // Fetch initial likes
    async function fetchLikes() {
        try {
            const response = await fetch(`https://abacus.jasoncameron.dev/get/${NAMESPACE}/${KEY}`);
            const data = await response.json();
            if (data && data.value !== undefined) {
                likesCountElem.innerText = data.value;
            }
        } catch (error) {
            console.log('Error fetching likes:', error);
        }
    }

    // Handle like button click
    async function handleLike() {
        if (localStorage.getItem('hasLiked')) {
            alert('You already liked this!');
            return;
        }

        // Optimistic UI update
        let currentLikes = parseInt(likesCountElem.innerText) || 0;
        likesCountElem.innerText = currentLikes + 1;

        likeBtn.classList.add('liked');
        likeBtn.innerText = "❤️ Liked!";
        localStorage.setItem('hasLiked', 'true');

        try {
            const response = await fetch(`https://abacus.jasoncameron.dev/hit/${NAMESPACE}/${KEY}`);
            const data = await response.json();
            if (data && data.value !== undefined) {
                likesCountElem.innerText = data.value;
            }
        } catch (error) {
            console.log('Error hitting like API:', error);
        }
    }

    likeBtn.addEventListener('click', handleLike);

    // Initial check for liked state
    if (localStorage.getItem('hasLiked')) {
        likeBtn.classList.add('liked');
        likeBtn.innerText = "❤️ Liked!";
    }

    fetchLikes();
});
