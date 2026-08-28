document.addEventListener("DOMContentLoaded", () => {
    // Création unique de la structure de la modale dans le DOM
    if (!document.getElementById('preview-modal-root')) {
        const modalContainer = document.createElement('div');
        modalContainer.id = 'preview-modal-root';
        document.body.appendChild(modalContainer);
    }

    // Utilisation de la délégation d'événements sur le conteneur principal
    // Cela fonctionne même si les cartes sont générées après coup par app.js
    const libraryContainer = document.getElementById('library-container');
    
    if (libraryContainer) {
        libraryContainer.addEventListener('click', (e) => {
            // Empêcher l'ouverture si on clique sur le bouton de copie direct de la carte
            if (e.target.tagName === 'BUTTON' || e.target.closest('button')) return;

            // Trouver la carte cliquée
            const card = e.target.closest('.card');
            if (!card) return;

            const imgElement = card.querySelector('.card-img-wrapper img');
            const copyBtn = card.querySelector('.btn-copy');
            
            if (!imgElement || !copyBtn) return;

            // Extraire le lien CDN de l'attribut onclick du bouton de la carte
            const onclickAttr = copyBtn.getAttribute('onclick');
            const match = onclickAttr ? onclickAttr.match(/['"](.*?)['"]/) : null;
            const cdnLink = match ? match[1] : '';
            
            openModal(imgElement.src, imgElement.alt, cdnLink);
        });
    }
});

function openModal(src, alt, cdnLink) {
    const root = document.getElementById('preview-modal-root');
    
    root.innerHTML = `
        <div class="modal-overlay" id="modalOverlay">
            <div class="modal-content">
                <button class="modal-close" id="modalClose">&times;</button>
                <img src="${src}" alt="${alt}" class="modal-img">
                <div class="modal-link-box">
                    <input type="text" class="modal-input" value="${cdnLink}" readonly id="modalLinkInput">
                    <button class="btn-modal-copy" id="modalCopyBtn">Copier</button>
                </div>
            </div>
        </div>
    `;

    // Sélectionner le texte de l'input dès l'ouverture pour faciliter la copie manuelle si besoin
    const input = document.getElementById('modalLinkInput');
    input.focus();
    input.select();

    // Gestion de la copie depuis la modale
    document.getElementById('modalCopyBtn').addEventListener('click', () => {
        input.select();
        navigator.clipboard.writeText(input.value).then(() => {
            const btn = document.getElementById('modalCopyBtn');
            btn.textContent = "Copié !";
            btn.style.backgroundColor = "var(--primary-emerald)";
            btn.style.color = "var(--bg-black)";
            setTimeout(() => {
                btn.textContent = "Copier";
                btn.style.backgroundColor = "transparent";
                btn.style.color = "var(--primary-emerald)";
            }, 2000);
        });
    });

    // Fermeture de la modale
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
        if (e.target.id === 'modalOverlay') closeModal();
    });
}

function closeModal() {
    const root = document.getElementById('preview-modal-root');
    if (root) root.innerHTML = '';
}