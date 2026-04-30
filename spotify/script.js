// Check if verified
if (!localStorage.getItem('isVerified')) {
    window.location.href = 'login.html';
}

// User & Premium Info
const userEmail = localStorage.getItem('userEmail') || 'User';
const isPremium = localStorage.getItem('isPremium') === 'true';
const userNameElem = document.getElementById('user-name');
if (userNameElem) userNameElem.textContent = userEmail.split('@')[0];

if (isPremium) {
    const upgradeBtn = document.querySelector('.upgrade-btn');
    if (upgradeBtn) upgradeBtn.style.display = 'none';
}

// State Management
let likedSongs = JSON.parse(localStorage.getItem('likedSongs')) || [];
let uploadedSongs = JSON.parse(localStorage.getItem('uploadedSongs')) || [];
let playCount = parseInt(localStorage.getItem('playCount')) || 0;

// Audio Engine
const audio = document.getElementById('main-audio');
let isPlaying = false;
let currentTrack = null;

if (audio) {
    audio.onended = () => {
        isPlaying = false;
        updatePlayerUI();
    };

    audio.ontimeupdate = () => {
        const progress = document.getElementById('progress-val');
        if (progress) {
            const percent = (audio.currentTime / audio.duration) * 100;
            progress.style.width = percent + '%';
        }
        
        const currentMin = Math.floor(audio.currentTime / 60);
        const currentSec = Math.floor(audio.currentTime % 60);
        const timeDisplay = document.querySelector('.progress-container span:first-child');
        if (timeDisplay) {
            timeDisplay.textContent = `${currentMin}:${currentSec < 10 ? '0' : ''}${currentSec}`;
        }
    };
}

// Data
const welcomeItems = [
    { trackName: "Liked Songs", artistName: "", artworkUrl100: "https://t.scdn.co/images/3099b3818ad349a49a4ad99864e7565f.png" },
    { trackName: "Daily Mix 1", artistName: "", artworkUrl100: "https://dailymix-images.scdn.co/v2/img/ab6761610000e5ebde600fa3240e340c266df196/1/en/default" },
    { trackName: "Global Top 50", artistName: "", artworkUrl100: "https://charts-images.scdn.co/assets/locale_en/regional/daily/region_global_default.jpg" },
    { trackName: "Discover Weekly", artistName: "", artworkUrl100: "https://newjams-images.scdn.co/image/ab676477000018f2/dt/v3/discover-weekly/uMvX32zW_UqE26e7Xk7xVQ==" },
    { trackName: "Today's Top Hits", artistName: "", artworkUrl100: "https://i.scdn.co/image/ab67706f000000021966a3617300c02052b65345" },
    { trackName: "Rock Classics", artistName: "", artworkUrl100: "https://i.scdn.co/image/ab67706f0000000278b4745cb9e0ffe33518c099" }
];

const madeForYou = [
    { trackName: "Daily Mix 2", artistName: "Post Malone, Drake", artworkUrl100: "https://dailymix-images.scdn.co/v2/img/ab6761610000e5eb920dc1dec643f29509964bc5/2/en/default" },
    { trackName: "Release Radar", artistName: "New music for you.", artworkUrl100: "https://newjams-images.scdn.co/image/ab676477000018f2/dt/v3/release-radar/en/default" },
    { trackName: "On Repeat", artistName: "Songs you love right now.", artworkUrl100: "https://i.scdn.co/image/ab67706f000000020615560b7318ec7e83463870" }
];

// Rendering
function renderWelcomeGrid() {
    const container = document.getElementById('welcome-grid');
    if (!container) return;
    container.innerHTML = '';
    welcomeItems.forEach(item => {
        const card = document.createElement('div');
        card.className = 'welcome-card';
        card.innerHTML = `
            <img src="${item.artworkUrl100}" alt="${item.trackName}">
            <div class="title">${item.trackName}</div>
            <div class="play-btn">
                <svg viewBox="0 0 24 24" fill="black" width="24"><path d="M7.05 3.606l13.49 7.788a.7.7 0 0 1 0 1.212L7.05 20.394A.7.7 0 0 1 6 19.788V4.212a.7.7 0 0 1 1.05-.606z"></path></svg>
            </div>
        `;
        card.onclick = () => {
            if (item.trackName === "Liked Songs") showSection('liked');
            else searchMusic(item.trackName).then(() => showSection('search'));
        };
        container.appendChild(card);
    });
}

function renderGrid(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    items.forEach(track => {
        const card = document.createElement('div');
        card.className = 'card';
        const imgUrl = track.artworkUrl100 ? track.artworkUrl100.replace('100x100', '400x400') : 'https://via.placeholder.com/400';
        card.innerHTML = `
            <div class="card-img-container">
                <img src="${imgUrl}" alt="${track.trackName}" class="card-img">
                <div class="play-btn-card">
                    <svg viewBox="0 0 24 24" fill="black" width="24"><path d="M7.05 3.606l13.49 7.788a.7.7 0 0 1 0 1.212L7.05 20.394A.7.7 0 0 1 6 19.788V4.212a.7.7 0 0 1 1.05-.606z"></path></svg>
                </div>
            </div>
            <div class="card-title">${track.trackName}</div>
            <div class="card-desc">${track.artistName}</div>
        `;
        card.onclick = () => playTrack(track);
        container.appendChild(card);
    });
}

