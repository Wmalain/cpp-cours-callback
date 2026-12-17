// Mise en forme légère du texte : `code`, **gras**, *italique*
const RE = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;

export function T({ x }) {
  if (!x) return null;
  return x.split(RE).map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 1)
      return (
        <code key={i} class="rounded box-decoration-clone [overflow-wrap:anywhere] bg-slate-200/70 px-1 py-0.5 font-mono text-[0.88em] text-pink-700 dark:bg-slate-800 dark:text-pink-300">
          {part.slice(1, -1)}
        </code>
      );
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
      return <strong key={i} class="font-semibold text-slate-900 dark:text-white"><T x={part.slice(2, -2)} /></strong>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2)
      return <em key={i}><T x={part.slice(1, -1)} /></em>;
    return part;
  });
}
