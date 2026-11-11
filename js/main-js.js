document.addEventListener('DOMContentLoaded', () => {
    const SUPPORTED_LANGS = ['en', 'es', 'de', 'fr'];

    // 1. Language Resolution (URL ?lang= -> localStorage -> navigator -> 'en')
    function detectInitialLanguage() {
        const params = new URLSearchParams(window.location.search);
        const queryLang = (params.get('lang') || '').toLowerCase().slice(0, 2);
        if (SUPPORTED_LANGS.includes(queryLang)) return queryLang;

        const stored = localStorage.getItem('preferred-language');
        if (stored && SUPPORTED_LANGS.includes(stored)) return stored;

        const browserLang = (navigator.language || 'en').toLowerCase().slice(0, 2);
        return SUPPORTED_LANGS.includes(browserLang) ? browserLang : 'en';
    }

    let currentLang = detectInitialLanguage();

    const langSwitcher = document.getElementById('langSwitcher');
    const languageToggle = document.getElementById('languageToggle');
    const currentLangEl = document.getElementById('currentLang');
    const langOptions = document.querySelectorAll('.lang-option');

    function t(key) {
        return (translations[currentLang] && translations[currentLang][key]) ||
               (translations.en && translations.en[key]) ||
               key;
    }

    function applyLanguage(lang) {
        if (!SUPPORTED_LANGS.includes(lang)) return;
        currentLang = lang;
        localStorage.setItem('preferred-language', lang);
        document.documentElement.lang = lang;

        if (currentLangEl) {
            currentLangEl.textContent = lang.toUpperCase();
        }

        langOptions.forEach((opt) => {
            const isActive = opt.dataset.lang === lang;
            opt.classList.toggle('active', isActive);
            opt.setAttribute('aria-selected', String(isActive));
        });

        document.title = t('meta-title');
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) metaDesc.setAttribute('content', t('meta-description'));

        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.getAttribute('data-i18n');
            const value = t(key);
            if (value) el.textContent = value;
        });

        updateProjectCounter();
        if (typeof window.refreshCertificateModal === 'function') {
            window.refreshCertificateModal();
        }
    }

    if (languageToggle && langSwitcher) {
        languageToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = langSwitcher.classList.toggle('open');
            languageToggle.setAttribute('aria-expanded', String(isOpen));
        });

        langOptions.forEach((btn) => {
            btn.addEventListener('click', () => {
                applyLanguage(btn.dataset.lang);
                langSwitcher.classList.remove('open');
                languageToggle.setAttribute('aria-expanded', 'false');
            });
        });

        document.addEventListener('click', (e) => {
            if (!langSwitcher.contains(e.target)) {
                langSwitcher.classList.remove('open');
                languageToggle.setAttribute('aria-expanded', 'false');
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && langSwitcher.classList.contains('open')) {
                langSwitcher.classList.remove('open');
                languageToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // 2. Mobile Menu Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    function closeMobileMenu() {
        document.body.classList.remove('mobile-menu-open');
        if (navLinks) navLinks.classList.remove('show');
        if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
    }

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            const open = !navLinks.classList.contains('show');
            document.body.classList.toggle('mobile-menu-open', open);
            navLinks.classList.toggle('show', open);
            mobileMenuBtn.setAttribute('aria-expanded', String(open));
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
                closeMobileMenu();
            }
        });
    });

    // 3. Interactive Hero Console Tabs
    const consoleTabs = document.querySelectorAll('.console-tab');
    const consolePanels = document.querySelectorAll('.console-panel');

    consoleTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;
            consoleTabs.forEach((btn) => {
                const active = btn.dataset.tab === target;
                btn.classList.toggle('active', active);
                btn.setAttribute('aria-selected', String(active));
            });
            consolePanels.forEach((panel) => {
                panel.classList.toggle('active', panel.dataset.panel === target);
            });
        });
    });

    // 4. Project Category Filtering
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    const projectsCountEl = document.getElementById('projectsCount');
    let activeFilter = 'all';

    function updateProjectCounter() {
        if (!projectsCountEl) return;
        let visible = 0;
        projectCards.forEach((card) => {
            if (!card.classList.contains('is-hidden')) visible++;
        });
        projectsCountEl.textContent = `${t('projects-showing')} ${visible} / ${projectCards.length}`;
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            activeFilter = btn.dataset.filter;
            filterButtons.forEach((b) => b.classList.toggle('active', b === btn));

            projectCards.forEach((card) => {
                const categories = (card.dataset.category || '').split(/\s+/);
                const matches = activeFilter === 'all' || categories.includes(activeFilter);
                card.classList.toggle('is-hidden', !matches);
                if (matches) {
                    card.classList.add('active');
                }
            });

            updateProjectCounter();
        });
    });

    // 5. Cursor Spotlight Effect on Glass Cards
    document.querySelectorAll('.spotlight-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
            card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        }, { passive: true });
    });

    // 6. Scroll Reveal + Scroll Progress + Active Nav Highlight
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

        revealEls.forEach((el) => revealObserver.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('active'));
    }

    const navbar = document.querySelector('.navbar');
    const scrollProgress = document.getElementById('scrollProgress');
    const backToTop = document.getElementById('backToTop');
    const navAnchors = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');
    let lastScrollY = window.scrollY;
    let ticking = false;

    function onScroll() {
        const currentY = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (scrollProgress && maxScroll > 0) {
            scrollProgress.style.width = `${Math.min(100, (currentY / maxScroll) * 100)}%`;
        }

        if (navbar) {
            if (currentY > lastScrollY && currentY > 140 && !document.body.classList.contains('mobile-menu-open')) {
                navbar.classList.add('navbar-hidden');
            } else {
                navbar.classList.remove('navbar-hidden');
            }
        }

        if (backToTop) {
            backToTop.classList.toggle('visible', currentY > 520);
        }

        let currentSection = '';
        sections.forEach((sec) => {
            const top = sec.offsetTop - 130;
            if (currentY >= top) {
                currentSection = sec.id;
            }
        });

        navAnchors.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentSection}`);
        });

        lastScrollY = currentY;
        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 7. Profile Avatar Switcher
    const switchBtn = document.querySelector('.switch-image-btn');
    if (switchBtn) {
        switchBtn.addEventListener('click', () => {
            document.querySelectorAll('.profile-img').forEach((img) => {
                img.classList.toggle('active');
            });
        });
    }

    // 8. Copy Email + Toast Notification
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const toastEl = document.getElementById('toast');
    let toastTimer = null;

    function showToast(msg) {
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('show');
        }, 2500);
    }

    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', async () => {
            const email = copyEmailBtn.dataset.email || 'sdksdk.thimble195@aleeas.com';
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(email);
                } else {
                    const tmp = document.createElement('textarea');
                    tmp.value = email;
                    tmp.style.position = 'fixed';
                    tmp.style.opacity = '0';
                    document.body.appendChild(tmp);
                    tmp.select();
                    document.execCommand('copy');
                    tmp.remove();
                }
                showToast(t('contact-copied'));
            } catch {
                showToast(email);
            }
        });
    }

    // 9. Footer Year & Initial Render
    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    applyLanguage(currentLang);
    onScroll();
});
