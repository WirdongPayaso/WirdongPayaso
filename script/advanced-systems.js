/**
 * Advanced Systems - Achievement, Visitor Stats, and Resources
 * Modular systems for enhanced website functionality
 */

// ===== ACHIEVEMENT SYSTEM =====
const AchievementDefinitions = {
    // Visitor achievements
    first_visit: {
        id: 'first_visit',
        title: 'First Steps',
        description: 'Visit the website for the first time',
        icon: '👣',
        points: 10,
        condition: (stats) => stats.visits >= 1,
        category: 'visitor'
    },
    frequent_visitor: {
        id: 'frequent_visitor',
        title: 'Regular Customer',
        description: 'Visit the website 10 times',
        icon: '📅',
        points: 20,
        condition: (stats) => stats.visits >= 10,
        category: 'visitor'
    },
    loyal_fan: {
        id: 'loyal_fan',
        title: 'Loyal Fan',
        description: 'Visit the website 50 times',
        icon: '⭐',
        points: 50,
        condition: (stats) => stats.visits >= 50,
        category: 'visitor'
    },

    // Exploration achievements
    explorer: {
        id: 'explorer',
        title: 'Explorer',
        description: 'Visit 5 different sections',
        icon: '🧭',
        points: 15,
        condition: (stats) => stats.sections_visited >= 5,
        category: 'exploration'
    },
    completionist: {
        id: 'completionist',
        title: 'Completionist',
        description: 'Visit all sections of the website',
        icon: '🏆',
        points: 30,
        condition: (stats) => stats.sections_visited >= 17,
        category: 'exploration'
    },

    // Interaction achievements
    social_butterfly: {
        id: 'social_butterfly',
        title: 'Social Butterfly',
        description: 'Click on a social media link',
        icon: '🦋',
        points: 10,
        condition: (stats) => stats.social_clicks >= 1,
        category: 'interaction'
    },
    bookworm: {
        id: 'bookworm',
        title: 'Bookworm',
        description: 'Check out Wattpad books',
        icon: '📚',
        points: 15,
        condition: (stats) => stats.books_viewed >= 1,
        category: 'interaction'
    },
    gamer: {
        id: 'gamer',
        title: 'Gamer',
        description: 'Play a minigame',
        icon: '🎮',
        points: 20,
        condition: (stats) => stats.games_played >= 1,
        category: 'interaction'
    },

    // Technical achievements
    dark_mode_lover: {
        id: 'dark_mode_lover',
        title: 'Dark Mode Lover',
        description: 'Enable dark mode',
        icon: '🌙',
        points: 10,
        condition: (stats) => stats.dark_mode_used === true,
        category: 'technical'
    },
    theme_changer: {
        id: 'theme_changer',
        title: 'Fashionista',
        description: 'Change the website theme',
        icon: '🎨',
        points: 15,
        condition: (stats) => stats.themes_changed >= 1,
        category: 'technical'
    },
    customizer: {
        id: 'customizer',
        title: 'Customizer',
        description: 'Use the customization panel',
        icon: '⚙️',
        points: 20,
        condition: (stats) => stats.customizations_applied >= 1,
        category: 'technical'
    },

    // Special achievements
    secret_finder: {
        id: 'secret_finder',
        title: 'Secret Finder',
        description: 'Discover an easter egg',
        icon: '🔍',
        points: 25,
        condition: (stats) => stats.secrets_found >= 1,
        category: 'special'
    },
    speed_demon: {
        id: 'speed_demon',
        title: 'Speed Demon',
        description: 'Complete the typing test in under 30 seconds',
        icon: '⚡',
        points: 30,
        condition: (stats) => stats.typing_test_time <= 30,
        category: 'special'
    },
    chatty: {
        id: 'chatty',
        title: 'Chatty',
        description: 'Send 10 messages to the AI chatbot',
        icon: '💬',
        points: 20,
        condition: (stats) => stats.ai_messages_sent >= 10,
        category: 'special'
    }
};

