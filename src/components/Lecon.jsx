import { lecons } from '../data/lecons.js';
import { T } from '../lib/markup.jsx';
import { useProgres } from '../lib/progres.js';
import { Code } from './Code.jsx';
import { Exercice } from './Exercice.jsx';
import { Retenir } from './Retenir.jsx';

function Bloc({ b }) {
  switch (b.t) {
    case 'p':
      return <p class="my-3 text-[16px] leading-relaxed"><T x={b.x} /></p>;
    case 'h':
      return <h3 class="mt-6 mb-2 text-lg font-bold text-slate-900 dark:text-white">{b.x}</h3>;
    case 'liste':
      return (
        <ul class="my-3 list-disc space-y-1.5 pl-5 text-[16px] leading-relaxed marker:text-sky-500">
          {b.items.map((it, i) => <li key={i}><T x={it} /></li>)}
        </ul>
      );
    case 'code':
      return <Code x={b.x} titre={b.titre} />;
    case 'table':
      return (
        <div class="my-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table class="w-full min-w-[28rem] text-left text-sm">
            <thead class="bg-slate-100 dark:bg-slate-900">
              <tr>{b.entetes.map((h, i) => <th key={i} class="px-3 py-2 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {b.lignes.map((l, i) => (
                <tr key={i} class="border-t border-slate-200 dark:border-slate-800">
                  {l.map((cel, j) => <td key={j} class="px-3 py-2 align-top"><T x={cel} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'attention':
      return (
        <div class="my-4 rounded-xl border-l-4 border-rose-500 bg-rose-50 p-3 text-[15px] leading-relaxed dark:bg-rose-950/30">
          <span class="font-bold">⚠ Attention : </span><T x={b.x} />
        </div>
      );
    case 'astuce':
      return (
        <div class="my-4 rounded-xl border-l-4 border-sky-500 bg-sky-50 p-3 text-[15px] leading-relaxed dark:bg-sky-950/30">
          <span class="font-bold">💡 Astuce : </span><T x={b.x} />
        </div>
      );
    default:
      return null;
  }
}

// Pas d'ancre #id : le hash sert déjà au routage
const allerA = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

export function Lecon({ id }) {
  const { progres, setProgres } = useProgres();
  const index = lecons.findIndex((l) => l.id === id);
  if (index < 0) return <p>Leçon introuvable. <a href="#/" class="underline">Retour</a></p>;
  const l = lecons[index];
  const prec = lecons[index - 1];
  const suiv = lecons[index + 1];
  const lue = !!progres.lues[l.id];

  const basculerLue = () =>
    setProgres((p) => ({ ...p, lues: { ...p.lues, [l.id]: !lue } }));

  return (
    <article>
      <p class="text-sm font-semibold text-sky-600 dark:text-sky-400">Leçon {l.num} / {lecons.length - 1}</p>
      <h2 class="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">{l.titre}</h2>
      <p class="mt-1 text-slate-500 dark:text-slate-400">{l.resume}</p>

      <nav class="mt-4 flex flex-wrap gap-2 text-sm">
        <button type="button" onClick={() => allerA('retenir')} class="rounded-full bg-amber-100 px-3 py-1.5 font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">✍️ À retenir</button>
        <button type="button" onClick={() => allerA('exercices')} class="rounded-full bg-sky-100 px-3 py-1.5 font-medium text-sky-800 dark:bg-sky-900/40 dark:text-sky-200">🏋️ Exercices ({l.exercices.length})</button>
        <a href={`#/cartes/${l.id}`} class="rounded-full bg-violet-100 px-3 py-1.5 font-medium text-violet-800 dark:bg-violet-900/40 dark:text-violet-200">🃏 Flash cards</a>
      </nav>

      <div class="mt-4">
        {l.blocs.map((b, i) => <Bloc key={i} b={b} />)}
      </div>

      <div id="retenir" class="scroll-mt-20">
        <Retenir retenir={l.retenir} />
      </div>

      <h3 id="exercices" class="mt-8 mb-3 scroll-mt-20 text-xl font-bold text-slate-900 dark:text-white">🏋️ Exercices</h3>
      <div class="grid gap-4">
        {l.exercices.map((ex, i) => (
          <Exercice key={`${l.id}-${i}`} ex={ex} cle={`${l.id}-${i}`} numero={i + 1} />
        ))}
      </div>

      <button
        type="button"
        onClick={basculerLue}
        class={`mt-8 min-h-12 w-full rounded-2xl text-base font-bold transition ${lue ? 'bg-emerald-600 text-white' : 'border-2 border-emerald-600 text-emerald-700 dark:text-emerald-300'}`}
      >
        {lue ? '✓ Leçon terminée' : 'Marquer la leçon comme terminée'}
      </button>

      <div class="mt-4 grid grid-cols-2 gap-3 text-sm">
        {prec ? (
          <a href={`#/lecon/${prec.id}`} class="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
            <span class="text-slate-500">← Précédente</span>
            <span class="block font-semibold">{prec.titre}</span>
          </a>
        ) : <span />}
        {suiv ? (
          <a href={`#/lecon/${suiv.id}`} class="rounded-2xl border border-slate-200 p-3 text-right dark:border-slate-800">
            <span class="text-slate-500">Suivante →</span>
            <span class="block font-semibold">{suiv.titre}</span>
          </a>
        ) : (
          <a href="#/exercices" class="rounded-2xl border border-slate-200 p-3 text-right dark:border-slate-800">
            <span class="text-slate-500">Pour finir →</span>
            <span class="block font-semibold">Exercices de synthèse</span>
          </a>
        )}
      </div>
    </article>
  );
}
