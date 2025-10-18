/**
 * Website JavaScript - Clean and Organized Version
 * Maintains all functionality while improving code structure and readability
 */

// ===== CONFIGURATION & CONSTANTS =====
const CONFIG = {
    STORAGE_KEYS: {
        THEME: 'theme',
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
    THEMES: {
        LIGHT: 'light',
        DARK: 'dark'
    },
    SECTIONS: [
        'home', 'about', 'socials', 'contact', 'faqs', 'gallery', 'time',
        'blog', 'tutorials', 'books', 'minigames', 'projects', 'trivias',
        'changelog', 'ai_chatbot', 'guestbook', 'customization', 'achievements'
    ]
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
    showMessage(message, type = 'info', container = document.body, duration = 5000) {
        // Remove existing messages
        const existingMessage = container.querySelector('.message');
        if (existingMessage) existingMessage.remove();

        // Create new message
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: bold;
            z-index: 1000;
            animation: slideInRight 0.3s ease;
            background: ${type === 'error' ? '#f44336' : type === 'success' ? '#4CAF50' : '#2196F3'};
        `;

        container.appendChild(messageDiv);

        // Auto-remove after duration
        setTimeout(() => {
            messageDiv.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => messageDiv.remove(), 300);
        }, duration);
    },

    /**
     * Debounce function calls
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
     * Animate counter from current value to target
     */
    animateCounter(element, targetValue, duration = 1000) {
        const current = parseInt(element.textContent) || 0;
        if (current === targetValue) return;
        
        const increment = (targetValue - current) / (duration / 50);
        let currentValue = current;
        
        const timer = setInterval(() => {
            currentValue += increment;
            
            if ((increment > 0 && currentValue >= targetValue) || 
                (increment < 0 && currentValue <= targetValue)) {
                currentValue = targetValue;
                clearInterval(timer);
            }
            
            element.textContent = Math.floor(currentValue).toLocaleString();
        }, 50);
    },

    /**
     * Get element safely with error handling
     */
    getElement(selector) {
        const element = document.querySelector(selector);
        if (!element) {
            console.warn(`Element not found: ${selector}`);
        }
        return element;
    },

    /**
     * Get elements safely with error handling
     */
    getElements(selector) {
        return document.querySelectorAll(selector);
    }
};

// ===== DOM ELEMENT CACHE =====
const Elements = {
    init() {
        this.sidebar = Utils.getElement('#mySidebar');
        this.menuToggle = Utils.getElement('.menu-toggle');
        this.themeToggle = Utils.getElement('.theme-toggle');
        this.closeBtn = Utils.getElement('.close-btn');
        this.backToTop = Utils.getElement('#backToTop');
        this.sections = Utils.getElements('.section');
    }
};

// ===== APPLICATION STATE =====
const State = {
    currentSection: 'home',
    theme: localStorage.getItem(CONFIG.STORAGE_KEYS.THEME) || CONFIG.THEMES.LIGHT,
    visitedSections: new Set(),
    
    updateCurrentSection(sectionId) {
        this.currentSection = sectionId;
        this.visitedSections.add(sectionId);
    }
};

// ===== MENU MANAGEMENT =====
const MenuManager = {
    open() {
        if (Elements.sidebar) {
            Elements.sidebar.classList.add('open');
            Elements.menuToggle?.classList.add('hidden');
        }
    },

    close() {
        if (Elements.sidebar) {
            Elements.sidebar.classList.remove('open');
            Elements.menuToggle?.classList.remove('hidden');
        }
    },

    toggle() {
        if (Elements.sidebar?.classList.contains('open')) {
            this.close();
        } else {
            this.open();
        }
    }
};

// ===== THEME MANAGEMENT =====
const ThemeManager = {
    toggle() {
        const isDark = document.body.classList.toggle('dark');
        
        if (Elements.themeToggle) {
            Elements.themeToggle.textContent = isDark ? '◑' : '◐';
        }
        
        const newTheme = isDark ? CONFIG.THEMES.DARK : CONFIG.THEMES.LIGHT;
        localStorage.setItem(CONFIG.STORAGE_KEYS.THEME, newTheme);
        State.theme = newTheme;
        
        // Track for achievements if system exists
        if (window.AchievementSystem && isDark) {
            window.AchievementSystem.trackDarkMode();
        }
    },

    init() {
        if (State.theme === CONFIG.THEMES.DARK) {
            document.body.classList.add('dark');
            if (Elements.themeToggle) {
                Elements.themeToggle.textContent = '◑';
            }
        } else {
            document.body.classList.remove('dark');
            if (Elements.themeToggle) {
                Elements.themeToggle.textContent = '◐';
            }
        }
    }
};

// ===== SECTION MANAGEMENT =====
const SectionManager = {
    show(sectionId) {
        // Validate section exists
        const targetSection = document.getElementById(sectionId);
        if (!targetSection) {
            console.warn(`Section ${sectionId} not found`);
            return;
        }

        // Hide all sections
        Elements.sections.forEach(section => {
            section.classList.remove('active');
        });

        // Show target section
        targetSection.classList.add('active');
        State.updateCurrentSection(sectionId);

        // Track section visit for achievements
        if (window.AchievementSystem) {
            window.AchievementSystem.trackSectionVisit(sectionId);
        }

        // Close menu on mobile
        MenuManager.close();
    },

    init() {
        // Set home as active by default
        const homeSection = document.getElementById('home');
        if (homeSection) {
            homeSection.classList.add('active');
            State.updateCurrentSection('home');
        }
    }
};

// ===== COLLAPSIBLE SECTIONS =====
const CollapsibleManager = {
    init() {
        Utils.getElements('.collapsible').forEach(header => {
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
    async loadJSON(url, containerId, templateFunction) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Failed to load ${url}`);
            
            const data = await response.json();
            const container = document.getElementById(containerId);
            
            if (!container) {
                console.warn(`Container ${containerId} not found`);
                return;
            }

            if (data.length === 0) {
                container.innerHTML = '<p>No content available yet.</p>';
                return;
            }

            container.innerHTML = data.map(item => templateFunction(item)).join('');
        } catch (error) {
            console.error(`Error loading ${url}:`, error);
            const container = document.getElementById(containerId);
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
        
        // Time: HH:MM:SS (12-hour format)
        const hours = now.getHours() % 12 || 12;
        const minutes = now.getMinutes().toString().padStart(2, '0');
        const seconds = now.getSeconds().toString().padStart(2, '0');
        const ampm = now.getHours() >= 12 ? 'PM' : 'AM';
        const timeStr = `${hours}:${minutes}:${seconds} ${ampm}`;

        // Date: Weekday, Month Day, Year
        const dateStr = now.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Update DOM
        const clockEl = Utils.getElement('.time-display');
        const dateEl = Utils.getElement('.date-display');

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
        // Back to top button
        window.addEventListener('scroll', () => {
            if (Elements.backToTop) {
                Elements.backToTop.classList.toggle('show', window.scrollY > 300);
            }
        });

        Elements.backToTop?.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        // Smooth scrolling for internal links
        Utils.getElements('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href !== '#') {
                    const target = document.querySelector(href);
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
const ChatBot = {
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
        "It's either a numb digger or a dumb ni- My lawyer advised me to not elaborate further."
    ],

    ask() {
        const input = Utils.getElement('#userQuestion');
        const messages = Utils.getElement('#aiMessages');
        const question = input?.value.trim();

        if (!question || !messages) return;

        // Add user message
        this.addMessage(question, 'user');

        // Generate AI reply
        const reply = this.generateResponse(question);
        setTimeout(() => {
            this.addMessage(reply, 'bot');
            messages.scrollTop = messages.scrollHeight;
            
            // Track for achievements
            if (window.AchievementSystem) {
                window.AchievementSystem.trackAIMessage();
            }
        }, 600);

        // Clear input
        if (input) input.value = '';
    },

    addMessage(text, sender) {
        const messages = Utils.getElement('#aiMessages');
        if (!messages) return;

        const msgDiv = document.createElement('div');
        msgDiv.className = `msg ${sender}`;
        msgDiv.textContent = text;
        messages.appendChild(msgDiv);
    },

    generateResponse(input) {
        const lower = input.toLowerCase();

        // Special responses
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

        // Check for special responses
        for (const [key, response] of Object.entries(specialResponses)) {
            if (lower.includes(key)) {
                return response;
            }
        }

        // Random default response
        return this.responses[Math.floor(Math.random() * this.responses.length)];
    },

    init() {
        const input = Utils.getElement('#userQuestion');
        input?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.ask();
        });
    }
};