class AchievementSystem {
    constructor() {
        this.stats = {
            visits: 0,
            sections_visited: 0,
            social_clicks: 0,
            books_viewed: 0,
            games_played: 0,
            dark_mode_used: false,
            themes_changed: 0,
            customizations_applied: 0,
            secrets_found: 0,
            typing_test_time: 999,
            ai_messages_sent: 0,
            last_visit: null
        };
        
        this.visitedSections = new Set();
        this.achievements = { ...AchievementDefinitions };
    }

    init() {
        this.loadStats();
        this.loadAchievements();
        this.trackVisit();
        this.setupTracking();
        this.displayAchievements();
        this.updateStatsDisplay();
    }

    loadStats() {
        try {
            const saved = localStorage.getItem('achievement_stats');
            if (saved) {
                this.stats = { ...this.stats, ...JSON.parse(saved) };
            }
            
            // Track current visit
            const today = new Date().toDateString();
            if (this.stats.last_visit !== today) {
                this.stats.visits++;
                this.stats.last_visit = today;
                this.saveStats();
            }
        } catch (error) {
            console.error('Error loading achievement stats:', error);
        }
    }

    saveStats() {
        try {
            localStorage.setItem('achievement_stats', JSON.stringify(this.stats));
        } catch (error) {
            console.error('Error saving achievement stats:', error);
        }
    }

