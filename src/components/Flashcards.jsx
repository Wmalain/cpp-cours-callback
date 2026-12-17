import { useEffect, useMemo, useState } from 'preact/hooks';
import { cartesGithub, themesGithub } from '../data/flashcards-github.js';
import { flashcards } from '../data/flashcards.js';
import { lecons } from '../data/lecons.js';
import { T } from '../lib/markup.jsx';
import { useProgres } from '../lib/progres.js';
import { Code } from './Code.jsx';

const melanger = (tab) => {
  const t = [...tab];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
};

// ---------------------------------------------------------------- paquets

export function FlashcardsCpp({ filtreInitial }) {
  return (
    <Flashcards
      titre="🃏 Flash cards C++"
      cartes={flashcards}
      groupes={lecons.map((l) => ({ id: l.id, label: `Leçon ${l.num} : ${l.titre}`, court: `Leçon ${l.num}` }))}
      groupeDe={(c) => c.lecon}
      filtreInitial={filtreInitial}
    />
  );
}

export function FlashcardsGithub({ filtreInitial }) {
  return (
    <Flashcards
      titre="🐙 GitHub : comptes & Pages"
      intro="Gérer plusieurs comptes GitHub en SSH, l'identité des commits, et publier un site avec GitHub Pages."
      cartes={cartesGithub}
      groupes={themesGithub.map((t) => ({ id: t.id, label: t.titre, court: t.id === 'pages' ? 'Pages' : 'Comptes' }))}
      groupeDe={(c) => c.theme}
      filtreInitial={filtreInitial}
    />
  );
}

// ---------------------------------------------------------------- verso

