document.addEventListener("DOMContentLoaded", () => {
    fetch('assets/data/registre.json')
        .then(response => {
            if (!response.ok) {
                throw new Error("Impossible de charger le fichier registre.json");
            }
            return response.json();
        })
        .then(data => {
            const container = document.getElementById('library-container');
            if (!container) return;
            container.innerHTML = "";

            const { username, repo, branch, images } = data;

            // Grouper par catégorie
            const categoriesMap = {};
            images.forEach(imgObj => {
                const cat = imgObj.category || "Autres";
                if (!categoriesMap[cat]) {
                    categoriesMap[cat] = [];
                }
                categoriesMap[cat].push(imgObj);
            });

            // Générer le DOM
            for (const [categoryName, imgList] of Object.entries(categoriesMap)) {
                const sectionTitle = document.createElement('h2');
                sectionTitle.className = 'section-title';
                sectionTitle.textContent = categoryName;
                container.appendChild(sectionTitle);

                const grid = document.createElement('div');
                grid.className = 'grid';

                imgList.forEach(imgObj => {
                    // imgObj.path contient par exemple "restaurants/thieboudienne-terrasse.jpg"
                    // Depuis index.html à la racine, le chemin direct est correct.
                    const localSrc = imgObj.path;
                    const cdnLink = `https://cdn.jsdelivr.net/gh/${username}/${repo}@${branch}/${imgObj.path}`;

                    const card = document.createElement('div');
                    card.className = 'card';
                    card.innerHTML = `
                        <div class="card-img-wrapper">
                            <img src="${localSrc}" alt="${imgObj.name}" loading="lazy">
                        </div>
                        <div class="card-body">
                            <div class="card-title" title="${imgObj.name}">${imgObj.name}</div>
                            <button class="btn-copy" type="button">Copier le lien CDN</button>
                        </div>
                    `;

                    // Gestion propre de l'événement de copie pour éviter les soucis d'attributs onclick
                    const btnCopy = card.querySelector('.btn-copy');
                    btnCopy.addEventListener('click', () => {
                        copyCdnLink(cdnLink);
                    });

                    grid.appendChild(card);
                });

                container.appendChild(grid);
            }
        })
        .catch(error => {
            console.error('Erreur:', error);
            const container = document.getElementById('library-container');
            if (container) {
                container.innerHTML = `<p style="color: #ff5555; text-align: center;">Erreur de chargement : Vérifie la console (F12) et l'emplacement de ton registre.json.</p>`;
            }
        });
});

function copyCdnLink(url) {
    navigator.clipboard.writeText(url).then(() => {
        let toast = document.getElementById("toast");
        if (toast) {
            toast.className = "show";
            setTimeout(() => { 
                toast.className = toast.className.replace("show", ""); 
            }, 3000);
        }
    }).catch(err => {
        console.error('Erreur lors de la copie: ', err);
    });
}