// Search
async function searchMusic(query) {
    try {
        const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=20`);
        const data = await response.json();
        renderSearchResults(data.results);
    } catch (error) {
        console.error("Search failed:", error);
    }
}

function renderSearchResults(results) {
    const container = document.getElementById('search-results-grid');
    if (!container) return;
    container.innerHTML = '';
    results.forEach(track => {
        const card = document.createElement('div');
        card.className = 'card';
        const imgUrl = track.artworkUrl100 ? track.artworkUrl100.replace('100x100', '400x400') : 'https://via.placeholder.com/400';
        card.innerHTML = `
            <div class="card-img-container">
                <img src="${imgUrl}" alt="${track.trackName}" class="card-img">
                <div class="play-btn-card">
                    <svg viewBox="0 0 24 24" fill="black" width="24"><path d="M7.05 3.606l13.49 7.788a.7.7 0 0 1 0 1.212L7.05 20.394A.7.7 0 0 1 6 19.788V4.212a.7.7 0 0 1 1.05-.606z"></path></svg>
                </div>
            </div>
            <div class="card-title">${track.trackName}</div>
            <div class="card-desc">${track.artistName}</div>
        `;
        card.onclick = () => playTrack(track);
        container.appendChild(card);
    });
}

// Player
async function playTrack(track) {
    if (!isPremium && playCount >= 4) {
        document.getElementById('lockout-modal').style.display = 'flex';
        return;
    }

    currentTrack = track;
    document.getElementById('current-track-title').textContent = track.trackName;
    document.getElementById('current-track-artist').textContent = track.artistName;
    document.getElementById('current-track-img').src = (track.artworkUrl100 || 'https://via.placeholder.com/400').replace('100x100', '400x400');
    
    if (track.previewUrl || track.localUrl) {
        audio.src = track.previewUrl || track.localUrl;
        audio.play().catch(e => console.error("Playback error:", e));
        isPlaying = true;
        updatePlayerUI();
    } else {
        alert("Audio preview not available for this track.");
    }

    if (!isPremium) {
        playCount++;
        localStorage.setItem('playCount', playCount);
    }
    updateHeartIcon();
}

function togglePlay() {
    if (!currentTrack) return;
    if (isPlaying) audio.pause();
    else audio.play();
    isPlaying = !isPlaying;
    updatePlayerUI();
}

function updatePlayerUI() {
    const playIcon = document.getElementById('play-icon');
    const pauseIcon = document.getElementById('pause-icon');
    if (playIcon) playIcon.style.display = isPlaying ? 'none' : 'block';
    if (pauseIcon) pauseIcon.style.display = isPlaying ? 'block' : 'none';
}

function toggleLike() {
    if (!currentTrack) return;
    const index = likedSongs.findIndex(s => (s.trackId && s.trackId === currentTrack.trackId) || (s.trackName === currentTrack.trackName && s.artistName === currentTrack.artistName));
    if (index === -1) likedSongs.push({...currentTrack});
    else likedSongs.splice(index, 1);
    localStorage.setItem('likedSongs', JSON.stringify(likedSongs));
    updateHeartIcon();
    if (document.getElementById('search-query-title').textContent === "Canciones que me gustan") showSection('liked');
}

function updateHeartIcon() {
    const heart = document.getElementById('heart-icon');
    if (!heart) return;
    const isLiked = currentTrack && likedSongs.some(s => (s.trackId && s.trackId === currentTrack.trackId) || (s.trackName === currentTrack.trackName && s.artistName === currentTrack.artistName));
    heart.style.fill = isLiked ? '#1DB954' : '#B3B3B3';
}

function showSection(section) {
    const home = document.getElementById('home-section');
    const search = document.getElementById('search-section');
    const searchBar = document.getElementById('top-search-bar');
    document.querySelectorAll('.sidebar-nav li').forEach(li => li.classList.remove('active'));
    
    if (section === 'home') {
        home.style.display = 'block';
        search.style.display = 'none';
        searchBar.style.display = 'none';
        document.querySelector('.sidebar-nav li:nth-child(1)').classList.add('active');
    } else if (section === 'search') {
        home.style.display = 'none';
        search.style.display = 'block';
        searchBar.style.display = 'block';
        document.querySelector('.sidebar-nav li:nth-child(2)').classList.add('active');
    } else if (section === 'liked') {
        home.style.display = 'none';
        search.style.display = 'block';
        searchBar.style.display = 'none';
        document.getElementById('search-query-title').textContent = "Canciones que me gustan";
        renderSearchResults([...likedSongs, ...uploadedSongs]);
    }
}

// Volume
const volumeSlider = document.getElementById('volume-slider');
if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
        audio.volume = e.target.value / 100;
    });
}

function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    renderWelcomeGrid();
    renderGrid('made-for-you-grid', madeForYou);
    showSection('home');
    
    const searchInput = document.getElementById('music-search');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(async (e) => {
            const query = e.target.value;
            if (query.length > 2) {
                document.getElementById('search-query-title').textContent = `Resultados para "${query}"`;
                await searchMusic(query);
            }
        }, 500));
    }
});
