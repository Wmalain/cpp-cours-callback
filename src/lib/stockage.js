import { useEffect, useState } from 'preact/hooks';

// Petit hook : état persistant dans le localStorage du navigateur
export function useStockage(cle, initial) {
  const [valeur, setValeur] = useState(() => {
    try {
      const brut = localStorage.getItem(cle);
      return brut ? JSON.parse(brut) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(cle, JSON.stringify(valeur)); } catch { /* quota / mode privé */ }
  }, [cle, valeur]);
  return [valeur, setValeur];
}

// Route courante à partir du hash : #/lecon/lambdas -> ['lecon', 'lambdas']
export function useRoute() {
  const lire = () => (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean);
  const [route, setRoute] = useState(lire);
  useEffect(() => {
    const maj = () => { setRoute(lire()); window.scrollTo(0, 0); };
    addEventListener('hashchange', maj);
    return () => removeEventListener('hashchange', maj);
  }, []);
  return route;
}