function VersoCarte({ carte }) {
  return (
    <div class="grid gap-3 text-[16px] leading-relaxed">
      {carte.verso && <p><T x={carte.verso} /></p>}
      {carte.code && <Code x={carte.code} lang={carte.lang || 'cpp'} compact />}
      {carte.liste && (
        <ul class="list-disc space-y-1 pl-5 marker:text-violet-500">
          {carte.liste.map((x, i) => <li key={i}><T x={x} /></li>)}
        </ul>
      )}
      {carte.table && (
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-100 dark:bg-slate-800">
              <tr>{carte.table.entetes.map((h, i) => <th key={i} class="px-3 py-1.5 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {carte.table.lignes.map((l, i) => (
                <tr key={i} class="border-t border-slate-200 dark:border-slate-700">
                  {l.map((cel, j) => <td key={j} class="px-3 py-1.5"><T x={cel} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {carte.apres && <p class="text-[15px] text-slate-600 dark:text-slate-300"><T x={carte.apres} /></p>}
    </div>
  );
}

// ---------------------------------------------------------------- composant générique

function Flashcards({ titre, intro, cartes, groupes, groupeDe, filtreInitial = 'toutes' }) {
  const { progres, setProgres } = useProgres();
  const [filtre, setFiltre] = useState(filtreInitial);
  const [mode, setMode] = useState('reviser'); // 'reviser' | 'liste'
  const [graine, setGraine] = useState(0); // change => nouveau tirage
  const [pos, setPos] = useState(0);
  const [retournee, setRetournee] = useState(false);

  useEffect(() => setFiltre(filtreInitial || 'toutes'), [filtreInitial]);

  const filtrees = useMemo(() => {
    if (filtre === 'revoir') return cartes.filter((c) => progres.cartes[c.id] !== 'su');
    if (filtre !== 'toutes') return cartes.filter((c) => groupeDe(c) === filtre);
    return cartes;
    // le paquet ne doit pas se recomposer à chaque réponse : progres exclu volontairement
  }, [cartes, filtre, graine]);

  const paquet = useMemo(() => (graine ? melanger(filtrees) : filtrees), [filtrees, graine]);

  useEffect(() => { setPos(0); setRetournee(false); }, [paquet]);

  const carte = mode === 'reviser' ? paquet[pos] : null;
  const nbSues = cartes.filter((c) => progres.cartes[c.id] === 'su').length;
  const fini = pos >= paquet.length;
  const groupe = (c) => groupes.find((g) => g.id === groupeDe(c));

  const repondre = (etat) => {
    setProgres((p) => ({ ...p, cartes: { ...p.cartes, [carte.id]: etat } }));
    setRetournee(false);
    setTimeout(() => setPos((x) => x + 1), 150);
  };

  // Raccourcis clavier sur ordinateur : espace = retourner, ← à revoir, → je savais
  useEffect(() => {
    const touche = (e) => {
      if (!carte || e.target.closest('input, select, textarea, button')) return;
      if (e.key === ' ') { e.preventDefault(); setRetournee((r) => !r); }
      if (retournee && e.key === 'ArrowRight') repondre('su');
      if (retournee && e.key === 'ArrowLeft') repondre('revoir');
    };
    addEventListener('keydown', touche);
    return () => removeEventListener('keydown', touche);
  });

  const ongletMode = (m, label) => (
    <button
      type="button"
      onClick={() => setMode(m)}
      class={`min-h-10 flex-1 rounded-lg text-sm font-semibold transition ${mode === m ? 'bg-white text-slate-900 shadow dark:bg-slate-700 dark:text-white' : 'text-slate-500'}`}
    >
      {label}
    </button>
  );

  return (
    <section>
      <h2 class="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">{titre}</h2>
      {intro && <p class="mt-1 text-slate-600 dark:text-slate-300">{intro}</p>}
      <p class="mt-1 text-slate-500 dark:text-slate-400">
        {nbSues} / {cartes.length} cartes maîtrisées.
      </p>

      <div class="mt-4 flex rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
        {ongletMode('reviser', '🃏 Réviser')}
        {ongletMode('liste', '📋 Tout lire')}
      </div>

      <div class="mt-3 flex flex-wrap gap-2">
        <select
          value={filtre}
          onChange={(e) => setFiltre(e.currentTarget.value)}
          class="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-slate-200 bg-white px-3 text-[15px] dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="toutes">Toutes les cartes ({cartes.length})</option>
          <option value="revoir">À revoir / jamais vues ({cartes.length - nbSues})</option>
          {groupes.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label} ({cartes.filter((c) => groupeDe(c) === g.id).length})
            </option>
          ))}
        </select>
        {mode === 'reviser' && (
          <button type="button" onClick={() => setGraine(graine + 1)} class="min-h-11 rounded-xl border-2 border-slate-200 px-3 font-semibold dark:border-slate-700">
            🔀 Mélanger
          </button>
        )}
      </div>

      {paquet.length === 0 && (
        <p class="mt-8 rounded-2xl bg-emerald-50 p-6 text-center text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          🎉 Aucune carte à revoir. Bravo !
        </p>
      )}

      {/* ---------- Mode liste : toutes les cartes, recto + verso ---------- */}
      {mode === 'liste' && (
        <ol class="mt-5 grid gap-4">
          {filtrees.map((c, i) => (
            <li key={c.id} class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div class="flex gap-3 bg-violet-50 p-4 dark:bg-violet-950/40">
                <span class="shrink-0 font-bold text-violet-600 dark:text-violet-300">{i + 1}.</span>
                <p class="font-semibold leading-snug"><T x={c.recto} /></p>
              </div>
              <div class="p-4">
                <VersoCarte carte={c} />
                <p class="mt-3 flex items-center gap-2 text-xs text-slate-400">
                  <span>{groupe(c)?.court}</span>
                  {progres.cartes[c.id] === 'su' && <span class="text-emerald-600 dark:text-emerald-400">✓ maîtrisée</span>}
                  {progres.cartes[c.id] === 'revoir' && <span class="text-rose-600 dark:text-rose-400">✗ à revoir</span>}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}

      {/* ---------- Mode révision : une carte à la fois ---------- */}
      {mode === 'reviser' && fini && paquet.length > 0 && (
        <div class="mt-8 rounded-2xl bg-white p-6 text-center shadow-sm dark:bg-slate-900">
          <p class="text-4xl">🏁</p>
          <p class="mt-2 text-lg font-bold">Paquet terminé !</p>
          <p class="text-slate-500">{nbSues} / {cartes.length} cartes maîtrisées au total.</p>
          <div class="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => { setPos(0); setGraine(graine + 1); }} class="min-h-11 rounded-xl bg-sky-600 px-4 font-semibold text-white">
              Recommencer (mélangé)
            </button>
            <button type="button" onClick={() => { setFiltre('revoir'); setGraine(graine + 1); }} class="min-h-11 rounded-xl border-2 border-sky-600 px-4 font-semibold text-sky-700 dark:text-sky-300">
              Seulement celles à revoir
            </button>
          </div>
        </div>
      )}

      {carte && (
        <div class="mx-auto mt-6 max-w-xl">
          <div class="mb-2 flex justify-between text-sm text-slate-500">
            <span>Carte {pos + 1} / {paquet.length}</span>
            <span>{groupe(carte)?.court}</span>
          </div>
          <div class="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div class="h-full bg-violet-500 transition-all" style={{ width: `${(pos / paquet.length) * 100}%` }} />
          </div>

          {/* div et non <button> : le verso contient des boutons (bloc de code) */}
          <div
            role="button"
            tabIndex={0}
            onClick={(e) => { if (!e.target.closest('button')) setRetournee(!retournee); }}
            class="carte mt-4 block w-full cursor-pointer text-left"
            aria-label={retournee ? 'Voir la question' : 'Voir la réponse'}
          >
            <div class={`carte-inner relative grid min-h-64 ${retournee ? 'retournee' : ''}`}>
              <div class="carte-face col-start-1 row-start-1 flex flex-col justify-center rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-700 p-6 text-white shadow-lg">
                <span class="mb-3 text-xs font-semibold uppercase tracking-widest text-violet-200">Question</span>
                <p class="text-xl leading-snug font-semibold [&_code]:bg-white/20 [&_code]:text-white [&_strong]:text-white">
                  <T x={carte.recto} />
                </p>
                <span class="mt-6 text-xs text-violet-200">Touche pour voir la réponse</span>
              </div>
              <div class="carte-face carte-verso col-start-1 row-start-1 flex min-w-0 flex-col justify-center rounded-3xl border-2 border-violet-300 bg-white p-5 shadow-lg dark:border-violet-700 dark:bg-slate-900">
                <span class="mb-2 text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-300">Réponse</span>
                <VersoCarte carte={carte} />
              </div>
            </div>
          </div>

          <div class={`mt-4 grid grid-cols-2 gap-3 transition ${retournee ? '' : 'pointer-events-none opacity-30'}`}>
            <button type="button" onClick={() => repondre('revoir')} class="min-h-14 rounded-2xl bg-rose-100 text-base font-bold text-rose-800 dark:bg-rose-900/40 dark:text-rose-200">
              ✗ À revoir
            </button>
            <button type="button" onClick={() => repondre('su')} class="min-h-14 rounded-2xl bg-emerald-600 text-base font-bold text-white">
              ✓ Je savais
            </button>
          </div>
          <p class="mt-3 hidden text-center text-xs text-slate-400 lg:block">
            Clavier : Espace = retourner · ← à revoir · → je savais
          </p>
        </div>
      )}
    </section>
  );
}
