# Cours : callbacks & std::function en C++

Site local (Preact + Tailwind) : 11 leçons, encadrés « À retenir » à recopier,
41 flash cards et 49 exercices. La progression est enregistrée dans le navigateur.

## Lancer le site

```bash
npm install      # une seule fois
npm run dev      # http://localhost:5173
```

`npm run dev` écoute aussi sur le réseau local : sur le téléphone (même Wi-Fi),
ouvrir l'adresse « Network » affichée, par exemple `http://192.168.x.x:5173`.

## Version hors connexion (pour les transports)

```bash
npm run build    # produit dist/index.html, un fichier unique et autonome
```

Copier `dist/index.html` sur le téléphone et l'ouvrir dans le navigateur :
tout fonctionne sans réseau.

## Organisation

- `src/data/lecons.js` : contenu des leçons, encadrés à retenir, exercices
- `src/data/flashcards.js` : flash cards
- `src/components/` : interface