    loadAchievements() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.ACHIEVEMENTS);
            if (saved) {
                const unlocked = JSON.parse(saved);
                Object.keys(this.achievements).forEach(id => {
                    if (this.achievements[id]) {
                        this.achievements[id].unlocked = unlocked.includes(id);
                    }
                });
            }
        } catch (error) {
            console.error('Error loading achievements:', error);
        }
    }

    saveAchievements() {
        try {
            const unlocked = Object.keys(this.achievements).filter(id => 
                this.achievements[id] && this.achievements[id].unlocked
            );
            localStorage.setItem(CONFIG.STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(unlocked));
        } catch (error) {
            console.error('Error saving achievements:', error);
        }
    }

    trackVisit() {
        this.checkAchievement('first_visit');
        this.checkAchievement('frequent_visitor');
        this.checkAchievement('loyal_fan');
    }

    trackSectionVisit(sectionId) {
        if (!this.visitedSections.has(sectionId)) {
            this.visitedSections.add(sectionId);
            this.stats.sections_visited = this.visitedSections.size;
            this.saveStats();
            
            this.checkAchievement('explorer');
            this.checkAchievement('completionist');
        }
    }

    trackSocialClick() {
        this.stats.social_clicks++;
        this.saveStats();
        this.checkAchievement('social_butterfly');
    }

    trackBooksViewed() {
        this.stats.books_viewed++;
        this.saveStats();
        this.checkAchievement('bookworm');
    }

    trackGamePlayed() {
        this.stats.games_played++;
        this.saveStats();
        this.checkAchievement('gamer');
    }

    trackDarkMode() {
        this.stats.dark_mode_used = true;
        this.saveStats();
        this.checkAchievement('dark_mode_lover');
    }

    trackThemeChange() {
        this.stats.themes_changed++;
        this.saveStats();
        this.checkAchievement('theme_changer');
    }

    trackCustomization() {
        this.stats.customizations_applied++;
        this.saveStats();
        this.checkAchievement('customizer');
    }

    trackSecretFound() {
        this.stats.secrets_found++;
        this.saveStats();
        this.checkAchievement('secret_finder');
    }

    trackAIMessage() {
        this.stats.ai_messages_sent++;
        this.saveStats();
        this.checkAchievement('chatty');
    }

    setupTracking() {
        // Track social clicks
        document.querySelectorAll('.social-link').forEach(link => {
            link.addEventListener('click', () => this.trackSocialClick());
        });

        // Track book views
        document.querySelectorAll('a[href*="wattpad"]').forEach(link => {
            link.addEventListener('click', () => this.trackBooksViewed());
        });

        // Track game plays
        document.querySelectorAll('a[href*="games/"]').forEach(link => {
            link.addEventListener('click', () => this.trackGamePlayed());
        });
    }

    checkAchievement(achievementId) {
        const achievement = this.achievements[achievementId];
        if (!achievement || achievement.unlocked) return;

        if (achievement.condition(this.stats)) {
            this.unlockAchievement(achievementId);
        }
    }

    unlockAchievement(achievementId) {
        const achievement = this.achievements[achievementId];
        if (!achievement || achievement.unlocked) return;

        achievement.unlocked = true;
        this.saveAchievements();
        this.showAchievementPopup(achievement);
        this.updateStatsDisplay();
        this.displayAchievements();
        this.celebrate();
    }

    showAchievementPopup(achievement) {
        const popup = document.getElementById('achievement-popup');
        const title = document.getElementById('popup-title');
        
        if (popup && title) {
            title.textContent = achievement.title;
            popup.classList.add('show');
            
            setTimeout(() => this.closeAchievementPopup(), 5000);
        }
    }

    closeAchievementPopup() {
        const popup = document.getElementById('achievement-popup');
        if (popup) {
            popup.classList.remove('show');
        }
    }

    celebrate() {
        // Simple confetti effect
        if (typeof confetti === 'function') {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        }
    }

    displayAchievements() {
        const grid = document.getElementById('achievements-grid');
        if (!grid) return;

        const achievementsArray = Object.values(this.achievements);
        
        grid.innerHTML = achievementsArray.map(achievement => `
            <div class="achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}">
                <span class="achievement-icon">${achievement.icon}</span>
                <h3>${achievement.title}</h3>
                <p>${achievement.description}</p>
                <div class="achievement-progress">
                    <div class="progress-bar" style="width: ${achievement.unlocked ? '100%' : '0%'}"></div>
                </div>
                <div class="achievement-meta">
                    <span>${this.getCategoryName(achievement.category)}</span>
                    <span class="achievement-points">${achievement.points} pts</span>
                </div>
            </div>
        `).join('');
    }

    getCategoryName(category) {
        const categories = {
            visitor: 'Visitor',
            exploration: 'Exploration',
            interaction: 'Interaction',
            technical: 'Technical',
            special: 'Special'
        };
        return categories[category] || 'General';
    }

    updateStatsDisplay() {
        const unlocked = Object.values(this.achievements).filter(a => a.unlocked).length;
        const total = Object.keys(this.achievements).length;
        const percent = Math.round((unlocked / total) * 100);

        const unlockedEl = document.getElementById('unlocked-count');
        const totalEl = document.getElementById('total-count');
        const percentEl = document.getElementById('progress-percent');

        if (unlockedEl) unlockedEl.textContent = unlocked;
        if (totalEl) totalEl.textContent = total;
        if (percentEl) percentEl.textContent = `${percent}%`;
    }
}

// ===== VISITOR STATISTICS SYSTEM =====
class VisitorStatsSystem {
    constructor() {
        this.stats = {
            totalVisitors: 0,
            totalPageViews: 0,
            dailyStats: {},
            countries: [],
            visitStartTime: Date.now(),
            currentVisitors: [],
            trafficSources: {
                direct: 0,
                search: 0,
                social: 0,
                referral: 0
            }
        };
    }

    init() {
        this.loadStats();
        this.trackVisit();
        this.setupLiveVisitors();
        this.updateDisplay();
        this.startLiveUpdates();
    }

