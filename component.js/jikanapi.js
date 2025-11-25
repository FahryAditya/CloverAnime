// Jikan API v4 Module
const JikanAPI = {
    baseURL: 'https://api.jikan.moe/v4',
    
    // Fetch dengan error handling
    async fetch(endpoint) {
        try {
            const response = await fetch(`${this.baseURL}${endpoint}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    // Fetch Trending/Airing Anime
    async fetchTrending() {
        return this.fetch('/top/anime?filter=airing&limit=12');
    },
    
    // Fetch Top Anime
    async fetchTopAnime(limit = 20) {
        return this.fetch(`/top/anime?limit=${limit}`);
    },
    
    // Fetch Current Season
    async fetchSeason() {
        return this.fetch('/seasons/now?limit=12');
    },
    
    // Fetch Schedule by Day
    async fetchSchedule(day) {
        const dayLower = day.toLowerCase();
        return this.fetch(`/schedules?filter=${dayLower}`);
    },
    
    // Fetch All Genres
    async fetchGenres() {
        return this.fetch('/genres/anime');
    },
    
    // Search Anime
    async fetchSearch(query, limit = 20) {
        const encodedQuery = encodeURIComponent(query);
        return this.fetch(`/anime?q=${encodedQuery}&limit=${limit}`);
    },
    
    // Fetch Anime by Genre
    async fetchByGenre(genreId, limit = 20) {
        return this.fetch(`/anime?genres=${genreId}&limit=${limit}`);
    },
    
    // Fetch Anime Detail
    async fetchAnimeDetail(id) {
        return this.fetch(`/anime/${id}`);
    },
    
    // Fetch Random Anime
    async fetchRandom() {
        return this.fetch('/random/anime');
    }
};

// Helper: Safe Image URL
function safeImage(url) {
    if (!url) {
        return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="300"%3E%3Crect fill="%23222" width="200" height="300"/%3E%3Ctext x="50%25" y="50%25" fill="%23666" text-anchor="middle" dominant-baseline="middle" font-family="Arial"%3ENo Image%3C/text%3E%3C/svg%3E';
    }
    return url;
}

// Helper: Format Score
function formatScore(score) {
    if (!score) return 'N/A';
    return parseFloat(score).toFixed(1);
}

// Helper: Truncate Text
function truncateText(text, maxLength = 100) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}