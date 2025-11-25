// Schedule Module
const ScheduleModule = {
    currentDay: null,
    
    // Get Current Day
    getCurrentDay() {
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const today = new Date().getDay();
        return {
            en: days[today],
            id: dayNames[today]
        };
    },
    
    // Load Schedule
    async loadSchedule(day = null) {
        const targetDay = day || this.getCurrentDay().en;
        this.currentDay = targetDay;
        
        const container = document.getElementById('schedule-content');
        if (!container) return;
        
        // Show loading
        container.innerHTML = '<div class="loading">Memuat jadwal anime...</div>';
        
        try {
            const result = await JikanAPI.fetchSchedule(targetDay);
            
            if (result.data && result.data.length > 0) {
                this.renderSchedule(result.data, container);
            } else {
                // Fallback ke Top Airing jika tidak ada data
                await this.loadFallback(container);
            }
        } catch (error) {
            console.error('Error loading schedule:', error);
            container.innerHTML = `
                <div class="error">
                    <p>Gagal memuat jadwal. Silakan coba lagi.</p>
                    <button onclick="ScheduleModule.loadSchedule('${targetDay}')" class="view-all" style="margin-top: 16px;">
                        Coba Lagi
                    </button>
                </div>
            `;
        }
    },
    
    // Load Fallback Data
    async loadFallback(container) {
        try {
            const result = await JikanAPI.fetchTopAnime(12);
            
            if (result.data && result.data.length > 0) {
                container.innerHTML = `
                    <div class="no-data">
                        <p>Tidak ada update anime hari ini.</p>
                        <p style="margin-top: 8px; font-size: 14px;">Menampilkan anime populer sebagai gantinya.</p>
                    </div>
                `;
                this.renderSchedule(result.data, container, true);
            } else {
                container.innerHTML = '<div class="no-data">Tidak ada data tersedia.</div>';
            }
        } catch (error) {
            console.error('Error loading fallback:', error);
            container.innerHTML = '<div class="error">Gagal memuat data fallback.</div>';
        }
    },
    
    // Render Schedule
    renderSchedule(data, container, isFallback = false) {
        const scheduleHTML = data.map(anime => {
            const title = anime.title || anime.title_english || 'Unknown';
            const image = safeImage(anime.images?.jpg?.image_url);
            const score = formatScore(anime.score);
            const type = anime.type || 'Unknown';
            const episodes = anime.episodes || '?';
            const status = anime.status || '';
            
            return `
                <div class="schedule-card" data-id="${anime.mal_id}">
                    <img src="${image}" alt="${title}" class="schedule-card-image" loading="lazy">
                    <div class="schedule-card-body">
                        <div>
                            <h3 class="schedule-card-title">${title}</h3>
                            <div class="schedule-card-meta">
                                <span class="schedule-card-badge">${type}</span>
                                <span class="schedule-card-badge">Ep ${episodes}</span>
                                ${score !== 'N/A' ? `<span class="schedule-card-score">⭐ ${score}</span>` : ''}
                                ${status ? `<span class="schedule-card-badge">${status}</span>` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        if (!isFallback) {
            container.innerHTML = scheduleHTML;
        } else {
            container.innerHTML += scheduleHTML;
        }
    },
    
    // Render Day Tabs
    renderDayTabs() {
        const days = [
            { en: 'monday', id: 'Senin' },
            { en: 'tuesday', id: 'Selasa' },
            { en: 'wednesday', id: 'Rabu' },
            { en: 'thursday', id: 'Kamis' },
            { en: 'friday', id: 'Jumat' },
            { en: 'saturday', id: 'Sabtu' },
            { en: 'sunday', id: 'Minggu' }
        ];
        
        const currentDay = this.getCurrentDay().en;
        
        return `
            <div class="tab-nav">
                ${days.map(day => `
                    <button 
                        class="tab-btn ${day.en === currentDay ? 'active' : ''}" 
                        data-day="${day.en}"
                        onclick="ScheduleModule.switchDay('${day.en}')"
                    >
                        ${day.id}
                    </button>
                `).join('')}
            </div>
        `;
    },
    
    // Switch Day
    switchDay(day) {
        // Update active tab
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.day === day) {
                btn.classList.add('active');
            }
        });
        
        // Load schedule
        this.loadSchedule(day);
    }
};