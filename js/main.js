// Main JavaScript File

document.addEventListener("DOMContentLoaded", () => {
    console.log("FreelanceHub loaded successfully!");
    console.log("Mock data available:", window.appData);

    // ==========================================
    // Person 1: Navigation & Hero Section Logic
    // ==========================================
    let currentMode = 'hiring';

    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');
    const brandLogo = document.getElementById('brand-logo');
    const toggleBtns = document.querySelectorAll('.toggle-btn');
    const searchInput = document.getElementById('hero-search');
    const searchBtn = document.getElementById('btn-search');
    const popularTags = document.querySelectorAll('.popular-tags .tag');
    const modalContainer = document.getElementById('modal-container');

    function getToastContainer() {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container';
            container.setAttribute('aria-live', 'polite');
            document.body.appendChild(container);
        }
        return container;
    }

    // Reusable popup message (toast notification)
    function showPopupMessage(message, type = 'info') {
        const container = getToastContainer();
        const toast = document.createElement('div');
        toast.className = `toast-popup toast-${type}`;
        toast.setAttribute('role', 'status');

        const textSpan = document.createElement('span');
        textSpan.textContent = message;

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'toast-close';
        closeBtn.setAttribute('aria-label', 'Dismiss notification');
        closeBtn.textContent = '×';

        const removeToast = () => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 250);
        };

        closeBtn.addEventListener('click', removeToast);

        toast.appendChild(textSpan);
        toast.appendChild(closeBtn);
        container.appendChild(toast);

        requestAnimationFrame(() => toast.classList.add('show'));
        setTimeout(removeToast, 3200);
    }

    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function closeModal() {
        if (modalContainer) {
            modalContainer.innerHTML = '';
        }
    }

    function openModal(title, bodyHtml) {
        if (!modalContainer) return;

        modalContainer.innerHTML = `
            <div class="p1-modal-backdrop" id="p1-modal-backdrop">
                <div class="p1-modal" role="dialog" aria-modal="true" aria-labelledby="p1-modal-title">
                    <div class="p1-modal-header">
                        <h3 id="p1-modal-title">${title}</h3>
                        <button type="button" class="p1-modal-close" id="p1-modal-close" aria-label="Close modal">×</button>
                    </div>
                    <div class="p1-modal-body">${bodyHtml}</div>
                </div>
            </div>
        `;

        const backdrop = document.getElementById('p1-modal-backdrop');
        const closeBtn = document.getElementById('p1-modal-close');

        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (backdrop) {
            backdrop.addEventListener('click', (e) => {
                if (e.target === backdrop) closeModal();
            });
        }
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    function closeMobileMenu() {
        if (navLinks && navLinks.classList.contains('mobile-active')) {
            navLinks.classList.remove('mobile-active');
            if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
        }
    }

    // Switch between Hiring and Freelancing modes
    function setHeroMode(type, notify = true) {
        currentMode = type === 'freelancing' ? 'freelancing' : 'hiring';

        toggleBtns.forEach((btn) => {
            const isMatch = btn.getAttribute('data-type') === currentMode;
            btn.classList.toggle('active', isMatch);
        });

        if (searchInput) {
            searchInput.placeholder = currentMode === 'hiring'
                ? 'Search skills — React, Figma, Python...'
                : 'Search jobs — Frontend, UI Design...';
        }

        if (searchBtn) {
            searchBtn.textContent = currentMode === 'hiring' ? 'Find Talent' : 'Find Work';
        }

        if (notify) {
            const label = currentMode === 'hiring' ? "I'm Hiring (Find Talent)" : "I'm Freelancing (Find Work)";
            showPopupMessage(`Switched mode to ${label}`, 'info');
        }
    }

    // Execute search against window.appData and open results popup
    function performSearch(rawQuery) {
        const query = rawQuery.trim();
        if (!query) {
            showPopupMessage('Please enter a skill, role, or keyword first.', 'warning');
            if (searchInput) searchInput.focus();
            return;
        }

        const keywords = query
            .toLowerCase()
            .split(/\s+/)
            .filter((word) => word.length > 1 && !['expert', 'dev', 'developer'].includes(word));
        const terms = keywords.length ? keywords : [query.toLowerCase()];

        const freelancers = (window.appData && window.appData.freelancers) || [];
        const categories = (window.appData && window.appData.categories) || [];

        const matchedFreelancers = freelancers.filter((f) => {
            const haystack = `${f.name} ${f.role} ${f.skills.join(' ')} ${f.badge}`.toLowerCase();
            return terms.some((t) => haystack.includes(t));
        });

        const matchedCategories = categories.filter((c) => {
            const haystack = `${c.title} ${c.count}`.toLowerCase();
            return terms.some((t) => haystack.includes(t));
        });

        const totalMatches = matchedFreelancers.length + matchedCategories.length;
        const modeLabel = currentMode === 'hiring' ? 'Talent' : 'Work';
        const safeQuery = escapeHtml(query);

        let resultsHtml = `<p class="p1-search-summary">Showing ${modeLabel} results for <strong>"${safeQuery}"</strong> (${totalMatches} found):</p>`;

        if (totalMatches === 0) {
            resultsHtml += `
                <div class="p1-result-card">
                    <div class="p1-result-info">
                        <h4>No exact matches yet for "${safeQuery}"</h4>
                        <p>Try React, Figma, Web Development, UI/UX Design, Mobile Apps, or Content Writing.</p>
                    </div>
                </div>
            `;
        } else {
            resultsHtml += '<div class="p1-search-results">';
            matchedFreelancers.forEach((f) => {
                resultsHtml += `
                    <div class="p1-result-card">
                        <div class="p1-result-info">
                            <h4>${f.name} — ${f.role}</h4>
                            <p>★ ${f.rating} (${f.reviews} reviews) • ${f.rate} • ${f.skills.join(', ')}</p>
                        </div>
                        <button type="button" class="p1-result-btn" data-action-msg="Invitation sent to ${f.name}!">
                            ${currentMode === 'hiring' ? 'Invite' : 'View Profile'}
                        </button>
                    </div>
                `;
            });
            matchedCategories.forEach((c) => {
                resultsHtml += `
                    <div class="p1-result-card">
                        <div class="p1-result-info">
                            <h4>${c.icon} ${c.title}</h4>
                            <p>${c.count}</p>
                        </div>
                        <button type="button" class="p1-result-btn" data-action-msg="Browsing ${c.title} listings!">
                            Explore
                        </button>
                    </div>
                `;
            });
            resultsHtml += '</div>';
        }

        openModal(`${modeLabel} Search Results`, resultsHtml);
        showPopupMessage(`Found ${totalMatches} result(s) for "${query}"`, totalMatches > 0 ? 'success' : 'info');

        document.querySelectorAll('.p1-result-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const msg = btn.getAttribute('data-action-msg');
                closeModal();
                showPopupMessage(msg, 'success');
            });
        });
    }

    function openAuthModal(mode) {
        const isSignup = mode === 'signup';
        const title = isSignup ? 'Create Free Account' : 'Log In to FreelanceHub';
        const html = `
            <form id="p1-auth-form">
                ${isSignup ? `
                    <div class="p1-form-group">
                        <label for="auth-name">Full Name</label>
                        <input type="text" id="auth-name" placeholder="Enter your full name" required>
                    </div>
                    <div class="p1-form-group">
                        <label for="auth-role">I want to</label>
                        <select id="auth-role">
                            <option value="hiring" ${currentMode === 'hiring' ? 'selected' : ''}>Hire Talent</option>
                            <option value="freelancing" ${currentMode === 'freelancing' ? 'selected' : ''}>Find Freelance Work</option>
                        </select>
                    </div>
                ` : ''}
                <div class="p1-form-group">
                    <label for="auth-email">Email Address</label>
                    <input type="email" id="auth-email" placeholder="you@example.com" required>
                </div>
                <div class="p1-form-group">
                    <label for="auth-password">Password</label>
                    <input type="password" id="auth-password" placeholder="Enter password" required>
                </div>
                <button type="submit" class="p1-submit-btn">${isSignup ? 'Sign Up Free' : 'Log In'}</button>
            </form>
        `;

        openModal(title, html);
        showPopupMessage(isSignup ? 'Opening Sign Up form...' : 'Opening Log In form...', 'info');

        const authForm = document.getElementById('p1-auth-form');
        if (authForm) {
            authForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = document.getElementById('auth-email').value.trim();
                const nameInput = document.getElementById('auth-name');
                const roleInput = document.getElementById('auth-role');

                if (roleInput) {
                    setHeroMode(roleInput.value, false);
                }

                closeModal();
                const displayName = nameInput && nameInput.value.trim() ? nameInput.value.trim() : email;
                showPopupMessage(
                    isSignup ? `Account created! Welcome, ${displayName}.` : `Welcome back, ${displayName}!`,
                    'success'
                );
            });
        }
    }

    function openEnterpriseModal() {
        const html = `
            <p class="p1-search-summary">Scale your organization with dedicated account managers, vetted Indian & global talent, and custom billing.</p>
            <form id="p1-enterprise-form">
                <div class="p1-form-group">
                    <label for="ent-company">Company Name</label>
                    <input type="text" id="ent-company" placeholder="e.g., Acme Technologies" required>
                </div>
                <div class="p1-form-group">
                    <label for="ent-email">Work Email</label>
                    <input type="email" id="ent-email" placeholder="team@company.com" required>
                </div>
                <button type="submit" class="p1-submit-btn">Request Enterprise Demo</button>
            </form>
        `;

        openModal('FreelanceHub Enterprise', html);
        showPopupMessage('Opened Enterprise Solutions', 'info');

        const entForm = document.getElementById('p1-enterprise-form');
        if (entForm) {
            entForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const company = document.getElementById('ent-company').value.trim();
                closeModal();
                showPopupMessage(`Demo request received for ${company}! We'll contact you soon.`, 'success');
            });
        }
    }

    // Mobile Menu Toggle
    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('mobile-active');
            mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
            showPopupMessage(isOpen ? 'Navigation menu opened' : 'Navigation menu closed', 'info');
        });
    }

    // Brand Logo Click
    if (brandLogo) {
        brandLogo.addEventListener('click', (e) => {
            e.preventDefault();
            closeMobileMenu();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            showPopupMessage('Welcome to FreelanceHub!', 'info');
        });
    }

    // Navbar Links
    document.querySelectorAll('[data-nav]').forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-nav');

            document.querySelectorAll('[data-nav]').forEach((item) => item.classList.remove('active-nav'));
            link.classList.add('active-nav');
            closeMobileMenu();

            if (target === 'talent') {
                setHeroMode('hiring', false);
                document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' });
                searchInput?.focus();
                showPopupMessage('Find Talent mode active — search for skilled freelancers!', 'info');
            } else if (target === 'work') {
                setHeroMode('freelancing', false);
                document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' });
                searchInput?.focus();
                showPopupMessage('Find Work mode active — search for freelance projects!', 'info');
            } else if (target === 'why-us') {
                document.getElementById('process-steps')?.scrollIntoView({ behavior: 'smooth' });
                showPopupMessage('Showing how FreelanceHub works!', 'info');
            } else if (target === 'enterprise') {
                openEnterpriseModal();
            }
        });
    });

    // Log In & Sign Up Buttons (Desktop & Mobile)
    document.querySelectorAll('[data-auth]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            closeMobileMenu();
            openAuthModal(btn.getAttribute('data-auth'));
        });
    });

    // Hero Section Toggle (Hiring vs Freelancing)
    toggleBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            setHeroMode(btn.getAttribute('data-type'), true);
        });
    });

    // Hero Search Button & Enter Key
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            performSearch(searchInput ? searchInput.value : '');
        });
    }

    if (searchInput) {
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch(searchInput.value);
            }
        });
    }

    // Popular Skill Tags
    popularTags.forEach((tag) => {
        tag.addEventListener('click', (e) => {
            e.preventDefault();
            const skill = tag.textContent.trim();

            popularTags.forEach((t) => t.classList.remove('active'));
            tag.classList.add('active');

            if (searchInput) {
                searchInput.value = skill;
            }
            performSearch(skill);
        });
    });

    
    // ==========================================
    // Person 2: Categories & Top Talent Render
    // ==========================================
    // TODO: Add function to loop through window.appData.categories and inject HTML
    // TODO: Add function to loop through window.appData.freelancers and inject HTML

    
    // ==========================================
    // Person 3: Process Steps
    // ==========================================
    // TODO: Add expand/collapse accordion logic


    // ==========================================
    // Person 4: Modals
    // ==========================================
    // TODO: Add event listener to footer links to open 'Coming Soon' modal
});
