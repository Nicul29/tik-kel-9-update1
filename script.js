// Data Akun
let users = JSON.parse(localStorage.getItem('users')) || {};
let playlists = JSON.parse(localStorage.getItem('playlists')) || {};
let currentUser = localStorage.getItem('currentUser') || null;
let currentViewingPlaylistId = null;

// --- Fungsi Navigasi Halaman ---
function showPage(pageId) {
    // Sembunyikan semua halaman
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    // Tampilkan halaman yang diminta
    document.getElementById(pageId).classList.add('active');

    // Logic khusus untuk halaman Home
    if (pageId === 'home-page') {
        if (!currentUser) {
            showPage('login-page');
            return;
        }
        updateHomePage();
    } else if (pageId === 'login-page' && currentUser) {
        // Jika sudah login, jangan tampilkan login, langsung ke home
        showPage('home-page');
    }
}

// --- Fungsi Autentikasi ---
function registerUser() {
    const email = document.getElementById('reg-email').value;
    const username = document.getElementById('reg-username').value;
    const password = document.getElementById('reg-password').value;

    if (!email || !username || !password) {
        alert('Semua field harus diisi!');
        return;
    }

    if (users[username]) {
        alert('Username sudah terdaftar!');
        return;
    }

    users[username] = { email, password, playlists: [] };
    localStorage.setItem('users', JSON.stringify(users));
    alert('Registrasi berhasil! Silahkan login.');
    
    // Bersihkan form
    document.getElementById('reg-email').value = '';
    document.getElementById('reg-username').value = '';
    document.getElementById('reg-password').value = '';

    showPage('login-page');
}

function loginUser() {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    if (!username || !password) {
        alert('Username dan Password harus diisi!');
        return;
    }

    if (users[username] && users[username].password === password) {
        currentUser = username;
        localStorage.setItem('currentUser', currentUser);
        alert(`Selamat datang, ${username}!`);
        
        // Bersihkan form
        document.getElementById('login-username').value = '';
        document.getElementById('login-password').value = '';
        
        showPage('home-page');
    } else {
        alert('Username atau Password salah!');
    }
}

function logoutUser() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showPage('login-page');
}

// --- Fungsi Halaman Utama (Home Page) ---
function updateHomePage() {
    if (!currentUser) return;

    document.getElementById('welcome-message').textContent = `Hai, ${currentUser}!`;
    const playlistsList = document.getElementById('playlists-list');
    playlistsList.innerHTML = ''; // Kosongkan daftar

    const userPlaylists = users[currentUser].playlists || [];

    if (userPlaylists.length === 0) {
        playlistsList.innerHTML = '<p style="text-align:center; color:#999; margin-top:15px;">Belum ada playlist.</p>';
        return;
    }

    userPlaylists.forEach(playlistId => {
        const playlist = playlists[playlistId];
        if (playlist) {
            const item = document.createElement('div');
            item.className = 'playlist-item';
            item.textContent = playlist.title;
            // Ketika tombol playlist ditekan, tampilkan detail/view
            item.onclick = () => showPlaylistDetail(playlistId);
            playlistsList.appendChild(item);
        }
    });
}

// --- Fungsi CRUD Playlist ---

// Tampilkan Halaman Buat Playlist
function showCreatePlaylistPage() {
    document.getElementById('playlist-form-title').textContent = 'Buat Playlist Baru';
    document.getElementById('playlist-title-input').value = '';
    document.getElementById('editing-playlist-id').value = '';
    document.getElementById('delete-playlist-btn').style.display = 'none'; // Sembunyikan delete

    // Bersihkan dan masukkan satu input lagu default
    const songsContainer = document.getElementById('songs-container');
    songsContainer.innerHTML = '';
    addSongInput();

    showPage('create-edit-playlist-page');
}

// Tambah Input Lagu (untuk Buat/Edit)
function addSongInput(title = '', link = '') {
    const songsContainer = document.getElementById('songs-container');
    const songItem = document.createElement('div');
    songItem.className = 'song-item';
    songItem.innerHTML = `
        <input type="text" class="song-title-input" placeholder="Judul Lagu">
        <input type="url" class="song-link-input" placeholder="Link YT Music">
        <button class="remove-song-btn" onclick="this.parentElement.remove()" title="Hapus Lagu"><i class="fas fa-times"></i></button>
    `;
    
    // Set nilai jika ada (mode edit)
    if (title) songItem.querySelector('.song-title-input').value = title;
    if (link) songItem.querySelector('.song-link-input').value = link;

    songsContainer.appendChild(songItem);
}

