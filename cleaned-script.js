/**
 * Personal Website - Main JavaScript Module
 * Cleaned and optimized version with improved structure and readability
 */

// ===== CONFIGURATION =====
const CONFIG = {
    STORAGE_KEYS: {
        GUESTBOOK: 'wirdong_guestbook_entries',
        CUSTOMIZATION: 'wirdong_customization',
        ACHIEVEMENTS: 'wirdong_achievements',
        VISITOR_STATS: 'wirdong_visitor_stats',
        RESOURCES: 'wirdong_resources'
    },
    LIMITS: {
        MAX_GUESTBOOK_ENTRIES: 100,
        MAX_NAME_LENGTH: 50,
        MAX_MESSAGE_LENGTH: 500
    },
    TIMING: {
        MESSAGE_DISPLAY_DURATION: 5000,
        ACHIEVEMENT_POPUP_DURATION: 5000,
        COUNTER_ANIMATION_INTERVAL: 50,
        LIVE_UPDATE_INTERVAL: 10000
    }
};

// ===== DOM ELEMENTS CACHE =====
const DOM = {
    elements: {},
    
    init() {
        this.elements = {
            sidebar: document.getElementById('mySidebar'),
            menuToggle: document.querySelector('.menu-toggle'),
            themeToggle: document.querySelector('.theme-toggle'),
            closeBtn: document.querySelector('.close-btn'),
            backToTop: document.getElementById('backToTop'),
            sections: document.querySelectorAll('.section')
        };
    },
    
    getElement(id) {
        return document.getElementById(id);
    },
    
    querySelector(selector) {
        return document.querySelector(selector);
    },
    
    querySelectorAll(selector) {
        return document.querySelectorAll(selector);
    }
};

// ===== STATE MANAGEMENT =====
const State = {
    currentSection: 'home',
    theme: localStorage.getItem('theme') || 'light',
    
    updateSection(sectionId) {
        this.currentSection = sectionId;
    },
    
    updateTheme(theme) {
        this.theme = theme;
        localStorage.setItem('theme', theme);
    }
};

// ===== UTILITY FUNCTIONS =====
const Utils = {
    /**
     * Escape HTML to prevent XSS attacks
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Show temporary message to user
     */
    showMessage(message, type, container) {
        const existingMessage = container.querySelector('.message');
        if (existingMessage) existingMessage.remove();

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = message;

        container.insertBefore(messageDiv, container.firstChild);
        setTimeout(() => messageDiv.remove(), CONFIG.TIMING.MESSAGE_DISPLAY_DURATION);
    },

    /**
     * Debounce function calls to improve performance
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Animate counter with smooth transitions
     */
    animateCounter(element, targetValue) {
        const current = parseInt(element.textContent) || 0;
        if (current === targetValue) return;
        
        const increment = targetValue > current ? 1 : -1;
        let currentValue = current;
        
        const timer = setInterval(() => {
            currentValue += increment;
            element.textContent = currentValue.toLocaleString();
            
            if (currentValue === targetValue) {
                clearInterval(timer);
            }
        }, CONFIG.TIMING.COUNTER_ANIMATION_INTERVAL);
    },

    /**
     * Generate unique ID
     */
    generateId(prefix = 'id') {
        return `${prefix}_${Math.random().toString(36).substr(2, 9)}`;
    },

    /**
     * Format date for display
     */
    formatDate(date, options = {}) {
        const defaultOptions = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(date).toLocaleDateString('en-US', { ...defaultOptions, ...options });
    }
};

// ===== MENU MANAGEMENT =====
const Menu = {
    open() {
        if (DOM.elements.sidebar) {
            DOM.elements.sidebar.classList.add('open');
            DOM.elements.menuToggle?.classList.add('hidden');
        }
    },

    close() {
        if (DOM.elements.sidebar) {
            DOM.elements.sidebar.classList.remove('open');
            DOM.elements.menuToggle?.classList.remove('hidden');
        }
    }
};

// ===== THEME MANAGEMENT =====
const ThemeManager = {
    toggle() {
        document.body.classList.toggle('dark');
        const isDark = document.body.classList.contains('dark');
        
        if (DOM.elements.themeToggle) {
            DOM.elements.themeToggle.textContent = isDark ? '◑' : '◐';
        }
        
        State.updateTheme(isDark ? 'dark' : 'light');
        
        if (window.achievementSystem && isDark) {
            window.achievementSystem.trackDarkMode();
        }
    },

    init() {
        if (State.theme === 'dark') {
            document.body.classList.add('dark');
            if (DOM.elements.themeToggle) {
                DOM.elements.themeToggle.textContent = '◑';
            }
        }
    }
};