// ===== GUESTBOOK SYSTEM =====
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
            Utils.showMessage('Error saving entries. Storage might be full.', 'error');
        }
    },

    displayEntries() {
        const entriesContainer = Utils.getElement('#guestbook-entries');
        const noEntriesMessage = Utils.getElement('#no-entries');
        const entryCount = Utils.getElement('#entry-count');
        
        if (!entriesContainer || !noEntriesMessage || !entryCount) return;

        const entries = this.getEntries();
        
        // Update entry count
        entryCount.textContent = entries.length;
        
        // Clear existing entries
        entriesContainer.innerHTML = '';
        
        if (entries.length === 0) {
            noEntriesMessage.style.display = 'block';
            return;
        }
        
        noEntriesMessage.style.display = 'none';
        
        // Display each entry
        entries.forEach((entry, index) => {
            const entryElement = this.createEntryElement(entry, index);
            entriesContainer.appendChild(entryElement);
        });
    },

    createEntryElement(entry, index) {
        const entryDiv = document.createElement('div');
        entryDiv.className = 'guestbook-entry';
        
        const date = new Date(entry.timestamp);
        const formattedDate = date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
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
        
        // Limit entries
        if (entries.length > CONFIG.LIMITS.MAX_GUESTBOOK_ENTRIES) {
            entries.splice(CONFIG.LIMITS.MAX_GUESTBOOK_ENTRIES);
        }
        
        this.saveEntries(entries);
        this.displayEntries();
        Utils.showMessage('Thank you for signing my guestbook!', 'success');
    },

    likeEntry(index) {
        const entries = this.getEntries();
        if (entries[index]) {
            entries[index].likes = (entries[index].likes || 0) + 1;
            this.saveEntries(entries);
            
            const likesElement = Utils.getElement(`#likes-${index}`);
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
                Utils.showMessage('Entry has been removed due to reports.', 'success');
            } else {
                Utils.showMessage('Entry has been reported. Thank you.', 'success');
            }
            
            this.saveEntries(entries);
            this.displayEntries();
        }
    },

    handleSubmit(event) {
        event.preventDefault();
        
        const nameInput = Utils.getElement('#guest-name');
        const messageInput = Utils.getElement('#guest-message');
        const emailInput = Utils.getElement('#guest-email');
        
        const name = nameInput?.value.trim() || '';
        const message = messageInput?.value.trim() || '';
        const email = emailInput?.value.trim() || '';

        // Validation
        if (!name || !message) {
            Utils.showMessage('Please fill in all required fields.', 'error');
            return;
        }

        if (name.length > CONFIG.LIMITS.MAX_NAME_LENGTH) {
            Utils.showMessage(`Name is too long. Maximum ${CONFIG.LIMITS.MAX_NAME_LENGTH} characters.`, 'error');
            return;
        }

        if (message.length > CONFIG.LIMITS.MAX_MESSAGE_LENGTH) {
            Utils.showMessage(`Message is too long. Maximum ${CONFIG.LIMITS.MAX_MESSAGE_LENGTH} characters.`, 'error');
            return;
        }

        this.addEntry(name, message, email);

        // Reset form
        if (nameInput) nameInput.value = '';
        if (messageInput) messageInput.value = '';
        if (emailInput) emailInput.value = '';
    },

    init() {
        const form = Utils.getElement('#guestbook-form');
        form?.addEventListener('submit', (e) => this.handleSubmit(e));
        this.displayEntries();
    }
};