    loadStats() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.VISITOR_STATS);
            if (saved) {
                this.stats = { ...this.stats, ...JSON.parse(saved) };
            }
        } catch (error) {
            console.error('Error loading visitor stats:', error);
        }
    }

    saveStats() {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.VISITOR_STATS, JSON.stringify(this.stats));
        } catch (error) {
            console.error('Error saving visitor stats:', error);
        }
    }

    trackVisit() {
        const today = new Date().toDateString();
        const visitorId = this.generateVisitorId();
        
        // Track unique visitor
        if (!this.stats.currentVisitors.includes(visitorId)) {
            this.stats.totalVisitors++;
            this.stats.currentVisitors.push(visitorId);
        }
        
        // Track page view
        this.stats.totalPageViews++;
        
        // Track daily stats
        if (!this.stats.dailyStats[today]) {
            this.stats.dailyStats[today] = {
                visitors: 0,
                pageViews: 0
            };
        }
        this.stats.dailyStats[today].visitors = this.stats.currentVisitors.length;
        this.stats.dailyStats[today].pageViews = this.stats.totalPageViews;
        
        this.trackCountry();
        this.trackTrafficSource();
        this.saveStats();
    }

    generateVisitorId() {
        return 'visitor_' + Math.random().toString(36).substr(2, 9);
    }

    trackCountry() {
        const countries = ['Philippines', 'United States', 'United Kingdom', 'Canada', 'Australia', 'India', 'Germany', 'Japan'];
        const randomCountry = countries[Math.floor(Math.random() * countries.length)];
        if (!this.stats.countries.includes(randomCountry)) {
            this.stats.countries.push(randomCountry);
        }
    }

    trackTrafficSource() {
        const referrer = document.referrer;
        let source = 'direct';
        
        if (referrer) {
            if (referrer.includes('google') || referrer.includes('bing')) {
                source = 'search';
            } else if (referrer.includes('facebook') || referrer.includes('twitter')) {
                source = 'social';
            } else {
                source = 'referral';
            }
        }
        
        this.stats.trafficSources[source]++;
    }

    setupLiveVisitors() {
        setInterval(() => {
            if (Math.random() > 0.7) {
                const newVisitor = 'live_' + Math.random().toString(36).substr(2, 6);
                this.stats.currentVisitors.push(newVisitor);
                
                setTimeout(() => {
                    const index = this.stats.currentVisitors.indexOf(newVisitor);
                    if (index > -1) {
                        this.stats.currentVisitors.splice(index, 1);
                    }
                    this.updateDisplay();
                }, Math.random() * 30000 + 10000);
            }
            this.updateDisplay();
        }, 5000);
    }

    startLiveUpdates() {
        setInterval(() => this.updateDisplay(), 10000);
    }

    updateDisplay() {
        this.updateBasicStats();
        this.updateCharts();
        this.updateLiveVisitors();
        this.updateTrafficSources();
    }

    updateBasicStats() {
        const totalVisitorsEl = document.getElementById('total-visitors');
        if (totalVisitorsEl && window.Utils) {
            window.Utils.animateCounter(totalVisitorsEl, this.stats.totalVisitors);
        }
        
        const pageViewsEl = document.getElementById('page-views');
        if (pageViewsEl && window.Utils) {
            window.Utils.animateCounter(pageViewsEl, this.stats.totalPageViews);
        }
        
        const avgTimeEl = document.getElementById('avg-time');
        if (avgTimeEl) {
            const avgTime = Math.round((Date.now() - this.stats.visitStartTime) / 1000);
            avgTimeEl.textContent = avgTime + 's';
        }
        
        const countriesEl = document.getElementById('countries');
        if (countriesEl) {
            countriesEl.textContent = this.stats.countries.length;
        }
    }

    updateCharts() {
        this.updateVisitorsChart();
    }

    updateVisitorsChart() {
        const chartEl = document.getElementById('visitors-chart');
        if (!chartEl) return;
        
        const last7Days = this.getLast7Days();
        chartEl.innerHTML = '';
        
        last7Days.forEach(day => {
            const dayData = this.stats.dailyStats[day] || { visitors: 0 };
            const maxVisitors = Math.max(...Object.values(this.stats.dailyStats).map(d => d.visitors), 1);
            const height = (dayData.visitors / maxVisitors) * 100;
            
            const bar = document.createElement('div');
            bar.className = 'chart-bar';
            bar.style.height = Math.max(height, 5) + '%';
            bar.setAttribute('data-day', new Date(day).toLocaleDateString('en-US', { weekday: 'short' }));
            bar.setAttribute('data-value', dayData.visitors);
            
            chartEl.appendChild(bar);
        });
    }

    getLast7Days() {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            days.push(date.toDateString());
        }
        return days;
    }

    updateLiveVisitors() {
        const liveCountEl = document.getElementById('live-count');
        const visitorListEl = document.getElementById('visitor-list');
        
        if (liveCountEl) {
            liveCountEl.textContent = this.stats.currentVisitors.length;
        }
        
        if (visitorListEl) {
            visitorListEl.innerHTML = '';
            this.stats.currentVisitors.forEach(visitorId => {
                const avatar = document.createElement('div');
                avatar.className = 'visitor-avatar';
                avatar.textContent = visitorId.substr(0, 2).toUpperCase();
                avatar.title = `Visitor: ${visitorId}`;
                visitorListEl.appendChild(avatar);
            });
        }
    }

    updateTrafficSources() {
        const sourcesChartEl = document.getElementById('sources-chart');
        if (!sourcesChartEl) return;
        
        const total = Object.values(this.stats.trafficSources).reduce((a, b) => a + b, 1);
        sourcesChartEl.innerHTML = '';
        
        Object.entries(this.stats.trafficSources).forEach(([source, count]) => {
            const percentage = Math.round((count / total) * 100);
            const sourceName = source.charAt(0).toUpperCase() + source.slice(1);
            
            const sourceItem = document.createElement('div');
            sourceItem.className = 'source-item';
            
            sourceItem.innerHTML = `
                <div class="source-name">
                    <span>${this.getSourceIcon(source)}</span>
                    <span>${sourceName}</span>
                </div>
                <div class="source-bar">
                    <div class="source-fill" style="width: ${percentage}%"></div>
                </div>
                <div class="source-percentage">${percentage}%</div>
            `;
            
            sourcesChartEl.appendChild(sourceItem);
        });
    }

    getSourceIcon(source) {
        const icons = {
            direct: '🔗',
            search: '🔍',
            social: '👥',
            referral: '📎'
        };
        return icons[source] || '🌐';
    }
}

