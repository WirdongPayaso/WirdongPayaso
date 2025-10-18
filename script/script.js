/*
  Cleaned, consolidated site script.
  - Removes duplicate functions and listeners
  - Guards DOM access
  - Preserves public API: openNav, closeNav, toggleTheme, showSection
*/

(() => {
  'use strict';

  // ===== Utils =====
  const utils = {
    escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = String(text ?? '');
      return div.innerHTML;
    }
  };

  // ===== Cached elements =====
  const els = {
    sidebar: document.getElementById('mySidebar'),
    menuToggle: document.querySelector('.menu-toggle'),
    themeToggle: document.querySelector('.theme-toggle'),
    closeBtn: document.querySelector('.close-btn'),
    sections: Array.from(document.querySelectorAll('.section')),
    changelog: document.getElementById('changelog-content'),
    blog: document.getElementById('blog-posts')
  };

  // ===== Menu =====
  function openNav() {
    els.sidebar?.classList.add('open');
    els.menuToggle?.classList.add('hidden');
  }

  function closeNav() {
    els.sidebar?.classList.remove('open');
    els.menuToggle?.classList.remove('hidden');
  }

  function showSection(id) {
    // Close menu (useful for mobile)
    closeNav();

    // Hide all sections
    els.sections.forEach(section => section.classList.remove('active'));

    // Show selected section
    const target = id ? document.getElementById(id) : null;
    target?.classList.add('active');
  }

  // ===== Theme =====
  function applyTheme(theme) {
    const normalized = theme === 'dark' ? 'dark' : 'light';
    document.body.className = normalized;
    if (els.themeToggle) {
      els.themeToggle.textContent = normalized === 'dark' ? '◑' : '◐';
    }
    localStorage.setItem('theme', normalized);
  }

  function toggleTheme() {
    const next = document.body.classList.contains('dark') ? 'light' : 'dark';
    applyTheme(next);
  }

  function initTheme() {
    const saved = localStorage.getItem('theme') || 'light';
    applyTheme(saved);
  }

  // ===== Collapsibles =====
  function initCollapsibles() {
    document.querySelectorAll('.collapsible').forEach(header => {
      header.addEventListener('click', () => {
        const content = header.nextElementSibling?.nextElementSibling;
        if (content && content.classList.contains('section-content')) {
          content.classList.toggle('active');
        }
      });
    });
  }

  // ===== Changelog =====
  async function loadChangelogPosts() {
    const container = els.changelog;
    if (!container) return;
    try {
      const response = await fetch('changelog/changelog.json');
      if (!response.ok) throw new Error('Changelog not found');

      const posts = await response.json();
      if (!Array.isArray(posts) || posts.length === 0) {
        container.innerHTML = '<p><strong>Unfortunately, this one is empty or the developer is modifying this section.</strong></p>';
        return;
      }

      container.innerHTML = '';
      posts.forEach(post => {
        const postEl = document.createElement('div');
        postEl.className = 'changelog-post';

        const title = utils.escapeHtml(post.title);
        const date = utils.escapeHtml(post.date);
        const content = utils.escapeHtml(post.content).replace(/\n/g, '<br>');

        postEl.innerHTML = `
          <h3>${title}</h3>
          <strong>Posted: ${date}</strong>
          <p>${content}</p>
        `;
        container.appendChild(postEl);
      });
    } catch (error) {
      console.error('Failed to load changelog:', error);
      container.innerHTML = '<p style="color:#888;">Temporarily unavailable due to errors.</p>';
    }
  }

  // ===== Blog =====
  async function loadBlogPosts() {
    const container = els.blog;
    if (!container) return;
    try {
      const response = await fetch('blog/blog.json');
      if (!response.ok) throw new Error('Blog not found');

      const posts = await response.json();
      if (!Array.isArray(posts) || posts.length === 0) {
        container.innerHTML = '<p>No posts yet.</p>';
        return;
      }

      container.innerHTML = '';
      posts.forEach(post => {
        const postEl = document.createElement('div');
        postEl.className = 'blog-post';

        const title = utils.escapeHtml(post.title);
        const date = utils.escapeHtml(post.date);
        const content = utils.escapeHtml(post.content).replace(/\n/g, '<br>');

        postEl.innerHTML = `
          <h3>${title}</h3>
          <p class="blog-date">Posted: ${date}</p>
          <div class="blog-content">${content}</div>
        `;
        container.appendChild(postEl);
      });
    } catch (error) {
      console.error('Failed to load blog:', error);
      container.innerHTML = '<p style="color:#888;">Blog temporarily unavailable.</p>';
    }
  }

  // ===== Clock =====
  function updateTime() {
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

    const clockEl = document.querySelector('.time-display');
    const dateEl = document.querySelector('.date-display');
    if (clockEl) clockEl.textContent = timeStr;
    if (dateEl) dateEl.textContent = dateStr;
  }

  // ===== Wiring =====
  function initEvents() {
    els.menuToggle?.addEventListener('click', openNav);
    els.themeToggle?.addEventListener('click', toggleTheme);
    els.closeBtn?.addEventListener('click', closeNav);

    document.querySelectorAll('.sidebar a[data-section]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const sectionId = link.getAttribute('data-section');
        if (sectionId) showSection(sectionId);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initCollapsibles();
    initEvents();

    // Dynamic content
    loadChangelogPosts();
    loadBlogPosts();

    // Clock
    updateTime();
    setInterval(updateTime, 1000);
  });

  // ===== Public API =====
  window.openNav = openNav;
  window.closeNav = closeNav;
  window.toggleTheme = toggleTheme;
  window.showSection = showSection;
})();