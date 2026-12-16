import { T } from '../lib/markup.jsx';
import { Code } from './Code.jsx';

// Encadré "À retenir", pensé pour être recopié à la main
export function Retenir({ retenir, titre }) {
  return (
    <section class="my-6 rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50 p-4 sm:p-5 dark:border-amber-500/60 dark:bg-amber-950/30">
      <h3 class="mb-1 flex items-center gap-2 text-lg font-bold text-amber-800 dark:text-amber-300">
        <span aria-hidden="true">✍️</span> À retenir{titre ? ` : ${titre}` : ''}
      </h3>
      <p class="mb-3 text-xs text-amber-700/80 dark:text-amber-400/80">
        Recopie cet encadré à la main dans ton cahier, sans regarder si possible.
      </p>
      <ol class="list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed marker:font-bold marker:text-amber-600">
        {retenir.points.map((p, i) => (
          <li key={i}><T x={p} /></li>
        ))}
      </ol>
      {retenir.recopier && (
        <div class="mt-4">
          <p class="mb-1 text-sm font-semibold text-amber-800 dark:text-amber-300">Code à recopier :</p>
          <Code x={retenir.recopier} titre="à écrire à la main" compact />
        </div>
      )}
    </section>
  );
}