// ===== SECTION MANAGEMENT =====
const SectionManager = {
    show(sectionId) {
        const targetSection = DOM.getElement(sectionId);
        if (!targetSection) {
            console.warn(`Section ${sectionId} not found`);
            return;
        }

        // Hide all sections
        DOM.elements.sections.forEach(section => {
            section.classList.remove('active');
        });

        // Show target section
        targetSection.classList.add('active');
        State.updateSection(sectionId);

        if (window.achievementSystem) {
            window.achievementSystem.trackSectionVisit(sectionId);
        }

        Menu.close();
    },

    init() {
        const homeSection = DOM.getElement('home');
        if (homeSection) {
            homeSection.classList.add('active');
        }
    }
};

// ===== COLLAPSIBLE SECTIONS =====
const CollapsibleManager = {
    init() {
        DOM.querySelectorAll('.collapsible').forEach(header => {
            header.addEventListener('click', () => {
                const content = header.nextElementSibling?.nextElementSibling;
                if (content?.classList.contains('section-content')) {
                    content.classList.toggle('active');
                }
            });
        });
    }
};

// ===== CONTENT LOADER =====
const ContentLoader = {
    async loadJSON(url, containerId, template) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Failed to load ${url}`);
            
            const data = await response.json();
            const container = DOM.getElement(containerId);
            
            if (!container) return;

            if (data.length === 0) {
                container.innerHTML = '<p>No content available yet.</p>';
                return;
            }

            container.innerHTML = data.map(item => template(item)).join('');
        } catch (error) {
            console.error(`Error loading ${url}:`, error);
            const container = DOM.getElement(containerId);
            if (container) {
                container.innerHTML = '<p>Content temporarily unavailable.</p>';
            }
        }
    },

    async loadChangelog() {
        const template = (post) => `
            <div class="changelog-post">
                <h3>${Utils.escapeHtml(post.title)}</h3>
                <strong>Posted: ${Utils.escapeHtml(post.date)}</strong>
                <p>${Utils.escapeHtml(post.content).replace(/\n/g, '<br>')}</p>
            </div>
        `;
        await this.loadJSON('changelog/changelog.json', 'changelog-content', template);
    },

    async loadBlog() {
        const template = (post) => `
            <div class="blog-post">
                <h3>${Utils.escapeHtml(post.title)}</h3>
                <p class="blog-date">Posted: ${Utils.escapeHtml(post.date)}</p>
                <div class="blog-content">${Utils.escapeHtml(post.content).replace(/\n/g, '<br>')}</div>
            </div>
        `;
        await this.loadJSON('blog/blog.json', 'blog-posts', template);
    }
};

// ===== TIME MANAGEMENT =====
const TimeManager = {
    update() {
        const now = new Date();
        
        const hours = now.getHours() % 12 || 12;
        const minutes = now.getMinutes().toString().padStart(2, '0');
        const seconds = now.getSeconds().toString().padStart(2, '0');
        const ampm = now.getHours() >= 12 ? 'PM' : 'AM';
        const timeStr = `${hours}:${minutes}:${seconds} ${ampm}`;

        const dateStr = now.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        const clockEl = DOM.querySelector('.time-display');
        const dateEl = DOM.querySelector('.date-display');

        if (clockEl) clockEl.textContent = timeStr;
        if (dateEl) dateEl.textContent = dateStr;
    },

    init() {
        this.update();
        setInterval(() => this.update(), 1000);
    }
};

// ===== SCROLL MANAGEMENT =====
const ScrollManager = {
    init() {
        window.addEventListener('scroll', () => {
            if (DOM.elements.backToTop) {
                DOM.elements.backToTop.classList.toggle('show', window.scrollY > 300);
            }
        });

        DOM.elements.backToTop?.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        DOM.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href !== '#') {
                    const target = DOM.querySelector(href);
                    if (target) {
                        e.preventDefault();
                        target.scrollIntoView({ behavior: 'smooth' });
                    }
                }
            });
        });
    }
};

// ===== AI CHATBOT =====
const Chatbot = {
    responses: [
        "The wise AI chatbot says yes.",
        "The wise AI chatbot says no.",
        "Hard pass on that one.",
        "Tung Tung Tung Tung Tung Tung Tung Tung Tung Sahur",
        "I don't know, but have you tried turning it off and on again?",
        "That's a you problem.",
        "Ask again later. I'm busy beating it.",
        "Yes, but only if you believe in yourself (and also luck).",
        "No, but also yes, depending on the timeline.",
        "The answer lies within… probably in your browser history.",
        "Stop talking to me, I'm busy beating it",
        "It's either a numb digger or a dumb ni- My lawyer adviced me to not elaborate further."
    ],

    ask() {
        const input = DOM.getElement('userQuestion');
        const messages = DOM.getElement('aiMessages');
        const question = input?.value.trim();

        if (!question || !messages) return;

        this.addMessage(question, 'user');

        const reply = this.generateResponse(question);
        setTimeout(() => {
            this.addMessage(reply, 'bot');
            messages.scrollTop = messages.scrollHeight;
            
            if (window.achievementSystem) {
                window.achievementSystem.trackAIMessage();
            }
        }, 600);

        if (input) input.value = '';
    },

    addMessage(text, sender) {
        const messages = DOM.getElement('aiMessages');
        if (!messages) return;

        const msgDiv = document.createElement('div');
        msgDiv.className = `msg ${sender}`;
        msgDiv.textContent = text;
        messages.appendChild(msgDiv);
    },

    generateResponse(input) {
        const lower = input.toLowerCase();

        const specialResponses = {
            'school zone': "Yeah dawg, government is trying to turn us into a sheep by putting school zones.",
            'propaganda': "Yeah dawg, government is trying to turn us into a sheep by putting school zones.",
            'family of four': "The wise AI chatbot says yes.",
            'run into': "The wise AI chatbot says yes.",
            'love': "I don't know, ask Kevin",
            'relationship': "I don't know, ask Kevin",
            'meaning of life': "21.",
            '67': "Steven here🗿🍷. 67 spelt backwards is EEFFOC, which is 41 because until I've had my BARBERSHOP, i don't give GRIPPERS about mangoes 💀Adrian who remembers the Infinity stones? ninja does, which is crazy because the meme is still MASSIVE boi. Yeah, MASSIVE. LOOOOOOOW TAAAPER FADE 😂😂🥀💔💔💀🔥",
            'look under there': "Under where?",
            'haha made you say underwear': "Haha! That's really funny. Now say Home",
            'home': `DOX ALERT!\nIP. 92.28.211.234 \nN: 43.7462 \nW: 12.4893 \nSS Number: 6979191519182016`
        };

        for (const [key, response] of Object.entries(specialResponses)) {
            if (lower.includes(key)) {
                return response;
            }
        }

        return this.responses[Math.floor(Math.random() * this.responses.length)];
    },

    init() {
        const input = DOM.getElement('userQuestion');
        input?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.ask();
        });
    }
};

// ===== GUESTBOOK =====
const Guestbook = {
    getEntries() {
        try {
            const entries = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.GUESTBOOK) || '[]');
            return entries.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        } catch (error) {
            console.error('Error loading guestbook entries:', error);
            return [];
        }
    },

    saveEntries(entries) {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.GUESTBOOK, JSON.stringify(entries));
        } catch (error) {
            console.error('Error saving guestbook entries:', error);
            this.showMessage('Error saving entries. Storage might be full.', 'error');
        }
    },

    displayEntries() {
        const entriesContainer = DOM.getElement('guestbook-entries');
        const noEntriesMessage = DOM.getElement('no-entries');
        const entryCount = DOM.getElement('entry-count');
        
        if (!entriesContainer || !noEntriesMessage || !entryCount) return;

        const entries = this.getEntries();
        
        entryCount.textContent = entries.length;
        entriesContainer.innerHTML = '';
        
        if (entries.length === 0) {
            noEntriesMessage.style.display = 'block';
            return;
        }
        
        noEntriesMessage.style.display = 'none';
        
        entries.forEach((entry, index) => {
            const entryElement = this.createEntryElement(entry, index);
            entriesContainer.appendChild(entryElement);
        });
    },

    createEntryElement(entry, index) {
        const entryDiv = document.createElement('div');
        entryDiv.className = 'guestbook-entry';
        
        const formattedDate = Utils.formatDate(entry.timestamp);
        
        entryDiv.innerHTML = `
            <div class="entry-header">
                <div class="entry-name">${Utils.escapeHtml(entry.name)}</div>
                <div class="entry-date">${formattedDate}</div>
            </div>
            <div class="entry-message">${Utils.escapeHtml(entry.message)}</div>
            <div class="entry-actions">
                <button class="entry-action-btn" onclick="Guestbook.likeEntry(${index})">
                    <i class="fas fa-heart"></i> <span id="likes-${index}">${entry.likes || 0}</span>
                </button>
                <button class="entry-action-btn" onclick="Guestbook.reportEntry(${index})">
                    <i class="fas fa-flag"></i> Report
                </button>
            </div>
        `;
        
        return entryDiv;
    },

    addEntry(name, message, email = '') {
        const entries = this.getEntries();
        
        const newEntry = {
            name: name.trim(),
            message: message.trim(),
            email: email.trim(),
            timestamp: new Date().toISOString(),
            likes: 0,
            reports: 0
        };
        
        entries.unshift(newEntry);
        
        if (entries.length > CONFIG.LIMITS.MAX_GUESTBOOK_ENTRIES) {
            entries.splice(CONFIG.LIMITS.MAX_GUESTBOOK_ENTRIES);
        }
        
        this.saveEntries(entries);
        this.displayEntries();
        this.showMessage('Thank you for signing my guestbook!', 'success');
    },

    likeEntry(index) {
        const entries = this.getEntries();
        if (entries[index]) {
            entries[index].likes = (entries[index].likes || 0) + 1;
            this.saveEntries(entries);
            
            const likesElement = DOM.getElement(`likes-${index}`);
            if (likesElement) {
                likesElement.textContent = entries[index].likes;
            }
        }
    },

    reportEntry(index) {
        const entries = this.getEntries();
        if (entries[index]) {
            entries[index].reports = (entries[index].reports || 0) + 1;
            
            if (entries[index].reports >= 3) {
                entries.splice(index, 1);
                this.showMessage('Entry has been removed due to reports.', 'success');
            } else {
                this.showMessage('Entry has been reported. Thank you.', 'success');
            }
            
            this.saveEntries(entries);
            this.displayEntries();
        }
    },

    showMessage(message, type) {
        const guestbookSection = DOM.getElement('guestbook');
        if (!guestbookSection) return;
        Utils.showMessage(message, type, guestbookSection.querySelector('.container'));
    },

    handleSubmit(event) {
        event.preventDefault();
        
        const nameInput = DOM.getElement('guest-name');
        const messageInput = DOM.getElement('guest-message');
        const emailInput = DOM.getElement('guest-email');
        
        const name = nameInput?.value.trim() || '';
        const message = messageInput?.value.trim() || '';
        const email = emailInput?.value.trim() || '';

        if (!name || !message) {
            this.showMessage('Please fill in all required fields.', 'error');
            return;
        }

        if (name.length > CONFIG.LIMITS.MAX_NAME_LENGTH) {
            this.showMessage(`Name is too long. Maximum ${CONFIG.LIMITS.MAX_NAME_LENGTH} characters.`, 'error');
            return;
        }

        if (message.length > CONFIG.LIMITS.MAX_MESSAGE_LENGTH) {
            this.showMessage(`Message is too long. Maximum ${CONFIG.LIMITS.MAX_MESSAGE_LENGTH} characters.`, 'error');
            return;
        }

        this.addEntry(name, message, email);

        if (nameInput) nameInput.value = '';
        if (messageInput) messageInput.value = '';
        if (emailInput) emailInput.value = '';
    },

    init() {
        const form = DOM.getElement('guestbook-form');
        form?.addEventListener('submit', (e) => this.handleSubmit(e));
        this.displayEntries();
    }
};

// ===== GALLERY =====
const Gallery = {
    init() {
        const filterBtns = DOM.querySelectorAll('.filter-btn');
        const galleryItems = DOM.querySelectorAll('.gallery-item');
        const lightbox = DOM.getElement('lightbox');
        const lightboxImg = DOM.getElement('lightbox-img');
        const lightboxTitle = DOM.getElement('lightbox-title');
        const lightboxDescription = DOM.getElement('lightbox-description');
        const closeLightbox = DOM.querySelector('.close-lightbox');

        this.setupFilters(filterBtns, galleryItems);
        this.setupLightbox(galleryItems, lightbox, lightboxImg, lightboxTitle, lightboxDescription, closeLightbox);
    },

    setupFilters(filterBtns, galleryItems) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const filter = btn.getAttribute('data-filter');
                galleryItems.forEach(item => {
                    const category = item.getAttribute('data-category');
                    const shouldShow = filter === 'all' || category === filter;
                    
                    item.style.display = shouldShow ? 'block' : 'none';
                    if (shouldShow) {
                        setTimeout(() => {
                            item.style.opacity = '1';
                            item.style.transform = 'scale(1)';
                        }, 10);
                    } else {
                        item.style.opacity = '0';
                        item.style.transform = 'scale(0.8)';
                    }
                });
            });
        });
    },

    setupLightbox(galleryItems, lightbox, lightboxImg, lightboxTitle, lightboxDescription, closeLightbox) {
        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                if (!lightbox || !lightboxImg || !lightboxTitle || !lightboxDescription) return;
                
                const img = item.querySelector('img');
                const overlay = item.querySelector('.gallery-overlay');
                
                if (img && overlay) {
                    lightboxImg.src = img.src;
                    lightboxTitle.textContent = overlay.querySelector('h3')?.textContent || '';
                    lightboxDescription.textContent = overlay.querySelector('p')?.textContent || '';
                    lightbox.style.display = 'block';
                }
            });
        });

        closeLightbox?.addEventListener('click', () => {
            if (lightbox) lightbox.style.display = 'none';
        });

        lightbox?.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                lightbox.style.display = 'none';
            }
        });

        document.addEventListener('keydown', (e) => {
            if (lightbox?.style.display === 'block' && e.key === 'Escape') {
                lightbox.style.display = 'none';
            }
        });
    }
};

// ===== TIMELINE =====
const Timeline = {
    init() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('show');
                }
            });
        }, observerOptions);
        
        DOM.querySelectorAll('.timeline-item').forEach(item => {
            observer.observe(item);
        });
    }
};

// ===== CUSTOMIZATION =====
const Customization = {
    defaultSettings: {
        theme: 'default',
        font: "'TASAExplorer-regular', sans-serif",
        customCSS: '',
        uwuMode: false,
        rainbowMode: false,
        confettiMode: false
    },

    getSettings() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.CUSTOMIZATION);
            return saved ? { ...this.defaultSettings, ...JSON.parse(saved) } : this.defaultSettings;
        } catch (error) {
            console.error('Error loading customization:', error);
            return this.defaultSettings;
        }
    },

    saveSettings(settings) {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.CUSTOMIZATION, JSON.stringify(settings));
        } catch (error) {
            console.error('Error saving customization:', error);
        }
    },

    applyTheme(themeName) {
        const themes = ['ocean', 'sunset', 'forest', 'galaxy', 'uwu'];
        themes.forEach(theme => document.body.classList.remove(`${theme}-theme`));
        
        if (themeName !== 'default') {
            document.body.classList.add(`${themeName}-theme`);
        }
        
        DOM.querySelectorAll('.theme-option').forEach(option => {
            option.classList.toggle('active', option.getAttribute('data-theme') === themeName);
        });
        
        if (window.achievementSystem && themeName !== 'default') {
            window.achievementSystem.trackThemeChange();
        }
    },

    applyFont(fontFamily) {
        document.body.style.fontFamily = fontFamily;
        const fontSelect = DOM.getElement('font-select');
        if (fontSelect) fontSelect.value = fontFamily;
    },

    applyCustomCSS(css) {
        let styleElement = DOM.getElement('custom-style');
        if (!styleElement) {
            styleElement = document.createElement('style');
            styleElement.id = 'custom-style';
            document.head.appendChild(styleElement);
        }
        styleElement.textContent = css;
        
        const cssTextarea = DOM.getElement('custom-css');
        if (cssTextarea) cssTextarea.value = css;
        
        if (window.achievementSystem && css.trim()) {
            window.achievementSystem.trackCustomization();
        }
    },

    init() {
        const settings = this.getSettings();
        
        this.applyTheme(settings.theme);
        this.applyFont(settings.font);
        this.applyCustomCSS(settings.customCSS);
        
        this.setupEventListeners();
    },

    setupEventListeners() {
        DOM.querySelectorAll('.theme-option').forEach(option => {
            option.addEventListener('click', () => {
                const theme = option.getAttribute('data-theme');
                this.applyTheme(theme);
                
                const settings = this.getSettings();
                settings.theme = theme;
                this.saveSettings(settings);
            });
        });
        
        const fontSelect = DOM.getElement('font-select');
        fontSelect?.addEventListener('change', (e) => {
            const font = e.target.value;
            this.applyFont(font);
            
            const settings = this.getSettings();
            settings.font = font;
            this.saveSettings(settings);
        });
        
        const applyCssBtn = DOM.getElement('apply-css');
        const resetCssBtn = DOM.getElement('reset-css');
        
        applyCssBtn?.addEventListener('click', () => {
            const css = DOM.getElement('custom-css')?.value || '';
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
        
        const resetAllBtn = DOM.getElement('reset-all');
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
};

// ===== ACHIEVEMENT SYSTEM =====
const AchievementSystem = {
    achievements: {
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
    },

    sections: {
        home: false,
        about: false,
        socials: false,
        contact: false,
        faqs: false,
        gallery: false,
        time: false,
        blog: false,
        tutorials: false,
        books: false,
        minigames: false,
        projects: false,
        trivias: false,
        changelog: false,
        ai_chatbot: false,
        guestbook: false,
        customization: false,
        achievements: false
    },

    stats: {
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
    },

    init() {
        this.loadStats();
        this.loadAchievements();
        this.trackVisit();
        this.setupTracking();
        this.displayAchievements();
        this.updateStatsDisplay();
    },

    loadStats() {
        try {
            const saved = localStorage.getItem('achievement_stats');
            if (saved) {
                this.stats = { ...this.stats, ...JSON.parse(saved) };
            }
            
            const today = new Date().toDateString();
            if (this.stats.last_visit !== today) {
                this.stats.visits++;
                this.stats.last_visit = today;
                this.saveStats();
            }
        } catch (error) {
            console.error('Error loading achievement stats:', error);
        }
    },

    saveStats() {
        try {
            localStorage.setItem('achievement_stats', JSON.stringify(this.stats));
        } catch (error) {
            console.error('Error saving achievement stats:', error);
        }
    },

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
    },

    saveAchievements() {
        try {
            const unlocked = Object.keys(this.achievements).filter(id => 
                this.achievements[id] && this.achievements[id].unlocked
            );
            localStorage.setItem(CONFIG.STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(unlocked));
        } catch (error) {
            console.error('Error saving achievements:', error);
        }
    },

    trackVisit() {
        this.checkAchievement('first_visit');
        this.checkAchievement('frequent_visitor');
        this.checkAchievement('loyal_fan');
    },

    trackSectionVisit(sectionId) {
        if (this.sections[sectionId] === false) {
            this.sections[sectionId] = true;
            this.stats.sections_visited = Object.values(this.sections).filter(visited => visited).length;
            this.saveStats();
            
            this.checkAchievement('explorer');
            this.checkAchievement('completionist');
        }
    },

    trackSocialClick() {
        this.stats.social_clicks++;
        this.saveStats();
        this.checkAchievement('social_butterfly');
    },

    trackBooksViewed() {
        this.stats.books_viewed++;
        this.saveStats();
        this.checkAchievement('bookworm');
    },

    trackGamePlayed() {
        this.stats.games_played++;
        this.saveStats();
        this.checkAchievement('gamer');
    },

    trackDarkMode() {
        this.stats.dark_mode_used = true;
        this.saveStats();
        this.checkAchievement('dark_mode_lover');
    },

    trackThemeChange() {
        this.stats.themes_changed++;
        this.saveStats();
        this.checkAchievement('theme_changer');
    },

    trackCustomization() {
        this.stats.customizations_applied++;
        this.saveStats();
        this.checkAchievement('customizer');
    },

    trackSecretFound() {
        this.stats.secrets_found++;
        this.saveStats();
        this.checkAchievement('secret_finder');
    },

    trackAIMessage() {
        this.stats.ai_messages_sent++;
        this.saveStats();
        this.checkAchievement('chatty');
    },

    setupTracking() {
        DOM.querySelectorAll('.social-link').forEach(link => {
            link.addEventListener('click', () => {
                this.trackSocialClick();
            });
        });

        DOM.querySelectorAll('a[href*="wattpad"]').forEach(link => {
            link.addEventListener('click', () => {
                this.trackBooksViewed();
            });
        });

        DOM.querySelectorAll('a[href*="games/"]').forEach(link => {
            link.addEventListener('click', () => {
                this.trackGamePlayed();
            });
        });
    },

    checkAchievement(achievementId) {
        const achievement = this.achievements[achievementId];
        if (!achievement || achievement.unlocked) return;

        if (achievement.condition(this.stats)) {
            this.unlockAchievement(achievementId);
        }
    },

    unlockAchievement(achievementId) {
        const achievement = this.achievements[achievementId];
        if (!achievement || achievement.unlocked) return;

        achievement.unlocked = true;
        this.saveAchievements();
        this.showAchievementPopup(achievement);
        this.updateStatsDisplay();
        this.displayAchievements();

        this.celebrate();
    },

    showAchievementPopup(achievement) {
        const popup = DOM.getElement('achievement-popup');
        const title = DOM.getElement('popup-title');
        
        if (popup && title) {
            title.textContent = achievement.title;
            popup.classList.add('show');
            
            setTimeout(() => {
                this.closeAchievementPopup();
            }, CONFIG.TIMING.ACHIEVEMENT_POPUP_DURATION);
        }
    },

    closeAchievementPopup() {
        const popup = DOM.getElement('achievement-popup');
        if (popup) {
            popup.classList.remove('show');
        }
    },

    celebrate() {
        if (typeof confetti === 'function') {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        }
    },

    displayAchievements() {
        const grid = DOM.getElement('achievements-grid');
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
    },

    getCategoryName(category) {
        const categories = {
            visitor: 'Visitor',
            exploration: 'Exploration',
            interaction: 'Interaction',
            technical: 'Technical',
            special: 'Special'
        };
        return categories[category] || 'General';
    },

    updateStatsDisplay() {
        const unlocked = Object.values(this.achievements).filter(a => a.unlocked).length;
        const total = Object.keys(this.achievements).length;
        const percent = Math.round((unlocked / total) * 100);

        const unlockedEl = DOM.getElement('unlocked-count');
        const totalEl = DOM.getElement('total-count');
        const percentEl = DOM.getElement('progress-percent');

        if (unlockedEl) unlockedEl.textContent = unlocked;
        if (totalEl) totalEl.textContent = total;
        if (percentEl) percentEl.textContent = `${percent}%`;
    }
};

// ===== VISITOR STATISTICS =====
const VisitorStats = {
    stats: {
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
    },

    init() {
        this.loadStats();
        this.trackVisit();
        this.setupLiveVisitors();
        this.updateDisplay();
        this.startLiveUpdates();
    },

    loadStats() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.VISITOR_STATS);
            if (saved) {
                const data = JSON.parse(saved);
                this.stats = { ...this.stats, ...data };
            }
        } catch (error) {
            console.error('Error loading visitor stats:', error);
        }
    },

    saveStats() {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.VISITOR_STATS, JSON.stringify(this.stats));
        } catch (error) {
            console.error('Error saving visitor stats:', error);
        }
    },

    trackVisit() {
        const today = new Date().toDateString();
        const visitorId = this.generateVisitorId();
        
        if (!this.stats.currentVisitors.includes(visitorId)) {
            this.stats.totalVisitors++;
            this.stats.currentVisitors.push(visitorId);
        }
        
        this.stats.totalPageViews++;
        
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
    },

    generateVisitorId() {
        return 'visitor_' + Math.random().toString(36).substr(2, 9);
    },

    trackCountry() {
        const countries = ['Philippines', 'United States', 'United Kingdom', 'Canada', 'Australia', 'India', 'Germany', 'Japan'];
        const randomCountry = countries[Math.floor(Math.random() * countries.length)];
        if (!this.stats.countries.includes(randomCountry)) {
            this.stats.countries.push(randomCountry);
        }
    },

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
    },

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
    },

    startLiveUpdates() {
        setInterval(() => {
            this.updateDisplay();
        }, CONFIG.TIMING.LIVE_UPDATE_INTERVAL);
    },

    updateDisplay() {
        this.updateBasicStats();
        this.updateCharts();
        this.updateLiveVisitors();
        this.updateTrafficSources();
    },

    updateBasicStats() {
        const totalVisitorsEl = DOM.getElement('total-visitors');
        if (totalVisitorsEl) {
            Utils.animateCounter(totalVisitorsEl, this.stats.totalVisitors);
        }
        
        const pageViewsEl = DOM.getElement('page-views');
        if (pageViewsEl) {
            Utils.animateCounter(pageViewsEl, this.stats.totalPageViews);
        }
        
        const avgTimeEl = DOM.getElement('avg-time');
        if (avgTimeEl) {
            const avgTime = Math.round((Date.now() - this.stats.visitStartTime) / 1000);
            avgTimeEl.textContent = avgTime + 's';
        }
        
        const countriesEl = DOM.getElement('countries');
        if (countriesEl) {
            countriesEl.textContent = this.stats.countries.length;
        }
    },

    updateCharts() {
        this.updateVisitorsChart();
    },

    updateVisitorsChart() {
        const chartEl = DOM.getElement('visitors-chart');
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
    },

    getLast7Days() {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            days.push(date.toDateString());
        }
        return days;
    },

    updateLiveVisitors() {
        const liveCountEl = DOM.getElement('live-count');
        const visitorListEl = DOM.getElement('visitor-list');
        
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
    },

    updateTrafficSources() {
        const sourcesChartEl = DOM.getElement('sources-chart');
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
    },

    getSourceIcon(source) {
        const icons = {
            direct: '🔗',
            search: '🔍',
            social: '👥',
            referral: '📎'
        };
        return icons[source] || '🌐';
    }
};

// ===== RESOURCES SYSTEM =====
const ResourcesSystem = {
    downloads: {
        'js-cheatsheet': 0,
        'web-resources': 0,
        'color-palettes': 0,
        'writing-templates': 0,
        'productivity-system': 0,
        'mobile-setup': 0
    },

    init() {
        this.loadDownloadStats();
        this.setupResourceFilter();
        this.updateDownloadCounts();
    },

    loadDownloadStats() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.RESOURCES);
            if (saved) {
                this.downloads = { ...this.downloads, ...JSON.parse(saved) };
            }
        } catch (error) {
            console.error('Error loading resource stats:', error);
        }
    },

    saveDownloadStats() {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.RESOURCES, JSON.stringify(this.downloads));
        } catch (error) {
            console.error('Error saving resource stats:', error);
        }
    },

    setupResourceFilter() {
        const filterBtns = DOM.querySelectorAll('.resources-filter .filter-btn');
        const resourceCards = DOM.querySelectorAll('.resource-card');
        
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
    },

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
        
        const button = event.target;
        button.classList.add('download-success');
        setTimeout(() => {
            button.classList.remove('download-success');
        }, 500);
        
        this.showDownloadToast(filename);
    },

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
    },

    updateDownloadCounts() {
        Object.keys(this.downloads).forEach(resourceId => {
            const countEl = DOM.getElement(`${resourceId.replace('-', '-')}-downloads`);
            if (countEl) {
                countEl.textContent = this.downloads[resourceId];
            }
        });
    },

    showDownloadToast(filename) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: var(--card-bg);
            color: var(--text-color);
            padding: 15px 20px;
            border-radius: 8px;
            border-left: 4px solid #4CAF50;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideInRight 0.3s ease;
        `;
        
        toast.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 1.2em;">✅</span>
                <div>
                    <div style="font-weight: bold;">Download Started!</div>
                    <div style="font-size: 0.9em; opacity: 0.8;">${filename}</div>
                </div>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    },

    submitResourceRequest(event) {
        event.preventDefault();
        const input = event.target.querySelector('input');
        const request = input.value.trim();
        
        if (request) {
            this.showRequestToast(request);
            input.value = '';
        }
    },

    showRequestToast(request) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: var(--card-bg);
            color: var(--text-color);
            padding: 15px 20px;
            border-radius: 8px;
            border-left: 4px solid var(--link-color);
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideInRight 0.3s ease;
        `;
        
        toast.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 1.2em;">💡</span>
                <div>
                    <div style="font-weight: bold;">Request Received!</div>
                    <div style="font-size: 0.9em; opacity: 0.8;">"${request}"</div>
                </div>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 4000);
    }
};

// ===== STYLES INJECTION =====
const StyleInjector = {
    init() {
        const additionalStyles = `
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(100%);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }

            @keyframes slideOutRight {
                from {
                    opacity: 1;
                    transform: translateX(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(100%);
                }
            }
        `;

        const additionalStyleSheet = document.createElement('style');
        additionalStyleSheet.textContent = additionalStyles;
        document.head.appendChild(additionalStyleSheet);
    }
};

// ===== MAIN APPLICATION =====
const App = {
    init() {
        // Initialize DOM cache
        DOM.init();
        
        // Initialize core systems
        ThemeManager.init();
        SectionManager.init();
        CollapsibleManager.init();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Load dynamic content
        ContentLoader.loadChangelog();
        ContentLoader.loadBlog();
        
        // Initialize all modules
        TimeManager.init();
        ScrollManager.init();
        Chatbot.init();
        Guestbook.init();
        Gallery.init();
        Timeline.init();
        Customization.init();
        
        // Initialize achievement system
        window.achievementSystem = AchievementSystem;
        AchievementSystem.init();
        
        // Initialize other systems
        VisitorStats.init();
        ResourcesSystem.init();
        StyleInjector.init();
        
        console.log('Website initialized successfully!');
    },

    setupEventListeners() {
        // Menu controls
        DOM.elements.menuToggle?.addEventListener('click', Menu.open);
        DOM.elements.themeToggle?.addEventListener('click', ThemeManager.toggle);
        DOM.elements.closeBtn?.addEventListener('click', Menu.close);
        
        // Sidebar navigation
        DOM.querySelectorAll('.sidebar a[data-section]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const sectionId = link.getAttribute('data-section');
                SectionManager.show(sectionId);
            });
        });
    }
};

// ===== GLOBAL EXPORTS =====
// Make functions available globally for onclick attributes
window.openNav = Menu.open;
window.closeNav = Menu.close;
window.toggleTheme = ThemeManager.toggle;
window.showSection = SectionManager.show;
window.askSimpleAI = () => Chatbot.ask();
window.lauchSisyphus = (e) => {
    e.preventDefault();
    alert('Sisyphus Simulator launching...');
};
window.guestbook = Guestbook;
window.closeAchievementPopup = () => AchievementSystem.closeAchievementPopup();
window.unlockAchievement = (id) => AchievementSystem.unlockAchievement(id);
window.downloadResource = (resourceId, filename) => ResourcesSystem.downloadResource(resourceId, filename);
window.submitResourceRequest = (event) => ResourcesSystem.submitResourceRequest(event);

// Debug function for testing achievements (remove in production)
window.debugUnlockAll = () => {
    Object.keys(AchievementSystem.achievements).forEach(id => {
        AchievementSystem.unlockAchievement(id);
    });
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});