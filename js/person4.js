
    // ==========================================
    // Person 4: Footer Modal Logic
    // ==========================================

    const modalContainer = document.getElementById('modal-container');
    const footerLinks = document.querySelectorAll('.footer-link');

    function openComingSoonModal() {
        modalContainer.innerHTML = `
            <div class="modal-overlay" id="coming-soon-overlay">
                <div class="modal-box" role="dialog" aria-modal="true">
                    <h2>Coming Soon 🚀</h2>
                    <p>This feature is currently under development. Stay tuned!</p>
                    <button class="modal-close" id="modal-close">Got it</button>
                </div>
            </div>
        `;

        const closeBtn = document.getElementById('modal-close');
        const overlay = document.getElementById('coming-soon-overlay');

        closeBtn.addEventListener('click', () => {
            modalContainer.innerHTML = '';
        });

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                modalContainer.innerHTML = '';
            }
        });
    }

    footerLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            openComingSoonModal();
        });
    });
