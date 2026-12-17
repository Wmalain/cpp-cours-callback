import { useEffect } from 'preact/hooks';
import { FlashcardsCpp, FlashcardsGithub } from './components/Flashcards.jsx';
import { Lecon } from './components/Lecon.jsx';
import { Accueil, Exercices, Fiches } from './components/Pages.jsx';
import { lecons } from './data/lecons.js';
import { ProgresContext, progresInitial } from './lib/progres.js';
import { useRoute, useStockage } from './lib/stockage.js';

const ONGLETS = [
  { route: '', icone: '🏠', label: 'Cours' },
  { route: 'fiches', icone: '✍️', label: 'Fiches' },
  { route: 'cartes', icone: '🃏', label: 'Cartes' },
  { route: 'exercices', icone: '🏋️', label: 'Exos' },
  { route: 'github', icone: '🐙', label: 'GitHub' },
];

export function App() {
  const route = useRoute();
  const [progres, setProgres] = useStockage('cours-callbacks-progres', progresInitial);
  const [sombre, setSombre] = useStockage(
    'cours-callbacks-sombre',
    matchMedia('(prefers-color-scheme: dark)').matches,
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', sombre);
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', sombre ? '#020617' : '#f8fafc');
  }, [sombre]);

  const [page, param] = route;
  let contenu;
  if (page === 'lecon') contenu = <Lecon id={param} />;
  else if (page === 'fiches') contenu = <Fiches />;
  else if (page === 'cartes') contenu = <FlashcardsCpp filtreInitial={param || 'toutes'} />;
  else if (page === 'github') contenu = <FlashcardsGithub filtreInitial={param || 'toutes'} />;
  else if (page === 'exercices') contenu = <Exercices />;
  else contenu = <Accueil />;

  const ongletActif = page === 'lecon' ? '' : page || '';

  return (
    <ProgresContext.Provider value={{ progres, setProgres }}>
      <div class="min-h-dvh lg:flex">
        {/* ---------- Barre latérale (ordinateur) ---------- */}
        <aside class="sticky top-0 hidden h-dvh w-72 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-4 lg:block dark:border-slate-800 dark:bg-slate-900">
          <a href="#/" class="block text-lg font-extrabold">
            C++ <span class="text-sky-600 dark:text-sky-400">callbacks</span>
          </a>
          <nav class="mt-4 grid gap-1">
            {ONGLETS.map((o) => (
              <a key={o.route} href={`#/${o.route}`} class={`rounded-lg px-3 py-2 text-sm font-semibold ${ongletActif === o.route && page !== 'lecon' ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                {o.icone} {{ '': 'Accueil', exercices: 'Exercices', cartes: 'Flash cards C++', github: 'GitHub : comptes & Pages' }[o.route] || o.label}
              </a>
            ))}
          </nav>
          <p class="mt-6 mb-2 px-3 text-xs font-semibold tracking-wide text-slate-400 uppercase">Leçons</p>
          <nav class="grid gap-0.5">
            {lecons.map((l) => (
              <a key={l.id} href={`#/lecon/${l.id}`} class={`flex gap-2 rounded-lg px-3 py-1.5 text-sm ${page === 'lecon' && param === l.id ? 'bg-sky-100 font-semibold text-sky-800 dark:bg-sky-900/50 dark:text-sky-200' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                <span class={`w-5 shrink-0 text-right ${progres.lues[l.id] ? 'text-emerald-500' : 'text-slate-400'}`}>
                  {progres.lues[l.id] ? '✓' : l.num}
                </span>
                <span>{l.titre}</span>
              </a>
            ))}
          </nav>
          <button type="button" onClick={() => setSombre(!sombre)} class="mt-6 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
            {sombre ? '☀️ Thème clair' : '🌙 Thème sombre'}
          </button>
        </aside>

        <div class="min-w-0 flex-1">
          {/* ---------- En-tête (téléphone) ---------- */}
          <header class="sticky top-0 z-20 flex items-center gap-2 border-b border-slate-200 bg-white/90 px-4 py-2.5 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-950/90">
            {page === 'lecon' ? (
              <a href="#/" class="-ml-2 rounded-lg px-2 py-1 text-sm font-semibold text-sky-600 dark:text-sky-400">← Sommaire</a>
            ) : (
              <a href="#/" class="font-extrabold">C++ <span class="text-sky-600 dark:text-sky-400">callbacks</span></a>
            )}
            <span class="flex-1" />
            <button type="button" onClick={() => setSombre(!sombre)} class="h-10 w-10 rounded-full text-lg" aria-label="Changer de thème">
              {sombre ? '☀️' : '🌙'}
            </button>
          </header>

          <main class="pb-nav mx-auto max-w-3xl px-4 pt-5 lg:px-8 lg:pt-10 lg:pb-16">{contenu}</main>
        </div>

        {/* ---------- Barre de navigation du bas (téléphone) ---------- */}
        <nav class="safe-bottom fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-950/95">
          {ONGLETS.map((o) => (
            <a key={o.route} href={`#/${o.route}`} class={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${ongletActif === o.route ? 'text-sky-600 dark:text-sky-400' : 'text-slate-500'}`}>
              <span class="text-xl">{o.icone}</span>
              {o.label}
            </a>
          ))}
        </nav>
      </div>
    </ProgresContext.Provider>
  );
}