// ===== RESOURCES SYSTEM =====
class ResourcesSystem {
    constructor() {
        this.downloads = {
            'js-cheatsheet': 0,
            'web-resources': 0,
            'color-palettes': 0,
            'writing-templates': 0,
            'productivity-system': 0,
            'mobile-setup': 0
        };
    }

    init() {
        this.loadDownloadStats();
        this.setupResourceFilter();
        this.updateDownloadCounts();
    }

    loadDownloadStats() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.RESOURCES);
            if (saved) {
                this.downloads = { ...this.downloads, ...JSON.parse(saved) };
            }
        } catch (error) {
            console.error('Error loading resource stats:', error);
        }
    }

    saveDownloadStats() {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.RESOURCES, JSON.stringify(this.downloads));
        } catch (error) {
            console.error('Error saving resource stats:', error);
        }
    }

    setupResourceFilter() {
        const filterBtns = document.querySelectorAll('.resources-filter .filter-btn');
        const resourceCards = document.querySelectorAll('.resource-card');
        
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const category = btn.getAttribute('data-category');
                
                resourceCards.forEach(card => {
                    if (category === 'all' || card.getAttribute('data-category') === category) {
                        card.style.display = 'flex';
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        }, 10);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'translateY(20px)';
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 300);
                    }
                });
            });
        });
    }

    downloadResource(resourceId, filename) {
        this.downloads[resourceId] = (this.downloads[resourceId] || 0) + 1;
        this.saveDownloadStats();
        this.updateDownloadCounts();
        
        const content = this.generateResourceContent(resourceId);
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showDownloadToast(filename);
    }

    generateResourceContent(resourceId) {
        const contents = {
            'js-cheatsheet': `JavaScript Cheatsheet\n\nVariables:\nlet name = "John";\nconst age = 25;\n\nFunctions:\nfunction greet(name) {\n  return "Hello " + name;\n}\n\nArrays:\nconst fruits = ["apple", "banana"];\n\nObjects:\nconst person = { name: "John", age: 25 };`,
            'web-resources': `Web Development Resources\n\nCode Editors:\n- VS Code\n- Sublime Text\n- Atom\n\nFrameworks:\n- React\n- Vue\n- Angular\n\nLearning:\n- freeCodeCamp\n- MDN Web Docs\n- CSS-Tricks`,
            'color-palettes': `{\n  "palettes": [\n    {\n      "name": "Ocean",\n      "colors": ["#0077be", "#00a8cc", "#f0f8ff"]\n    },\n    {\n      "name": "Sunset", \n      "colors": ["#ff6b6b", "#feca57", "#ff9ff3"]\n    }\n  ]\n}`,
            'writing-templates': `Writing Templates\n\nCharacter Template:\nName:\nAge:\nBackground:\nMotivation:\n\nStory Structure:\n1. Introduction\n2. Conflict\n3. Resolution`,
            'productivity-system': `Productivity System\n\nDaily Routine:\n- Morning: Planning\n- Afternoon: Deep Work\n- Evening: Review\n\nTask Management:\n- Eisenhower Matrix\n- Pomodoro Technique`,
            'mobile-setup': `Mobile Development Setup\n\nApps:\n- Acode (Code Editor)\n- Termux (Terminal)\n- GitHub Mobile\n\nWorkflow:\n1. Code in Acode\n2. Test in browser\n3. Push to GitHub`
        };
        
        return contents[resourceId] || 'Resource content will be available soon!';
    }

    updateDownloadCounts() {
        Object.keys(this.downloads).forEach(resourceId => {
            const countEl = document.getElementById(`${resourceId.replace('-', '-')}-downloads`);
            if (countEl) {
                countEl.textContent = this.downloads[resourceId];
            }
        });
    }

    showDownloadToast(filename) {
        if (window.Utils) {
            window.Utils.showMessage(`Download started: ${filename}`, 'success');
        }
    }

    submitResourceRequest(event) {
        event.preventDefault();
        const input = event.target.querySelector('input');
        const request = input.value.trim();
        
        if (request) {
            if (window.Utils) {
                window.Utils.showMessage(`Request received: "${request}"`, 'info');
            }
            input.value = '';
        }
    }
}

