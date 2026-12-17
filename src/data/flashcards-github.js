// Flash cards GitHub : gestion de plusieurs comptes (SSH, identité Git) et GitHub Pages.
//
// Champs d'une carte :
//   recto   question (`code` et **gras** autorisés)
//   verso   réponse principale
//   liste   puces facultatives
//   table   { entetes, lignes } facultatif
//   code    bloc de code facultatif, `lang` : 'bash' | 'yaml' | 'js' | 'texte'
//   apres   texte facultatif affiché après le code
//
// Exemples avec deux comptes fictifs :
//   alice-pro   (compte principal, clé ~/.ssh/id_rsa)
//   alice-perso (deuxième compte,  clé ~/.ssh/id_ed25519)

const c = String.raw;

export const themesGithub = [
  { id: 'comptes', titre: 'Plusieurs comptes GitHub (SSH, identité Git)' },
  { id: 'pages', titre: 'GitHub Pages' },
];

export const cartesGithub = [
  // ------------------------------------------------------------ comptes
  {
    id: 'gh01', theme: 'comptes',
    recto: 'Comment GitHub sait-il quel compte effectue un push en SSH ?',
    verso: "Grâce à la **clé SSH présentée** à la connexion. L'URL du dépôt ne sert pas à identifier l'utilisateur : elle désigne seulement le dépôt visé.",
    apres: "Exemple : avec `git push` vers `git@github.com:alice-perso/site.git`, si SSH présente la clé de `alice-pro`, GitHub te considère comme `alice-pro`, même si l'URL contient `alice-perso`.",
  },
  {
    id: 'gh02', theme: 'comptes',
    recto: 'Pourquoi un push vers son 2e compte peut-il être refusé alors que la bonne clé est bien enregistrée sur GitHub ?',
    verso: "L'agent SSH propose ses clés **dans l'ordre**. Si la clé du compte 1 passe en premier, GitHub l'accepte et t'identifie comme le compte 1. Il ne demande jamais la clé suivante. Le compte 1 n'ayant pas de droits sur le dépôt du compte 2, le push est refusé. Message typique :",
    lang: 'texte',
    code: c`ERROR: Permission to alice-perso/site.git denied to alice-pro.
fatal: Could not read from remote repository.`,
    apres: 'Le nom après `denied to` révèle le compte réellement utilisé.',
  },
  {
    id: 'gh03', theme: 'comptes',
    recto: 'Comment savoir quel compte GitHub une connexion SSH authentifie ?',
    verso: 'Avec `ssh -T` (`-T` signifie sans terminal : on teste seulement l\'authentification).',
    lang: 'bash',
    code: c`$ ssh -T git@github.com
Hi alice-pro! You've successfully authenticated, but GitHub does not provide shell access.`,
    apres: 'Le nom après `Hi` est le compte reconnu. Le message « does not provide shell access » est normal.',
  },
  {
    id: 'gh04', theme: 'comptes',
    recto: "Comment tester une clé SSH précise sur GitHub, sans que l'agent en propose une autre ?",
    verso: 'En imposant la clé et en interdisant les autres :',
    lang: 'bash',
    code: c`ssh -T -o IdentitiesOnly=yes -i ~/.ssh/id_ed25519 git@github.com`,
    liste: ['`-i` : la clé à utiliser.', '`-o IdentitiesOnly=yes` : n\'essayer que celle-là.'],
    apres: 'Réponse attendue : `Hi alice-perso! …`',
  },
  {
    id: 'gh05', theme: 'comptes',
    recto: "Comment lister les clés chargées dans l'agent SSH, et dans quel ordre ?",
    verso: "Avec `ssh-add -l`. L'ordre affiché est celui dans lequel les clés sont proposées aux serveurs.",
    lang: 'texte',
    code: c`$ ssh-add -l
4096 SHA256:FaXc… alice@pc-bureau (RSA)          ← proposée en 1er
256  SHA256:8LQC… alice.perso@mail.com (ED25519)`,
  },
  {
    id: 'gh06', theme: 'comptes',
    recto: "Comment afficher l'empreinte et le commentaire d'une clé publique, pour savoir à quoi elle sert ?",
    verso: 'Avec `ssh-keygen -lf <fichier.pub>` :',
    lang: 'texte',
    code: c`$ ssh-keygen -lf ~/.ssh/id_ed25519.pub
256 SHA256:8LQC… alice.perso@mail.com (ED25519)`,
    apres: "L'empreinte `SHA256:…` peut être comparée à celle affichée dans GitHub → Settings → SSH and GPG keys.",
  },
  {
    id: 'gh07', theme: 'comptes',
    recto: "Qu'est-ce qu'un alias d'hôte SSH, et à quoi sert-il avec plusieurs comptes GitHub ?",
    verso: 'Un **nom inventé**, défini dans `~/.ssh/config`, qui pointe vers un vrai serveur avec des réglages propres (clé, port, utilisateur…). Avec plusieurs comptes, on crée un alias par compte, et chaque alias utilise sa propre clé.',
    apres: 'Exemple : `github-perso` → `github.com` avec la clé `id_ed25519`.',
  },
  {
    id: 'gh08', theme: 'comptes',
    recto: 'Écrire dans `~/.ssh/config` un alias `github-perso` qui utilise uniquement la clé `~/.ssh/id_ed25519`',
    verso: 'Dans `~/.ssh/config` :',
    lang: 'texte',
    code: c`Host github-perso
    HostName github.com
    User git
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes`,
    liste: [
      '`Host` : le nom de l\'alias, celui qu\'on écrira dans les URL.',
      '`HostName` : le vrai serveur.',
      '`User git` : sur GitHub, l\'utilisateur SSH est toujours `git`.',
      '`IdentityFile` : la clé privée à utiliser.',
      '`IdentitiesOnly yes` : n\'utiliser que cette clé.',
    ],
  },
  {
    id: 'gh09', theme: 'comptes',
    recto: "Que se passe-t-il si on oublie `IdentitiesOnly yes` dans l'alias ?",
    verso: "SSH propose **d'abord les clés de l'agent**, puis seulement la clé de `IdentityFile`. Si la clé du compte 1 est dans l'agent, elle passe en premier : on retombe sur le mauvais compte.",
    apres: 'Vérification : `ssh -T git@github-perso` répond `Hi alice-pro!` au lieu de `Hi alice-perso!`.',
  },
  {
    id: 'gh10', theme: 'comptes',
    recto: 'Comment vérifier qu\'un alias SSH `github-perso` fonctionne ?',
    verso: "On écrit l'**alias** à la place de `github.com` :",
    lang: 'bash',
    code: c`$ ssh -T git@github-perso
Hi alice-perso! You've successfully authenticated, but GitHub does not provide shell access.`,
    apres: "Si un autre compte s'affiche, l'alias est mal écrit ou `IdentitiesOnly yes` manque.",
  },
  {
    id: 'gh11', theme: 'comptes',
    recto: "Comment faire utiliser l'alias `github-perso` à un dépôt déjà cloné ?",
    verso: "En remplaçant `github.com` par l'alias dans l'URL du remote :",
    lang: 'bash',
    code: c`# avant : git@github.com:alice-perso/site.git
git remote set-url origin git@github-perso:alice-perso/site.git`,
    apres: 'La partie `alice-perso/site.git` (compte/dépôt) ne change pas.',
  },
  {
    id: 'gh12', theme: 'comptes',
    recto: "Comment afficher et vérifier l'URL distante d'un dépôt ?",
    verso: 'Avec `git remote -v` :',
    lang: 'texte',
    code: c`$ git remote -v
origin  git@github-perso:alice-perso/site.git (fetch)
origin  git@github-perso:alice-perso/site.git (push)`,
    apres: "`fetch` est l'URL de récupération, `push` celle d'envoi. Elles sont normalement identiques.",
  },
  {
    id: 'gh13', theme: 'comptes',
    recto: 'Comment cloner directement un dépôt avec le bon compte, grâce à un alias SSH ?',
    verso: "On remplace `github.com` par l'alias dans l'URL de clonage copiée depuis GitHub :",
    lang: 'bash',
    code: c`# URL donnée par GitHub :  git@github.com:alice-perso/notes.git
git clone git@github-perso:alice-perso/notes.git`,
  },
  {
    id: 'gh14', theme: 'comptes',
    recto: 'Avec un alias `github-perso` défini, quel compte utilisent les dépôts dont l\'URL contient encore `github.com` ?',
    verso: "Le comportement par défaut : la première clé de l'agent, donc le compte principal. Les deux cohabitent sans conflit.",
    table: {
      entetes: ['URL', 'Compte'],
      lignes: [
        ['`git@github.com:…`', 'alice-pro (défaut)'],
        ['`git@github-perso:…`', 'alice-perso'],
      ],
    },
  },
  {
    id: 'gh15', theme: 'comptes',
    recto: "Quelle différence entre l'authentification SSH et l'auteur d'un commit ?",
    verso: 'Ce sont deux identités indépendantes.',
    liste: [
      '**Clé SSH** : décide **qui a le droit de pousser**. Elle se règle dans `~/.ssh/config`.',
      '**`user.name` / `user.email`** : décident **qui apparaît comme auteur** dans l\'historique. Ils se règlent avec `git config`.',
    ],
    apres: "Exemple : on peut pousser avec la clé de `alice-perso` des commits signés `Alice Pro <alice@entreprise.com>`. L'alias SSH ne change pas l'auteur.",
  },
  {
    id: 'gh16', theme: 'comptes',
    recto: 'Différence entre `git config user.email` et `git config --global user.email` ?',
    verso: 'Le réglage local **l\'emporte** sur le global.',
    liste: [
      '**sans `--global`** : réglage du **dépôt courant** uniquement, stocké dans `.git/config`.',
      '**avec `--global`** : réglage par défaut de **tous les dépôts**, stocké dans `~/.gitconfig`.',
    ],
    lang: 'bash',
    code: c`git config --global user.email alice@entreprise.com   # pour tous les dépôts
git config user.email alice.perso@mail.com            # ce dépôt seulement`,
  },
  {
    id: 'gh17', theme: 'comptes',
    recto: "Comment voir quelle identité Git s'applique dans un dépôt, et d'où vient le réglage ?",
    verso: "Avec l'option `--show-origin` :",
    lang: 'texte',
    code: c`$ git config --show-origin user.email
file:.git/config   alice.perso@mail.com`,
    apres: "`--show-origin` indique le fichier d'origine : `.git/config` pour un réglage local, `~/.gitconfig` pour un réglage global.",
  },
  {
    id: 'gh18', theme: 'comptes',
    recto: "Comment éviter d'exposer sa vraie adresse e-mail dans les commits d'un dépôt public ?",
    verso: "Utiliser l'adresse **noreply** fournie par GitHub (Settings → Emails, case « Keep my email addresses private ») :",
    lang: 'bash',
    code: c`git config user.email "12345678+alice-perso@users.noreply.github.com"`,
    apres: "GitHub relie quand même les commits à ton compte, mais l'adresse affichée ne mène à aucune boîte mail.",
  },
  {
    id: 'gh19', theme: 'comptes',
    recto: "Comment corriger l'auteur du **dernier** commit après avoir changé `user.name` ou `user.email` ?",
    verso: 'Avec `--amend` :',
    lang: 'bash',
    code: c`git commit --amend --reset-author --no-edit`,
    liste: [
      '`--amend` : refait le dernier commit.',
      "`--reset-author` : applique l'identité actuelle.",
      '`--no-edit` : garde le même message.',
    ],
    apres: '⚠ À faire **avant** le push. Après un push, il faudrait forcer (`git push --force`).',
  },
  {
    id: 'gh20', theme: 'comptes',
    recto: "Comment vérifier l'auteur des derniers commits ?",
    verso: 'Avec un format personnalisé de `git log` :',
    lang: 'texte',
    code: c`$ git log -3 --format='%h %an <%ae>'
164ff34 alice-perso <12345678+alice-perso@users.noreply.github.com>`,
    apres: "`%h` = hash court, `%an` = nom de l'auteur, `%ae` = e-mail de l'auteur.",
  },
  {
    id: 'gh21', theme: 'comptes',
    recto: 'Check-list pour un nouveau dépôt sur son 2e compte GitHub',
    verso: 'Dans l\'ordre :',
    liste: [
      "Cloner avec l'alias : `git clone git@github-perso:alice-perso/projet.git`",
      "Régler l'auteur dans le dépôt : `git config user.name \"alice-perso\"`",
      "Puis l'e-mail : `git config user.email \"…@users.noreply.github.com\"`",
      'Vérifier : `git remote -v` et `git config user.email`',
    ],
  },

  // ------------------------------------------------------------ pages
  {
    id: 'gh22', theme: 'pages',
    recto: "Qu'est-ce que GitHub Pages ?",
    verso: 'Un hébergement gratuit de **sites statiques**, servi en HTTPS depuis un dépôt GitHub. Un site statique se compose de fichiers HTML, CSS et JS envoyés tels quels au navigateur, **sans code serveur ni base de données**.',
    liste: [
      'Possible : un cours, une documentation, un portfolio, une application Preact ou React.',
      'Impossible : une API Node, PHP, un site avec base de données.',
    ],
  },
  {
    id: 'gh23', theme: 'pages',
    recto: "Quelles sont les adresses d'un site GitHub Pages ?",
    verso: 'Deux cas :',
    liste: [
      '**Site de projet** (n\'importe quel dépôt) : `https://<compte>.github.io/<depot>/`. Exemple : `https://alice-perso.github.io/cours-cpp/`',
      '**Site personnel** (dépôt nommé exactement `<compte>.github.io`) : `https://<compte>.github.io/`',
    ],
  },
  {
    id: 'gh24', theme: 'pages',
    recto: 'Quand GitHub Pages et GitHub Actions sont-ils gratuits ?',
    verso: 'Pour les dépôts publics :',
    liste: [
      '**Pages** : gratuit pour un dépôt **public** avec un compte gratuit. Un dépôt privé nécessite un abonnement payant.',
      '**Actions** : minutes illimitées pour les dépôts **publics**, sur les machines standard (`ubuntu-latest`). Les dépôts privés ont un quota mensuel.',
    ],
  },
  {
    id: 'gh25', theme: 'pages',
    recto: "Principales limites d'un site GitHub Pages ?",
    verso: 'Trois limites principales :',
    liste: [
      'Site publié : **1 Go** maximum.',
      'Bande passante : environ **100 Go par mois** (limite souple).',
      "**Pas d'usage commercial** : pas de boutique, pas de SaaS.",
    ],
    apres: 'Ordre de grandeur : le cours C++ en un seul fichier pèse 155 Ko, soit plus de 600 000 visites par mois avant d\'atteindre la limite de bande passante.',
  },
  {
    id: 'gh26', theme: 'pages',
    recto: 'Les 2 modes de publication de GitHub Pages (Settings → Pages → Source) ?',
    verso: 'Le choix se fait dans le menu **Source** :',
    liste: [
      "**Deploy from a branch** : publie les fichiers d'une branche **tels quels**, sans étape de construction. Exemple : un dépôt contenant directement `index.html` et `style.css`.",
      '**GitHub Actions** : lance un **workflow** qui construit le site (`npm run build`…), puis publie le résultat. Exemple : un projet Vite ou Preact.',
    ],
  },
  {
    id: 'gh27', theme: 'pages',
    recto: 'Quel mode de publication choisir pour un projet Vite, React ou Preact, et pourquoi ?',
    verso: '**GitHub Actions**. Le code source (`.jsx`, imports npm, Tailwind) doit d\'abord être **compilé** par `npm run build`, qui produit le dossier `dist/`. Seul ce dossier est un site utilisable par le navigateur.',
  },
  {
    id: 'gh28', theme: 'pages',
    recto: 'Symptôme : le site Pages s\'affiche, mais la page est **blanche**. Le HTML servi contient `<script src="/src/main.jsx">`. Cause ?',
    verso: "La Source est sur **Deploy from a branch** : GitHub publie l'`index.html` **de développement** au lieu du site construit. Le navigateur ne sait pas exécuter `main.jsx`.",
    apres: 'Correction : Settings → Pages → Source → **GitHub Actions**, puis relancer un déploiement.',
  },
  {
    id: 'gh29', theme: 'pages',
    recto: 'Où se trouve un workflow GitHub Actions, et quand se déclenche-t-il ?',
    verso: 'Dans le dépôt, sous `.github/workflows/` (un fichier `.yml` par workflow). Le déclencheur est défini par `on:`.',
    lang: 'yaml',
    code: c`on:
  push:
    branches: [main]    # à chaque push sur main
  workflow_dispatch:    # + un bouton "Run workflow" dans l'onglet Actions`,
  },
  {
    id: 'gh30', theme: 'pages',
    recto: "Les étapes d'un workflow de déploiement GitHub Pages pour un projet Vite",
    verso: 'Six étapes, de la récupération du code à la publication :',
    lang: 'yaml',
    code: c`steps:
  - uses: actions/checkout@v7            # 1. récupère le code
  - uses: actions/setup-node@v7          # 2. installe Node
    with: { node-version: 22, cache: npm }
  - run: npm ci                          # 3. installe les dépendances
  - run: npm run build                   # 4. produit dist/
  - uses: actions/upload-pages-artifact@v5
    with: { path: dist }                 # 5. emballe dist/ (artefact "github-pages")
  - id: deployment
    uses: actions/deploy-pages@v5        # 6. publie l'artefact`,
  },
  {
    id: 'gh31', theme: 'pages',
    recto: 'Quelles permissions un workflow doit-il avoir pour publier sur GitHub Pages ?',
    verso: 'Dans le workflow :',
    lang: 'yaml',
    code: c`permissions:
  contents: read    # lire le code du dépôt
  pages: write      # publier sur Pages
  id-token: write   # prouver à Pages que la demande vient bien de ce workflow`,
    apres: "Sans `pages: write` et `id-token: write`, l'étape `deploy-pages` échoue.",
  },
  {
    id: 'gh32', theme: 'pages',
    recto: 'Différence entre `npm ci` et `npm install` dans un workflow ?',
    verso: "`npm ci` est l'outil pour la CI, `npm install` celui du développement.",
    liste: [
      "**`npm ci`** : installe **exactement** les versions de `package-lock.json`, part d'un `node_modules` vide, et échoue si le lock ne correspond pas à `package.json`. Résultat reproductible.",
      '**`npm install`** : peut mettre à jour le lock.',
    ],
  },
  {
    id: 'gh33', theme: 'pages',
    recto: 'À quoi sert `concurrency` dans un workflow de déploiement ?',
    verso: 'À empêcher deux déploiements de tourner en même temps.',
    lang: 'yaml',
    code: c`concurrency:
  group: pages
  cancel-in-progress: true`,
    apres: 'Exemple : deux pushs à 10 secondes d\'intervalle. Le premier run est annulé et seul le plus récent publie, sans conflit.',
  },
  {
    id: 'gh34', theme: 'pages',
    recto: 'Erreur `Failed to create deployment (status: 404)… Ensure GitHub Pages has been enabled`. Cause ?',
    verso: "Le build a réussi, mais **Pages n'est pas activé en mode GitHub Actions** : le workflow n'a nulle part où publier.",
    liste: [
      'Correction : Settings → Pages → Source → **GitHub Actions**, puis relancer.',
      'Autre cause possible : un dépôt **privé** sur un compte gratuit.',
    ],
  },
  {
    id: 'gh35', theme: 'pages',
    recto: 'Erreur `No artifacts named "github-pages" were found for this workflow run`, après un « Re-run ». Cause et solution ?',
    verso: "Lors d'un **Re-run**, les anciennes versions de `deploy-pages` cherchent l'artefact au mauvais endroit.",
    liste: [
      'Déclencher un **nouveau run** plutôt qu\'un Re-run : un commit vide puis un push, ou le bouton **Run workflow**.',
      'Passer à `upload-pages-artifact@v5` et `deploy-pages@v5`.',
    ],
  },
  {
    id: 'gh36', theme: 'pages',
    recto: 'Comment relancer un déploiement sans modifier aucun fichier ?',
    verso: 'Avec un commit vide :',
    lang: 'bash',
    code: c`git commit --allow-empty -m "Relance du déploiement"
git push`,
    apres: 'Ou, si le workflow contient `workflow_dispatch` : onglet **Actions** → choisir le workflow → **Run workflow**.',
  },
  {
    id: 'gh37', theme: 'pages',
    recto: 'Avertissement `Node.js 20 is deprecated… actions/checkout@v4…` : gravité et correction ?',
    verso: "Ce n'est **pas bloquant**. Les actions utilisées sont anciennes et prévues pour Node 20, que GitHub retire.",
    liste: [
      'Correction : mettre à jour les versions dans le workflow, par exemple `checkout@v4` → `@v7` et `deploy-pages@v4` → `@v5`.',
      "Pour trouver la dernière version : la page Releases de l'action, par exemple `github.com/actions/checkout/releases`.",
    ],
  },
  {
    id: 'gh38', theme: 'pages',
    recto: 'Comment savoir à quelle étape un déploiement GitHub Pages a échoué ?',
    verso: "Onglet **Actions** → ouvrir le run en rouge → ouvrir le job. Chaque étape a une icône ✓ ou ✗, et l'encadré **Annotations** résume les erreurs.",
    apres: 'Exemple : `npm run build ✓` puis `deploy-pages ✗` signifie que le code est bon et que le problème vient de la configuration de Pages.',
  },
  {
    id: 'gh39', theme: 'pages',
    recto: 'Comment vérifier depuis un terminal ce que GitHub Pages sert réellement ?',
    verso: 'Avec `curl` :',
    lang: 'bash',
    code: c`curl -s https://alice-perso.github.io/cours-cpp/ | head`,
    liste: [
      'Une page 404 : rien n\'est encore publié.',
      '`<script src="/src/main.jsx">` : c\'est la version **non construite** qui est servie (mauvaise Source).',
      'Du JS ou CSS intégré, ou des chemins `/assets/…` : c\'est bien le **site construit**.',
    ],
  },
  {
    id: 'gh40', theme: 'pages',
    recto: 'Pourquoi un projet Vite publié dans un sous-dossier (`/depot/`) peut-il avoir des fichiers JS ou CSS introuvables (404) ?',
    verso: 'Par défaut, Vite génère des chemins absolus depuis la racine (`/assets/index.js`). Sur Pages, le site vit dans `/depot/`, donc le navigateur cherche `https://compte.github.io/assets/…`, qui n\'existe pas. Correction dans `vite.config.js` :',
    lang: 'js',
    code: c`export default defineConfig({ base: '/depot/' })`,
  },
  {
    id: 'gh41', theme: 'pages',
    recto: "Pourquoi le cours C++ (Vite + Preact) n'a-t-il pas eu besoin de l'option `base` sur GitHub Pages ?",
    verso: 'Pour deux raisons :',
    liste: [
      "**`vite-plugin-singlefile`** intègre tout le JS et le CSS dans `index.html` : il n'y a aucun chemin vers d'autres fichiers qui pourrait être faux.",
      "La navigation utilise des **routes en hash** (`#/lecon/lambdas`) : la partie après `#` n'est jamais envoyée au serveur, donc Pages n'a qu'à servir `index.html`.",
    ],
  },
  {
    id: 'gh42', theme: 'pages',
    recto: 'Pourquoi les routes « classiques » (`/lecon/lambdas`, sans `#`) posent-elles problème sur GitHub Pages ?',
    verso: "En ouvrant directement `https://compte.github.io/depot/lecon/lambdas`, Pages cherche un fichier `lecon/lambdas/index.html` qui n'existe pas, et renvoie une **erreur 404**.",
    liste: [
      'Solution 1 : utiliser des routes en hash : `#/lecon/lambdas`.',
      "Solution 2 : copier `index.html` en `404.html` dans `dist/` (astuce courante pour les applications d'une seule page).",
    ],
  },
  {
    id: 'gh43', theme: 'pages',
    recto: 'Une fois publié sur GitHub Pages, un serveur ou un conteneur tourne-t-il en permanence ?',
    verso: "**Non.** À chaque push, GitHub démarre une machine temporaire qui construit le site, puis la détruit (environ 1 minute). Les fichiers produits sont ensuite servis par le réseau de diffusion de GitHub.",
    apres: 'Il n\'y a donc **rien à maintenir** : pas de `npm run dev`, pas de serveur à redémarrer.',
  },
];
