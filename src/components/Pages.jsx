import { exercicesSynthese, lecons } from '../data/lecons.js';
import { flashcards } from '../data/flashcards.js';
import { cartesGithub } from '../data/flashcards-github.js';
import { useProgres } from '../lib/progres.js';
import { Exercice } from './Exercice.jsx';
import { Retenir } from './Retenir.jsx';

const totalExos = lecons.reduce((n, l) => n + l.exercices.length, 0) + exercicesSynthese.length;

function Jauge({ label, valeur, total, couleur }) {
  const pct = total ? Math.round((valeur / total) * 100) : 0;
  return (
    <div class="rounded-2xl bg-white p-3 shadow-sm dark:bg-slate-900">
      <div class="flex items-baseline justify-between">
        <span class="text-xs font-semibold text-slate-500 uppercase">{label}</span>
        <span class="text-sm font-bold">{valeur}/{total}</span>
      </div>
      <div class="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div class={`h-full ${couleur} transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Accueil() {
  const { progres } = useProgres();
  const nbLues = lecons.filter((l) => progres.lues[l.id]).length;
  const nbExos = Object.values(progres.exos).filter((r) => r === 'ok').length;
  const nbCartes = Object.values(progres.cartes).filter((r) => r === 'su').length;
  const suivante = lecons.find((l) => !progres.lues[l.id]);

  return (
    <section>
      <h2 class="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
        Callbacks & <code class="font-mono">std::function</code>
      </h2>
      <p class="mt-1 text-slate-500 dark:text-slate-400">
        Un cours en {lecons.length} leçons, avec des encadrés à recopier, des flash cards et des exercices.
      </p>

      <div class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Jauge label="Leçons" valeur={nbLues} total={lecons.length} couleur="bg-emerald-500" />
        <Jauge label="Exercices réussis" valeur={nbExos} total={totalExos} couleur="bg-sky-500" />
        <Jauge label="Cartes sues" valeur={nbCartes} total={flashcards.length} couleur="bg-violet-500" />
      </div>

      {suivante && (
        <a href={`#/lecon/${suivante.id}`} class="mt-5 flex items-center gap-3 rounded-2xl bg-sky-600 p-4 text-white shadow-md active:bg-sky-700">
          <span class="text-3xl">▶</span>
          <span>
            <span class="block text-xs font-semibold tracking-wide text-sky-100 uppercase">
              {nbLues ? 'Reprendre' : 'Commencer'}
            </span>
            <span class="block font-bold">Leçon {suivante.num} : {suivante.titre}</span>
          </span>
        </a>
      )}

      <h3 class="mt-8 mb-3 text-lg font-bold text-slate-900 dark:text-white">Sommaire</h3>
      <ol class="grid gap-2 sm:grid-cols-2">
        {lecons.map((l) => {
          const faits = l.exercices.filter((_, i) => progres.exos[`${l.id}-${i}`] === 'ok').length;
          return (
            <li key={l.id}>
              <a href={`#/lecon/${l.id}`} class="flex h-full items-start gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900">
                <span class={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${progres.lues[l.id] ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                  {progres.lues[l.id] ? '✓' : l.num}
                </span>
                <span class="min-w-0">
                  <span class="block font-semibold leading-tight">{l.titre}</span>
                  <span class="block text-sm text-slate-500 dark:text-slate-400">{l.resume}</span>
                  <span class="mt-1 block text-xs text-slate-400">Exercices : {faits}/{l.exercices.length}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>

      <h3 class="mt-8 mb-3 text-lg font-bold text-slate-900 dark:text-white">Bonus</h3>
      <a href="#/github" class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-violet-400 dark:border-slate-800 dark:bg-slate-900">
        <span class="text-3xl">🐙</span>
        <span>
          <span class="block font-semibold">GitHub : comptes & Pages</span>
          <span class="block text-sm text-slate-500 dark:text-slate-400">
            {cartesGithub.length} cartes : plusieurs comptes en SSH, identité des commits, publier avec GitHub Pages.
          </span>
        </span>
      </a>

      <div class="mt-6 rounded-2xl bg-slate-100 p-4 text-sm leading-relaxed dark:bg-slate-900">
        <p class="font-semibold">Méthode conseillée pour chaque leçon</p>
        <ol class="mt-1 list-decimal pl-5">
          <li>Lis l'explication et tape l'exemple sur ton PC.</li>
          <li>Recopie l'encadré ✍️ <em>À retenir</em> à la main.</li>
          <li>Fais les exercices.</li>
          <li>Révise les flash cards dans les transports, les jours suivants.</li>
        </ol>
      </div>
    </section>
  );
}

export function Fiches() {
  return (
    <section>
      <h2 class="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">✍️ Fiches à recopier</h2>
      <p class="mt-1 text-slate-500 dark:text-slate-400">
        Tous les encadrés « À retenir » réunis. Astuce : lis un encadré, cache l'écran, et réécris-le de mémoire.
      </p>
      {lecons.map((l) => (
        <div key={l.id} class="mt-6">
          <a href={`#/lecon/${l.id}`} class="text-sm font-semibold text-sky-600 dark:text-sky-400">
            Leçon {l.num} : {l.titre} →
          </a>
          <Retenir retenir={l.retenir} />
        </div>
      ))}
    </section>
  );
}

export function Exercices() {
  const { progres, setProgres } = useProgres();
  const reinitialiser = () => {
    if (confirm('Effacer tous les résultats des exercices ?'))
      setProgres((p) => ({ ...p, exos: {} }));
  };

  return (
    <section>
      <h2 class="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">🏋️ Exercices</h2>
      <p class="mt-1 text-slate-500 dark:text-slate-400">
        Tous les exercices, leçon par leçon, puis un exercice de synthèse.
      </p>

      {lecons.map((l) => {
        const faits = l.exercices.filter((_, i) => progres.exos[`${l.id}-${i}`] === 'ok').length;
        return (
          <details key={l.id} class="group mt-3 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <summary class="flex min-h-12 cursor-pointer list-none items-center gap-3 p-3">
              <span class="text-slate-400 transition group-open:rotate-90">▶</span>
              <span class="flex-1 font-semibold">Leçon {l.num} : {l.titre}</span>
              <span class={`rounded-full px-2 py-0.5 text-xs font-bold ${faits === l.exercices.length ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                {faits}/{l.exercices.length}
              </span>
            </summary>
            <div class="grid gap-4 p-3 pt-0">
              {l.exercices.map((ex, i) => (
                <Exercice key={i} ex={ex} cle={`${l.id}-${i}`} numero={i + 1} />
              ))}
            </div>
          </details>
        );
      })}

      <h3 class="mt-8 mb-3 text-lg font-bold text-slate-900 dark:text-white">Synthèse</h3>
      <div class="grid gap-4">
        {exercicesSynthese.map((ex, i) => (
          <Exercice key={i} ex={ex} cle={`synthese-${i}`} numero={i + 1} />
        ))}
      </div>

      <button type="button" onClick={reinitialiser} class="mt-8 text-sm text-slate-400 underline">
        Réinitialiser les résultats
      </button>
    </section>
  );
}