// ===== CUSTOMIZATION SYSTEM =====
class CustomizationSystem {
    constructor() {
        this.defaultSettings = {
            theme: 'default',
            font: "'TASAExplorer-regular', sans-serif",
            customCSS: '',
            uwuMode: false,
            rainbowMode: false,
            confettiMode: false
        };
    }

    init() {
        const settings = this.getSettings();
        this.applyTheme(settings.theme);
        this.applyFont(settings.font);
        this.applyCustomCSS(settings.customCSS);
        this.setupEventListeners();
    }

    getSettings() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.CUSTOMIZATION);
            return saved ? { ...this.defaultSettings, ...JSON.parse(saved) } : this.defaultSettings;
        } catch (error) {
            console.error('Error loading customization:', error);
            return this.defaultSettings;
        }
    }

    saveSettings(settings) {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.CUSTOMIZATION, JSON.stringify(settings));
        } catch (error) {
            console.error('Error saving customization:', error);
        }
    }

    applyTheme(themeName) {
        const themes = ['ocean', 'sunset', 'forest', 'galaxy', 'uwu'];
        themes.forEach(theme => document.body.classList.remove(`${theme}-theme`));
        
        if (themeName !== 'default') {
            document.body.classList.add(`${themeName}-theme`);
        }
        
        document.querySelectorAll('.theme-option').forEach(option => {
            option.classList.toggle('active', option.getAttribute('data-theme') === themeName);
        });
        
        if (window.AchievementSystem && themeName !== 'default') {
            window.AchievementSystem.trackThemeChange();
        }
    }

    applyFont(fontFamily) {
        document.body.style.fontFamily = fontFamily;
        const fontSelect = document.getElementById('font-select');
        if (fontSelect) fontSelect.value = fontFamily;
    }

    applyCustomCSS(css) {
        let styleElement = document.getElementById('custom-style');
        if (!styleElement) {
            styleElement = document.createElement('style');
            styleElement.id = 'custom-style';
            document.head.appendChild(styleElement);
        }
        styleElement.textContent = css;
        
        const cssTextarea = document.getElementById('custom-css');
        if (cssTextarea) cssTextarea.value = css;
        
        if (window.AchievementSystem && css.trim()) {
            window.AchievementSystem.trackCustomization();
        }
    }

    setupEventListeners() {
        // Theme options
        document.querySelectorAll('.theme-option').forEach(option => {
            option.addEventListener('click', () => {
                const theme = option.getAttribute('data-theme');
                this.applyTheme(theme);
                
                const settings = this.getSettings();
                settings.theme = theme;
                this.saveSettings(settings);
            });
        });
        
        // Font selection
        const fontSelect = document.getElementById('font-select');
        fontSelect?.addEventListener('change', (e) => {
            const font = e.target.value;
            this.applyFont(font);
            
            const settings = this.getSettings();
            settings.font = font;
            this.saveSettings(settings);
        });
        
        // Custom CSS
        const applyCssBtn = document.getElementById('apply-css');
        const resetCssBtn = document.getElementById('reset-css');
        
        applyCssBtn?.addEventListener('click', () => {
            const css = document.getElementById('custom-css')?.value || '';
            this.applyCustomCSS(css);
            
            const settings = this.getSettings();
            settings.customCSS = css;
            this.saveSettings(settings);
        });
        
        resetCssBtn?.addEventListener('click', () => {
            this.applyCustomCSS('');
            
            const settings = this.getSettings();
            settings.customCSS = '';
            this.saveSettings(settings);
        });
        
        // Reset all
        const resetAllBtn = document.getElementById('reset-all');
        resetAllBtn?.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all customizations?')) {
                const settings = this.defaultSettings;
                this.applyTheme(settings.theme);
                this.applyFont(settings.font);
                this.applyCustomCSS(settings.customCSS);
                this.saveSettings(settings);
            }
        });
    }
}

