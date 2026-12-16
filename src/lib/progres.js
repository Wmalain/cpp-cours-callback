import { createContext } from 'preact';
import { useContext } from 'preact/hooks';

// Progression : leçons lues, résultats d'exercices, état des flash cards.
export const ProgresContext = createContext(null);
export const useProgres = () => useContext(ProgresContext);

export const progresInitial = { lues: {}, exos: {}, cartes: {} };
