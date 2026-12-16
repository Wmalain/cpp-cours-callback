import { useState } from 'preact/hooks';
import { T } from '../lib/markup.jsx';
import { useProgres } from '../lib/progres.js';
import { Code } from './Code.jsx';

const LIBELLES = {
  qcm: 'QCM',
  trou: 'Complète le code',
  sortie: 'Prédis la sortie',
  ecrit: 'À écrire',
};

const normaliser = (s) => s.replace(/\s+/g, '').toLowerCase();

export function Exercice({ ex, cle, numero }) {
  const { progres, setProgres } = useProgres();
  const resultat = progres.exos[cle];

  const enregistrer = (r) =>
    setProgres((p) => ({ ...p, exos: { ...p.exos, [cle]: r } }));

  return (
    <article class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <header class="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide">
        <span class="rounded-full bg-sky-100 px-2 py-0.5 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300">
          {numero ? `Exercice ${numero} · ` : ''}{LIBELLES[ex.type]}
        </span>
        {resultat === 'ok' && <span class="text-emerald-600 dark:text-emerald-400">✓ réussi</span>}
        {resultat === 'ko' && <span class="text-rose-600 dark:text-rose-400">✗ à revoir</span>}
      </header>
      <p class="text-[15px] leading-relaxed"><T x={ex.q} /></p>
      {ex.code && <Code x={ex.code} compact={false} />}

      {ex.type === 'qcm' && <Qcm ex={ex} enregistrer={enregistrer} />}
      {(ex.type === 'trou' || ex.type === 'sortie') && <Saisie ex={ex} enregistrer={enregistrer} />}
      {ex.type === 'ecrit' && <Ecrit ex={ex} enregistrer={enregistrer} resultat={resultat} />}
    </article>
  );
}

function Explication({ ok, children }) {
  return (
    <div class={`mt-3 rounded-xl p-3 text-sm leading-relaxed ${ok ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200' : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'}`}>
      {children}
    </div>
  );
}

function Qcm({ ex, enregistrer }) {
  const [choix, setChoix] = useState(null);
  const repondu = choix !== null;

  const choisir = (i) => {
    if (repondu) return;
    setChoix(i);
    enregistrer(i === ex.bonne ? 'ok' : 'ko');
  };

  return (
    <div class="mt-3">
      <div class="grid gap-2">
        {ex.choix.map((c, i) => {
          let style = 'border-slate-200 hover:border-sky-400 dark:border-slate-700';
          if (repondu && i === ex.bonne) style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40';
          else if (repondu && i === choix) style = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40';
          else if (repondu) style = 'border-slate-200 opacity-60 dark:border-slate-700';
          return (
            <button
              key={i}
              type="button"
              onClick={() => choisir(i)}
              class={`min-h-11 rounded-xl border-2 px-3 py-2 text-left text-[15px] transition ${style}`}
            >
              <T x={c} />
            </button>
          );
        })}
      </div>
      {repondu && (
        <Explication ok={choix === ex.bonne}>
          <strong>{choix === ex.bonne ? 'Bonne réponse ! ' : 'Raté. '}</strong>
          <T x={ex.explication} />
          <button type="button" class="ml-2 underline" onClick={() => setChoix(null)}>Recommencer</button>
        </Explication>
      )}
    </div>
  );
}

function Saisie({ ex, enregistrer }) {
  const [valeur, setValeur] = useState('');
  const [verdict, setVerdict] = useState(null);
  const attendues = ex.type === 'trou' ? ex.reponses : [ex.reponse];

  const verifier = (e) => {
    e.preventDefault();
    if (!valeur.trim()) return;
    const ok = attendues.some((r) => normaliser(r) === normaliser(valeur));
    setVerdict(ok ? 'ok' : 'ko');
    enregistrer(ok ? 'ok' : 'ko');
  };

  return (
    <form onSubmit={verifier} class="mt-1">
      <div class="flex gap-2">
        <input
          type="text"
          value={valeur}
          onInput={(e) => { setValeur(e.currentTarget.value); setVerdict(null); }}
          placeholder={ex.type === 'trou' ? 'Ce qui remplace ____' : 'Sortie affichée'}
          autocapitalize="off"
          autocorrect="off"
          autocomplete="off"
          spellcheck={false}
          class="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-slate-200 bg-white px-3 font-mono text-[16px] outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950"
        />
        <button type="submit" class="min-h-11 rounded-xl bg-sky-600 px-4 font-semibold text-white active:bg-sky-700">
          Vérifier
        </button>
      </div>
      {verdict && (
        <Explication ok={verdict === 'ok'}>
          <strong>{verdict === 'ok' ? 'Exact ! ' : 'Pas tout à fait. '}</strong>
          {verdict === 'ko' && (
            <>Réponse attendue : <code class="font-mono font-semibold">{attendues[0]}</code>. </>
          )}
          <T x={ex.explication} />
        </Explication>
      )}
    </form>
  );
}

function Ecrit({ ex, enregistrer, resultat }) {
  const [indice, setIndice] = useState(false);
  const [solution, setSolution] = useState(false);

  return (
    <div class="mt-3">
      <p class="text-sm text-slate-500 dark:text-slate-400">
        ✍️ Écris ta solution sur papier ou sur ton PC, puis compare.
      </p>
      <div class="mt-2 flex flex-wrap gap-2">
        {ex.indice && (
          <button type="button" onClick={() => setIndice(!indice)} class="min-h-11 rounded-xl border-2 border-amber-400 px-3 text-sm font-semibold text-amber-700 dark:text-amber-300">
            {indice ? "Masquer l'indice" : 'Indice'}
          </button>
        )}
        <button type="button" onClick={() => setSolution(!solution)} class="min-h-11 rounded-xl border-2 border-sky-500 px-3 text-sm font-semibold text-sky-700 dark:text-sky-300">
          {solution ? 'Masquer la solution' : 'Voir une solution'}
        </button>
      </div>
      {indice && (
        <p class="mt-2 rounded-xl bg-amber-50 p-3 text-sm dark:bg-amber-950/30"><T x={ex.indice} /></p>
      )}
      {solution && (
        <>
          <Code x={ex.solution} titre="Une solution possible" />
          <div class="flex flex-wrap items-center gap-2 text-sm">
            <span>Ta solution était juste ?</span>
            <button type="button" onClick={() => enregistrer('ok')} class={`min-h-10 rounded-lg px-3 font-semibold ${resultat === 'ok' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'}`}>
              Oui
            </button>
            <button type="button" onClick={() => enregistrer('ko')} class={`min-h-10 rounded-lg px-3 font-semibold ${resultat === 'ko' ? 'bg-rose-600 text-white' : 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200'}`}>
              Pas encore
            </button>
          </div>
        </>
      )}
    </div>
  );
}