// ===== GALLERY SYSTEM =====
const Gallery = {
    init() {
        const filterBtns = Utils.getElements('.filter-btn');
        const galleryItems = Utils.getElements('.gallery-item');
        const lightbox = Utils.getElement('#lightbox');
        const lightboxImg = Utils.getElement('#lightbox-img');
        const lightboxTitle = Utils.getElement('#lightbox-title');
        const lightboxDescription = Utils.getElement('#lightbox-description');
        const closeLightbox = Utils.getElement('.close-lightbox');

        // Filter functionality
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

        // Lightbox functionality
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

        // Close lightbox
        closeLightbox?.addEventListener('click', () => {
            if (lightbox) lightbox.style.display = 'none';
        });

        lightbox?.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                lightbox.style.display = 'none';
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (lightbox?.style.display === 'block' && e.key === 'Escape') {
                lightbox.style.display = 'none';
            }
        });
    }
};

// ===== TIMELINE SYSTEM =====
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
        
        // Observe timeline items
        Utils.getElements('.timeline-item').forEach(item => {
            observer.observe(item);
        });
    }
};

// ===== EVENT HANDLERS =====
const EventHandlers = {
    init() {
        // Menu events
        Elements.menuToggle?.addEventListener('click', MenuManager.open);
        Elements.themeToggle?.addEventListener('click', ThemeManager.toggle);
        Elements.closeBtn?.addEventListener('click', MenuManager.close);
        
        // Sidebar navigation
        Utils.getElements('.sidebar a[data-section]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const sectionId = link.getAttribute('data-section');
                SectionManager.show(sectionId);
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'd':
                        e.preventDefault();
                        ThemeManager.toggle();
                        break;
                    case 'm':
                        e.preventDefault();
                        MenuManager.toggle();
                        break;
                }
            }
        });
    }
};

