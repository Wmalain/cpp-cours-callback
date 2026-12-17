import { useMemo, useState } from 'preact/hooks';
import Prism from 'prismjs';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-yaml';

const LIBELLES = { cpp: 'C++', bash: 'Terminal', yaml: 'YAML', js: 'JavaScript', texte: 'Texte' };
const GRAMMAIRES = { cpp: 'cpp', bash: 'bash', yaml: 'yaml', js: 'javascript' };

const echapper = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function Code({ x, titre, compact = false, lang = 'cpp' }) {
  const [wrap, setWrap] = useState(false);
  const [copie, setCopie] = useState(false);
  const html = useMemo(() => {
    const g = GRAMMAIRES[lang];
    return g ? Prism.highlight(x, Prism.languages[g], g) : echapper(x);
  }, [x, lang]);

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(x);
      setCopie(true);
      setTimeout(() => setCopie(false), 1500);
    } catch { /* presse-papiers indisponible (http sur mobile) */ }
  };

  return (
    <figure class={`overflow-hidden rounded-xl border border-slate-800 bg-slate-900 shadow-sm ${compact ? '' : 'my-4'}`}>
      <figcaption class="flex items-center gap-2 border-b border-slate-800 bg-slate-950/60 px-3 py-1.5 text-xs text-slate-400">
        <span class="flex-1 truncate">{titre || LIBELLES[lang] || lang}</span>
        <button
          type="button"
          onClick={() => setWrap(!wrap)}
          class={`rounded px-2 py-1 hover:bg-slate-800 ${wrap ? 'text-sky-300' : ''}`}
          title="Retour à la ligne automatique"
        >
          ↩ lignes
        </button>
        <button type="button" onClick={copier} class="rounded px-2 py-1 hover:bg-slate-800">
          {copie ? '✓ copié' : 'copier'}
        </button>
      </figcaption>
      <pre class={`code-cpp overflow-x-auto p-3 font-mono text-[12.5px] leading-relaxed sm:text-[13.5px] ${wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}`}>
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </figure>
  );
}