// Simpan Playlist (Buat atau Edit)
function savePlaylist() {
    const title = document.getElementById('playlist-title-input').value.trim();
    const id = document.getElementById('editing-playlist-id').value;
    const songsContainer = document.getElementById('songs-container');
    const songInputs = songsContainer.querySelectorAll('.song-item');
    
    if (!title) {
        alert('Judul Playlist wajib diisi!');
        return;
    }

    const songs = [];
    let isValid = true;
    songInputs.forEach(item => {
        const songTitle = item.querySelector('.song-title-input').value.trim();
        const songLink = item.querySelector('.song-link-input').value.trim();
        
        // Hanya simpan jika kedua field diisi
        if (songTitle && songLink) {
            songs.push({ title: songTitle, link: songLink });
        } else if (songTitle || songLink) {
            // Jika salah satu diisi tapi yang lain kosong
            alert('Lagu harus memiliki Judul dan Link YT Music!');
            isValid = false;
        }
    });

    if (!isValid) return;

    if (songs.length === 0) {
        alert('Playlist harus memiliki minimal satu lagu.');
        return;
    }

    if (id) {
        // Mode Edit
        playlists[id].title = title;
        playlists[id].songs = songs;
        alert('Playlist berhasil diupdate!');
    } else {
        // Mode Buat Baru
        const newId = `pl-${Date.now()}`;
        playlists[newId] = { id: newId, title, songs };
        users[currentUser].playlists.push(newId);
        alert('Playlist berhasil dibuat!');
    }

    localStorage.setItem('playlists', JSON.stringify(playlists));
    localStorage.setItem('users', JSON.stringify(users));

    showPage('home-page');
}

// Tampilkan Halaman Detail Playlist (View Playlist)
function showPlaylistDetail(playlistId) {
    const playlist = playlists[playlistId];
    if (!playlist) return;

    currentViewingPlaylistId = playlistId;
    document.getElementById('detail-playlist-title').textContent = playlist.title;
    const songsContainer = document.getElementById('detail-songs-container');
    songsContainer.innerHTML = '';

    playlist.songs.forEach(song => {
        const item = document.createElement('div');
        item.className = 'detail-song-item';
        item.innerHTML = `
            <span class="song-title">${song.title}</span>
            <span class="song-link">
                <a href="${song.link}" target="_blank">Putar Lagu <i class="fas fa-play"></i></a>
            </span>
        `;
        songsContainer.appendChild(item);
    });

    // Sembunyikan menu saat pertama kali tampil
    document.getElementById('detail-menu').style.display = 'none';

    showPage('detail-playlist-page');
}

// Toggle Menu Edit di Halaman Detail (Titik Tiga Vertikal)
function toggleDetailMenu(event) {
    event.stopPropagation();
    const menu = document.getElementById('detail-menu');
    menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
}

// Tutup menu jika klik di luar
document.addEventListener('click', (e) => {
    const menu = document.getElementById('detail-menu');
    const editBtn = document.querySelector('.edit-btn');
    if (menu && menu.style.display === 'block' && e.target !== menu && e.target !== editBtn && !editBtn.contains(e.target)) {
        menu.style.display = 'none';
    }
});


// Tampilkan Halaman Edit Playlist
function showEditPlaylistPage(playlistId) {
    const playlist = playlists[playlistId];
    if (!playlist) return;
    
    // Sembunyikan menu detail
    document.getElementById('detail-menu').style.display = 'none';

    document.getElementById('playlist-form-title').textContent = `Edit Playlist: ${playlist.title}`;
    document.getElementById('playlist-title-input').value = playlist.title;
    document.getElementById('editing-playlist-id').value = playlistId;

    // Tampilkan tombol hapus (sesuai revisi)
    document.getElementById('delete-playlist-btn').style.display = 'block';

    // Muat Lagu-lagu
    const songsContainer = document.getElementById('songs-container');
    songsContainer.innerHTML = '';
    playlist.songs.forEach(song => {
        addSongInput(song.title, song.link);
    });

    showPage('create-edit-playlist-page');
}

// Hapus Playlist
function deletePlaylist() {
    const id = document.getElementById('editing-playlist-id').value;
    const playlistTitle = document.getElementById('playlist-title-input').value;

    if (!id) return;

    if (confirm(`Anda yakin ingin menghapus playlist "${playlistTitle}"?`)) {
        // Hapus ID dari daftar playlist user
        users[currentUser].playlists = users[currentUser].playlists.filter(plId => plId !== id);
        // Hapus dari data playlist global
        delete playlists[id];

        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('playlists', JSON.stringify(playlists));
        alert('Playlist berhasil dihapus!');
        
        currentViewingPlaylistId = null; 
        
        showPage('home-page');
    }
}


// --- Inisialisasi Aplikasi ---
document.addEventListener('DOMContentLoaded', () => {
    // Tentukan halaman awal berdasarkan status login
    if (currentUser) {
        showPage('home-page');
    } else {
        showPage('register-page');
    }
});