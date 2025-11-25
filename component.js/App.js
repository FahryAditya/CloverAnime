// js/app.js - App Initialization & Favorites Manager

// Favorites Manager
const FavoritesManager = {
    // Get all favorites
    get() {
        try {
            const data = localStorage.getItem('anime_favorites');
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error reading favorites:', error);
            return [];
        }
    },
    
    // Save favorites
    save(favorites) {
        try {
            localStorage.setItem('anime_favorites', JSON.stringify(favorites));
        } catch (error) {
            console.error('Error saving favorites:', error);
        }
    },
    
    // Toggle favorite
    toggle(anime) {
        const favorites = this.get();
        const index = favorites.findIndex(fav => fav.mal_id === anime.mal_id);
        
        if (index > -1) {
            // Remove from favorites
            favorites.splice(index, 1);
            this.save(favorites);
            return false;
        } else {
            // Add to favorites
            const favoriteData = {
                mal_id: anime.mal_id,
                title: anime.title,
                images: anime.images,
                score: anime.score,
                type: anime.type,
                episodes: anime.episodes
            };
            favorites.push(favoriteData);
            this.save(favorites);
            return true;
        }
    },
    
    // Check if anime is favorite
    isFavorite(animeId) {
        const favorites = this.get();
        return favorites.some(fav => fav.mal_id === animeId);
    },
    
    // Toggle from card button
    toggleFromCard(animeId, buttonElement) {
        // Get anime data from card
        const card = buttonElement.closest('.anime-card, .schedule-card, .search-result');
        if (!card) return;
        
        const img = card.querySelector('img');
        const title = card.querySelector('.anime-card-title, .schedule-card-title, .search-result-title');
        const scoreElement = card.querySelector('.anime-card-score, .schedule-card-score, .search-result-badge');
        const typeElement = card.querySelector('.anime-card-type');
        
        const anime = {
            mal_id: animeId,
            title: title ? title.textContent : 'Unknown',
            images: {
                jpg: {
                    image_url: img ? img.src : ''
                }
            },
            score: scoreElement ? parseFloat(scoreElement.textContent.replace('⭐', '').trim()) : null,
            type: typeElement ? typeElement.textContent : 'TV',
            episodes: null
        };
        
        const isFavorite = this.toggle(anime);
        
        // Update button state
        if (isFavorite) {
            buttonElement.classList.add('active');
            this.showNotification('Ditambahkan ke favorit');
        } else {
            buttonElement.classList.remove('active');
            this.showNotification('Dihapus dari favorit');
        }
        
        // If on favorites page, reload
        if (Router.currentRoute === 'favorites') {
            setTimeout(() => {
                Router.renderFavorites();
            }, 500);
        }
    },
    
    // Show notification
    showNotification(message) {
        // Remove existing notification
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }
        
        // Create notification
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            bottom: 90px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--bg-card);
            color: var(--text-primary);
            padding: 12px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px var(--shadow);
            z-index: 1000;
            animation: slideUp 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 2 seconds
        setTimeout(() => {
            notification.style.animation = 'slideDown 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
};

// App Initialization
const App = {
    init() {
        console.log('🎬 AnimeStream initialized');
        
        // Add notification animations
        this.addStyles();
        
        // Initialize router
        Router.init();
        
        // Add global event listeners
        this.addEventListeners();
        
        // Detect current day for schedule
        const currentDay = ScheduleModule.getCurrentDay();
        console.log(`📅 Current day: ${currentDay.id} (${currentDay.en})`);
    },
    
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideUp {
                from {
                    opacity: 0;
                    transform: translateX(-50%) translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateX(-50%) translateY(0);
                }
            }
            
            @keyframes slideDown {
                from {
                    opacity: 1;
                    transform: translateX(-50%) translateY(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(-50%) translateY(20px);
                }
            }
        `;
        document.head.appendChild(style);
    },
    
    addEventListeners() {
        // Handle anime card clicks (for future detail page)
        document.addEventListener('click', (e) => {
            const card = e.target.closest('.anime-card, .schedule-card, .search-result');
            if (card && !e.target.closest('.favorite-btn')) {
                const animeId = card.dataset.id;
                if (animeId) {
                    this.showAnimeDetail(animeId);
                }
            }
        });
        
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // ESC to close modals or go back
            if (e.key === 'Escape') {
                const modal = document.querySelector('.modal');
                if (modal) {
                    modal.remove();
                }
            }
            
            // Ctrl/Cmd + K to focus search
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                navigateTo('search');
            }
        });
        
        // Handle network status
        window.addEventListener('online', () => {
            console.log('✅ Back online');
        });
        
        window.addEventListener('offline', () => {
            console.log('❌ Connection lost');
            FavoritesManager.showNotification('Koneksi internet terputus');
        });
    },
    
    showAnimeDetail(animeId) {
        // Placeholder untuk detail page
        console.log(`Opening detail for anime ID: ${animeId}`);
        
        // Create simple modal
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.9);
            z-index: 1000;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        `;
        
        modal.innerHTML = `
            <div style="background: var(--bg-card); padding: 24px; border-radius: 16px; max-width: 500px; width: 100%;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <h3>Detail Anime</h3>
                    <button onclick="this.closest('.modal').remove()" style="background: transparent; border: none; color: var(--text-primary); font-size: 24px; cursor: pointer;">&times;</button>
                </div>
                <div class="loading">Memuat detail...</div>
                <div id="modal-content"></div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Load detail
        this.loadAnimeDetail(animeId);
        
        // Close on outside click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    },
    
    async loadAnimeDetail(animeId) {
        const container = document.getElementById('modal-content');
        if (!container) return;
        
        try {
            const result = await JikanAPI.fetchAnimeDetail(animeId);
            const anime = result.data;
            
            if (anime) {
                const isFav = FavoritesManager.isFavorite(anime.mal_id);
                
                container.innerHTML = `
                    <img src="${safeImage(anime.images?.jpg?.large_image_url)}" alt="${anime.title}" style="width: 100%; border-radius: 12px; margin-bottom: 16px;">
                    <h3 style="margin-bottom: 12px;">${anime.title}</h3>
                    <div style="display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap;">
                        ${anime.score ? `<span class="anime-card-type">⭐ ${formatScore(anime.score)}</span>` : ''}
                        <span class="anime-card-type">${anime.type || 'Unknown'}</span>
                        <span class="anime-card-type">${anime.episodes || '?'} Episodes</span>
                        <span class="anime-card-type">${anime.status || 'Unknown'}</span>
                    </div>
                    <p style="color: var(--text-secondary); line-height: 1.6; margin-bottom: 16px;">
                        ${truncateText(anime.synopsis, 300) || 'No synopsis available'}
                    </p>
                    <button onclick="FavoritesManager.toggleFromCard(${anime.mal_id}, this); this.textContent = FavoritesManager.isFavorite(${anime.mal_id}) ? '❤️ Favorit' : '🤍 Tambah Favorit'" 
                        style="width: 100%; padding: 12px; background: var(--accent); color: white; border: none; border-radius: 10px; font-weight: 600; cursor: pointer;">
                        ${isFav ? '❤️ Favorit' : '🤍 Tambah Favorit'}
                    </button>
                `;
            }
        } catch (error) {
            console.error('Error loading detail:', error);
            container.innerHTML = '<div class="error">Gagal memuat detail anime</div>';
        }
    }
};

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}