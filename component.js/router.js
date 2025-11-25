// Router Module
const Router = {
    routes: {},
    currentRoute: 'home',
    
    // Initialize Router
    init() {
        // Define routes
        this.routes = {
            'home': this.renderHome,
            'jadwal': this.renderJadwal,
            'top': this.renderTop,
            'search': this.renderSearch,
            'genre': this.renderGenre,
            'downloads': this.renderDownloads,
            'favorites': this.renderFavorites
        };
        
        // Listen to hash changes
        window.addEventListener('hashchange', () => this.handleRoute());
        
        // Handle initial route
        this.handleRoute();
    },
    
    // Handle Route
    handleRoute() {
        const hash = window.location.hash.slice(1) || 'home';
        const route = hash.split('/')[0];
        
        if (this.routes[route]) {
            this.currentRoute = route;
            this.updateNavigation(route);
            this.routes[route]();
        } else {
            this.navigateTo('home');
        }
    },
    
    // Update Navigation Active State
    updateNavigation(route) {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.page === route) {
                item.classList.add('active');
            }
        });
    },
    
    // Navigate To
    navigateTo(route) {
        window.location.hash = route;
    },
    
    // Render Home Page
    renderHome() {
        const app = document.getElementById('app');
        const currentDay = ScheduleModule.getCurrentDay();
        
        app.innerHTML = `
            <div class="container">
                <!-- Update Terbaru -->
                <section class="section">
                    <div class="section-header">
                        <h2 class="section-title">Update ${currentDay.id}</h2>
                    </div>
                    ${ScheduleModule.renderDayTabs()}
                    <div id="schedule-content" class="anime-grid"></div>
                </section>
                
                <!-- Top Anime -->
                <section class="section">
                    <div class="section-header">
                        <h2 class="section-title">Top Anime</h2>
                        <button onclick="navigateTo('top')" class="view-all">Lihat Semua</button>
                    </div>
                    <div id="top-anime-content" class="anime-grid"></div>
                </section>
                
                <!-- Rekomendasi -->
                <section class="section">
                    <div class="section-header">
                        <h2 class="section-title">Rekomendasi Untuk Kamu</h2>
                    </div>
                    <div id="recommendations-content" class="anime-grid"></div>
                </section>
                
                <!-- Genre -->
                <section class="section">
                    <div class="section-header">
                        <h2 class="section-title">Daftar Genre</h2>
                    </div>
                    <div id="genres-content" class="genre-grid"></div>
                </section>
            </div>
        `;
        
        // Load data
        ScheduleModule.loadSchedule();
        Router.loadTopAnime();
        Router.loadRecommendations();
        Router.loadGenres();
    },
    
    // Render Jadwal Page
    renderJadwal() {
        const app = document.getElementById('app');
        const currentDay = ScheduleModule.getCurrentDay();
        
        app.innerHTML = `
            <div class="container">
                <section class="section">
                    <div class="section-header">
                        <h2 class="section-title">Jadwal Update Anime</h2>
                    </div>
                    ${ScheduleModule.renderDayTabs()}
                    <div id="schedule-content"></div>
                </section>
            </div>
        `;
        
        ScheduleModule.loadSchedule();
    },
    
    // Render Top Page
    renderTop() {
        const app = document.getElementById('app');
        
        app.innerHTML = `
            <div class="container">
                <section class="section">
                    <div class="section-header">
                        <h2 class="section-title">Top Anime</h2>
                    </div>
                    <div id="top-all-content" class="anime-grid">
                        <div class="loading">Memuat anime...</div>
                    </div>
                </section>
            </div>
        `;
        
        Router.loadAllTopAnime();
    },
    
    // Render Search Page
    renderSearch() {
        const app = document.getElementById('app');
        
        app.innerHTML = `
            <div class="container">
                <section class="section">
                    <div class="section-header">
                        <h2 class="section-title">Cari Anime</h2>
                    </div>
                    <div class="search-container">
                        <input 
                            type="text" 
                            id="search-input" 
                            class="search-input" 
                            placeholder="Cari judul anime..."
                            autocomplete="off"
                        >
                    </div>
                    <div id="search-results"></div>
                </section>
            </div>
        `;
        
        // Add search listener
        const searchInput = document.getElementById('search-input');
        let searchTimeout;
        
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            const query = e.target.value.trim();
            
            if (query.length >= 3) {
                searchTimeout = setTimeout(() => {
                    Router.performSearch(query);
                }, 500);
            } else if (query.length === 0) {
                document.getElementById('search-results').innerHTML = '';
            }
        });
        
        searchInput.focus();
    },
    
    // Render Favorites Page
    renderFavorites() {
        const app = document.getElementById('app');
        const favorites = FavoritesManager.get();
        
        app.innerHTML = `
            <div class="container">
                <section class="section">
                    <div class="section-header">
                        <h2 class="section-title">Anime Favorit</h2>
                        ${favorites.length > 0 ? `<span class="text-muted">${favorites.length} anime</span>` : ''}
                    </div>
                    <div id="favorites-content"></div>
                </section>
            </div>
        `;
        
        const container = document.getElementById('favorites-content');
        
        if (favorites.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                    <h3 class="empty-state-title">Belum Ada Favorit</h3>
                    <p class="empty-state-text">Tambahkan anime favorit dengan menekan tombol love</p>
                </div>
            `;
        } else {
            container.innerHTML = `<div class="anime-grid">${Router.renderAnimeCards(favorites, true)}</div>`;
        }
    },
    
    // Render Downloads (sama seperti favorites)
    renderDownloads() {
        Router.renderFavorites();
    },
    
    // Render Genre Page
    renderGenre() {
        // Placeholder untuk halaman genre individual
        Router.renderHome();
    },
    
    // Load Top Anime (for home)
    async loadTopAnime() {
        const container = document.getElementById('top-anime-content');
        if (!container) return;
        
        try {
            const result = await JikanAPI.fetchTopAnime(12);
            if (result.data) {
                container.innerHTML = Router.renderAnimeCards(result.data);
            }
        } catch (error) {
            console.error('Error loading top anime:', error);
            container.innerHTML = '<div class="error">Gagal memuat data</div>';
        }
    },
    
    // Load All Top Anime
    async loadAllTopAnime() {
        const container = document.getElementById('top-all-content');
        if (!container) return;
        
        try {
            const result = await JikanAPI.fetchTopAnime(30);
            if (result.data) {
                container.innerHTML = Router.renderAnimeCards(result.data);
            }
        } catch (error) {
            console.error('Error loading top anime:', error);
            container.innerHTML = '<div class="error">Gagal memuat data</div>';
        }
    },
    
    // Load Recommendations
    async loadRecommendations() {
        const container = document.getElementById('recommendations-content');
        if (!container) return;
        
        try {
            const result = await JikanAPI.fetchSeason();
            if (result.data) {
                // Shuffle and get 12 random
                const shuffled = result.data.sort(() => 0.5 - Math.random()).slice(0, 12);
                container.innerHTML = Router.renderAnimeCards(shuffled);
            }
        } catch (error) {
            console.error('Error loading recommendations:', error);
            container.innerHTML = '<div class="error">Gagal memuat data</div>';
        }
    },
    
    // Load Genres
    async loadGenres() {
        const container = document.getElementById('genres-content');
        if (!container) return;
        
        try {
            const result = await JikanAPI.fetchGenres();
            if (result.data) {
                const genresHTML = result.data.slice(0, 18).map(genre => `
                    <div class="genre-card" onclick="alert('Genre: ${genre.name}')">
                        ${genre.name}
                    </div>
                `).join('');
                container.innerHTML = genresHTML;
            }
        } catch (error) {
            console.error('Error loading genres:', error);
            container.innerHTML = '<div class="error">Gagal memuat genre</div>';
        }
    },
    
    // Perform Search
    async performSearch(query) {
        const container = document.getElementById('search-results');
        if (!container) return;
        
        container.innerHTML = '<div class="loading">Mencari...</div>';
        
        try {
            const result = await JikanAPI.fetchSearch(query);
            if (result.data && result.data.length > 0) {
                const searchHTML = result.data.map(anime => {
                    const title = anime.title || 'Unknown';
                    const image = safeImage(anime.images?.jpg?.image_url);
                    const score = formatScore(anime.score);
                    const type = anime.type || 'Unknown';
                    const episodes = anime.episodes || '?';
                    const synopsis = truncateText(anime.synopsis, 150);
                    
                    return `
                        <div class="search-result" data-id="${anime.mal_id}">
                            <img src="${image}" alt="${title}" class="search-result-image" loading="lazy">
                            <div class="search-result-body">
                                <h3 class="search-result-title">${title}</h3>
                                ${synopsis ? `<p class="search-result-synopsis">${synopsis}</p>` : ''}
                                <div class="search-result-meta">
                                    <span class="search-result-badge">${type}</span>
                                    <span class="search-result-badge">Ep ${episodes}</span>
                                    ${score !== 'N/A' ? `<span class="search-result-badge">⭐ ${score}</span>` : ''}
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');
                container.innerHTML = searchHTML;
            } else {
                container.innerHTML = '<div class="no-data">Tidak ada hasil ditemukan</div>';
            }
        } catch (error) {
            console.error('Error searching:', error);
            container.innerHTML = '<div class="error">Gagal melakukan pencarian</div>';
        }
    },
    
    // Render Anime Cards
    renderAnimeCards(animeList, showFavorites = false) {
        return animeList.map(anime => {
            const title = anime.title || 'Unknown';
            const image = safeImage(anime.images?.jpg?.image_url);
            const score = formatScore(anime.score);
            const type = anime.type || 'TV';
            const episodes = anime.episodes || '?';
            const isFav = FavoritesManager.isFavorite(anime.mal_id);
            
            return `
                <div class="anime-card" data-id="${anime.mal_id}">
                    <button class="favorite-btn ${isFav ? 'active' : ''}" onclick="event.stopPropagation(); FavoritesManager.toggleFromCard(${anime.mal_id}, this)">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg>
                    </button>
                    <img src="${image}" alt="${title}" class="anime-card-image" loading="lazy">
                    <div class="anime-card-body">
                        <h3 class="anime-card-title">${title}</h3>
                        <div class="anime-card-meta">
                            ${score !== 'N/A' ? `<span class="anime-card-score">⭐ ${score}</span>` : '<span></span>'}
                            <span class="anime-card-type">${type}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
};

// Global navigate function
function navigateTo(route) {
    Router.navigateTo(route);
}