// ===== APPLICATION INITIALIZATION =====
const App = {
    async init() {
        try {
            console.log('Initializing website...');
            
            // Initialize DOM elements cache
            Elements.init();
            
            // Initialize core systems
            ThemeManager.init();
            SectionManager.init();
            CollapsibleManager.init();
            EventHandlers.init();
            
            // Initialize components
            TimeManager.init();
            ScrollManager.init();
            ChatBot.init();
            Guestbook.init();
            Gallery.init();
            Timeline.init();
            
            // Load dynamic content
            await Promise.all([
                ContentLoader.loadChangelog(),
                ContentLoader.loadBlog()
            ]);
            
            console.log('Website initialized successfully!');
        } catch (error) {
            console.error('Error initializing website:', error);
            Utils.showMessage('Some features may not work properly. Please refresh the page.', 'error');
        }
    }
};

// ===== GLOBAL FUNCTIONS (for onclick attributes) =====
window.openNav = MenuManager.open;
window.closeNav = MenuManager.close;
window.toggleTheme = ThemeManager.toggle;
window.showSection = SectionManager.show;
window.askSimpleAI = () => ChatBot.ask();
window.Guestbook = Guestbook;

// Sisyphus game launcher
window.lauchSisyphus = (e) => {
    e.preventDefault();
    Utils.showMessage('Sisyphus Simulator launching...', 'info');
    // Add your Sisyphus game launch logic here
};

// ===== CSS ANIMATIONS =====
const additionalStyles = `
@keyframes slideInRight {
    from { opacity: 0; transform: translateX(100%); }
    to { opacity: 1; transform: translateX(0); }
}

@keyframes slideOutRight {
    from { opacity: 1; transform: translateX(0); }
    to { opacity: 0; transform: translateX(100%); }
}

.message {
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    border-left: 4px solid currentColor;
}
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// ===== START APPLICATION =====
document.addEventListener('DOMContentLoaded', App.init);