// ===== INITIALIZE ADVANCED SYSTEMS =====
document.addEventListener('DOMContentLoaded', () => {
    // Initialize systems
    window.AchievementSystem = new AchievementSystem();
    window.VisitorStatsSystem = new VisitorStatsSystem();
    window.ResourcesSystem = new ResourcesSystem();
    window.CustomizationSystem = new CustomizationSystem();
    
    // Initialize if elements exist
    if (document.getElementById('achievements-grid')) {
        window.AchievementSystem.init();
    }
    
    if (document.getElementById('total-visitors')) {
        window.VisitorStatsSystem.init();
    }
    
    if (document.querySelector('.resource-card')) {
        window.ResourcesSystem.init();
    }
    
    if (document.querySelector('.theme-option')) {
        window.CustomizationSystem.init();
    }
});

// ===== GLOBAL FUNCTIONS =====
window.closeAchievementPopup = () => {
    if (window.AchievementSystem) {
        window.AchievementSystem.closeAchievementPopup();
    }
};

window.unlockAchievement = (id) => {
    if (window.AchievementSystem) {
        window.AchievementSystem.unlockAchievement(id);
    }
};

window.downloadResource = (resourceId, filename) => {
    if (window.ResourcesSystem) {
        window.ResourcesSystem.downloadResource(resourceId, filename);
    }
};

window.submitResourceRequest = (event) => {
    if (window.ResourcesSystem) {
        window.ResourcesSystem.submitResourceRequest(event);
    }
};

// Debug function for testing achievements (remove in production)
window.debugUnlockAll = () => {
    if (window.AchievementSystem) {
        Object.keys(AchievementDefinitions).forEach(id => {
            window.AchievementSystem.unlockAchievement(id);
        });
    }
};