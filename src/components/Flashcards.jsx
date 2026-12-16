import { useEffect, useMemo, useState } from 'preact/hooks';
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

export function Flashcards({ filtreInitial = 'toutes' }) {
  const { progres, setProgres } = useProgres();
  const [filtre, setFiltre] = useState(filtreInitial);
  const [graine, setGraine] = useState(0); // change => nouveau tirage
  const [pos, setPos] = useState(0);
  const [retournee, setRetournee] = useState(false);

  useEffect(() => setFiltre(filtreInitial), [filtreInitial]);

  const paquet = useMemo(() => {
    let cartes = flashcards;
    if (filtre === 'revoir') cartes = cartes.filter((c) => progres.cartes[c.id] !== 'su');
    else if (filtre !== 'toutes') cartes = cartes.filter((c) => c.lecon === filtre);
    return graine ? melanger(cartes) : cartes;
    // le paquet ne doit pas se recomposer à chaque réponse : progres exclu volontairement
  }, [filtre, graine]);

  useEffect(() => { setPos(0); setRetournee(false); }, [paquet]);

  const carte = paquet[pos];
  const nbSues = flashcards.filter((c) => progres.cartes[c.id] === 'su').length;
  const fini = pos >= paquet.length;

  const repondre = (etat) => {
    setProgres((p) => ({ ...p, cartes: { ...p.cartes, [carte.id]: etat } }));
    setRetournee(false);
    setTimeout(() => setPos((x) => x + 1), 150);
  };

  // Raccourcis clavier sur ordinateur : espace = retourner, ← à revoir, → je savais
  useEffect(() => {
    const touche = (e) => {
      if (!carte || e.target.closest('input, select, textarea')) return;
      if (e.key === ' ') { e.preventDefault(); setRetournee((r) => !r); }
      if (retournee && e.key === 'ArrowRight') repondre('su');
      if (retournee && e.key === 'ArrowLeft') repondre('revoir');
    };
    addEventListener('keydown', touche);
    return () => removeEventListener('keydown', touche);
  });

  const leconDe = (id) => lecons.find((l) => l.id === id);

  return (
    <section>
      <h2 class="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">🃏 Flash cards</h2>
      <p class="mt-1 text-slate-500 dark:text-slate-400">
        {nbSues} / {flashcards.length} cartes maîtrisées. Touche la carte pour la retourner.
      </p>

      <div class="mt-4 flex flex-wrap gap-2">
        <select
          value={filtre}
          onChange={(e) => setFiltre(e.currentTarget.value)}
          class="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-slate-200 bg-white px-3 text-[15px] dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="toutes">Toutes les cartes ({flashcards.length})</option>
          <option value="revoir">À revoir / jamais vues ({flashcards.length - nbSues})</option>
          {lecons.map((l) => (
            <option key={l.id} value={l.id}>Leçon {l.num} : {l.titre}</option>
          ))}
        </select>
        <button type="button" onClick={() => setGraine(graine + 1)} class="min-h-11 rounded-xl border-2 border-slate-200 px-3 font-semibold dark:border-slate-700">
          🔀 Mélanger
        </button>
      </div>

      {paquet.length === 0 && (
        <p class="mt-8 rounded-2xl bg-emerald-50 p-6 text-center text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          🎉 Aucune carte à revoir. Bravo !
        </p>
      )}

      {fini && paquet.length > 0 && (
        <div class="mt-8 rounded-2xl bg-white p-6 text-center shadow-sm dark:bg-slate-900">
          <p class="text-4xl">🏁</p>
          <p class="mt-2 text-lg font-bold">Paquet terminé !</p>
          <p class="text-slate-500">{nbSues} / {flashcards.length} cartes maîtrisées au total.</p>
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
            <span>Leçon {leconDe(carte.lecon)?.num}</span>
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
              <div class="carte-face carte-verso col-start-1 row-start-1 flex flex-col justify-center rounded-3xl border-2 border-violet-300 bg-white p-5 shadow-lg dark:border-violet-700 dark:bg-slate-900">
                <span class="mb-2 text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-300">Réponse</span>
                <p class="text-[17px] leading-relaxed"><T x={carte.verso} /></p>
                {carte.code && <div class="mt-3"><Code x={carte.code} compact /></div>}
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
