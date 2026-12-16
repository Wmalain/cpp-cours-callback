// Flash cards : recto (question) / verso (réponse, code optionnel).
// `lecon` correspond à l'id d'une leçon de lecons.js.

const c = String.raw;

export const flashcards = [
  // intro
  { id: 'fc01', lecon: 'intro', recto: "Qu'est-ce qu'un callback ?", verso: "Du code passé à une autre fonction, qui l'appellera **plus tard**. L'appelé décide quand, l'appelant décide quoi." },
  { id: 'fc02', lecon: 'intro', recto: 'Les 5 formes de callback en C++ ?', verso: 'Pointeur de fonction, foncteur, lambda, paramètre template, `std::function`.' },

  // pointeurs
  { id: 'fc03', lecon: 'pointeurs', recto: 'Déclarer `f`, pointeur vers une fonction `(int, int) -> int`', verso: 'Syntaxe brute ou alias :', code: c`int (*f)(int, int) = addition;
using Op = int (*)(int, int);` },
  { id: 'fc04', lecon: 'pointeurs', recto: 'Limite principale du pointeur de fonction ?', verso: "Il ne transporte **aucun état** : seulement une adresse de code. Et il peut être `nullptr`." },
  { id: 'fc05', lecon: 'pointeurs', recto: 'Appeler un pointeur de fonction nul ?', verso: '**Comportement indéfini**. Toujours tester `if (op != nullptr)` avant.' },

  // userdata
  { id: 'fc06', lecon: 'userdata', recto: 'À quoi sert le `void* userData` des API C ?', verso: "À transporter le **contexte** (l'état) du callback, puisqu'un pointeur de fonction n'en a pas." },
  { id: 'fc07', lecon: 'userdata', recto: 'Retrouver le contexte dans le callback ?', verso: 'Un `static_cast` vers le type réel :', code: c`auto* ctx = static_cast<MonType*>(data);` },
  { id: 'fc08', lecon: 'userdata', recto: 'Défaut du `void*` ?', verso: "Aucune sécurité de type : un mauvais cast = comportement indéfini, sans erreur de compilation." },

  // foncteurs
  { id: 'fc09', lecon: 'foncteurs', recto: "Qu'est-ce qu'un foncteur ?", verso: 'Un objet dont la classe surcharge `operator()`. Il s\'appelle comme une fonction et garde un état dans ses membres.' },
  { id: 'fc10', lecon: 'foncteurs', recto: 'Pourquoi un foncteur est-il souvent plus rapide qu\'un pointeur de fonction ?', verso: "Son type est connu à la compilation : le compilateur peut **inliner** l'appel." },
  { id: 'fc11', lecon: 'foncteurs', recto: 'Piège : la STL et l\'état des foncteurs', verso: 'Les algorithmes **copient** le foncteur : l\'original n\'est pas modifié. `std::for_each` renvoie sa copie.' },

  // lambdas
  { id: 'fc12', lecon: 'lambdas', recto: "Syntaxe complète d'une lambda ?", verso: '`[captures](params) mutable -> retour { corps }`' },
  { id: 'fc13', lecon: 'lambdas', recto: 'Différence entre `[x]` et `[&x]` ?', verso: '`[x]` copie la valeur **à la création** ; `[&x]` est une référence et voit les modifications ultérieures.' },
  { id: 'fc14', lecon: 'lambdas', recto: 'À quoi sert `mutable` ?', verso: "À modifier les **copies** capturées (l'`operator()` généré est `const` par défaut). L'original n'est pas modifié." },
  { id: 'fc15', lecon: 'lambdas', recto: 'Déplacer un `unique_ptr` dans une lambda ?', verso: 'Capture initialisée (C++14) :', code: c`auto f = [p = std::move(ptr)] { return *p; };` },
  { id: 'fc16', lecon: 'lambdas', recto: 'Quelle lambda se convertit en pointeur de fonction ?', verso: 'Uniquement une lambda **sans capture** `[]`.' },
  { id: 'fc17', lecon: 'lambdas', recto: "Qu'est-ce qu'une lambda, concrètement ?", verso: 'Une classe anonyme générée par le compilateur : les captures deviennent des membres, le corps devient `operator()`.' },

  // templates
  { id: 'fc18', lecon: 'templates', recto: 'Accepter n\'importe quel callable sans surcoût ?', verso: 'Un paramètre template :', code: c`template <typename F>
void repeter(int n, F&& f) { for (int i = 0; i < n; ++i) f(i); }` },
  { id: 'fc19', lecon: 'templates', recto: 'Concept C++20 pour « appelable avec un int » ?', verso: '`std::invocable<F, int>`, ou dans un template : `template <std::invocable<int> F>`.' },
  { id: 'fc20', lecon: 'templates', recto: 'À quoi sert `std::invoke` ?', verso: "À appeler **n'importe quel** callable avec la même syntaxe, y compris les pointeurs sur membre : `std::invoke(&A::m, obj, args)`." },
  { id: 'fc21', lecon: 'templates', recto: 'Limite des templates pour les callbacks ?', verso: 'Le type est figé à la compilation : impossible de **stocker** des callables de types différents dans un conteneur.' },

  // function
  { id: 'fc22', lecon: 'function', recto: "Qu'est-ce que `std::function<R(Args...)>` ?", verso: "Un conteneur qui peut stocker **n'importe quel callable copiable** de signature compatible (effacement de type)." },
  { id: 'fc23', lecon: 'function', recto: 'Appeler un `std::function` vide ?', verso: 'Lance `std::bad_function_call`. On teste avec `if (f)`.' },
  { id: 'fc24', lecon: 'function', recto: 'Comment vider un `std::function` ?', verso: '`f = nullptr;`' },
  { id: 'fc25', lecon: 'function', recto: "Qu'est-ce que l'effacement de type ?", verso: 'Cacher le type réel d\'un objet derrière une interface commune : tous les callables `int(int)` deviennent le même type `std::function<int(int)>`.' },
  { id: 'fc26', lecon: 'function', recto: 'Header de `std::function` ?', verso: '`#include <functional>`' },

  // membres
  { id: 'fc27', lecon: 'membres', recto: 'Déclarer et appeler un pointeur sur la méthode `void Lampe::regler(int)`', verso: 'Le `&` est obligatoire, les parenthèses aussi :', code: c`void (Lampe::*pm)(int) = &Lampe::regler;
(salon.*pm)(10);
(ptr->*pm)(20);` },
  { id: 'fc28', lecon: 'membres', recto: 'Façon recommandée d\'appeler une méthode depuis un callback ?', verso: 'Une lambda qui capture l\'objet :', code: c`std::function<void()> cb = [&salon] { salon.allumer(); };` },
  { id: 'fc29', lecon: 'membres', recto: '`std::bind_front` (C++20) ?', verso: 'Fixe les premiers arguments d\'un callable :', code: c`auto cb = std::bind_front(&Lampe::regler, &salon);
cb(50); // salon.regler(50)` },

  // evenements
  { id: 'fc30', lecon: 'evenements', recto: 'Pattern Observer avec `std::function` ?', verso: 'Un signal garde une collection de `std::function<void(Args...)>` et les appelle toutes dans `emettre(args...)`.' },
  { id: 'fc31', lecon: 'evenements', recto: 'Pourquoi `connecter` renvoie-t-il un id ?', verso: 'Pour pouvoir **se désabonner** plus tard avec `deconnecter(id)`.' },
  { id: 'fc32', lecon: 'evenements', recto: 'Danger de `deconnecter` pendant `emettre` ?', verso: "Invalidation des itérateurs → comportement indéfini. Solution simple : itérer sur une copie." },

  // pieges
  { id: 'fc33', lecon: 'pieges', recto: 'Danger n°1 des callbacks ?', verso: 'Le callback **survit** à ce qu\'il référence (variable locale, `this`) → référence pendante.' },
  { id: 'fc34', lecon: 'pieges', recto: 'Callback sûr sur un objet géré par `shared_ptr` ?', verso: 'Capturer un `weak_ptr` et le verrouiller :', code: c`std::weak_ptr<A> w = weak_from_this();
return [w] { if (auto p = w.lock()) p->faire(); };` },
  { id: 'fc35', lecon: 'pieges', recto: 'Cycle de références avec un callback ?', verso: 'A stocke un callback qui capture un `shared_ptr<A>` : A ne meurt jamais (fuite). Capturer un `weak_ptr`.' },
  { id: 'fc36', lecon: 'pieges', recto: 'C++20 : `[=]` et `this` ?', verso: 'La capture implicite de `this` par `[=]` est dépréciée. Écrire `[=, this]` ou `[*this]` (copie de l\'objet).' },
  { id: 'fc37', lecon: 'pieges', recto: 'Option de compilation pour détecter les références pendantes ?', verso: '`-fsanitize=address,undefined`' },

  // perf
  { id: 'fc38', lecon: 'perf', recto: 'Coût de `std::function` ?', verso: "Une indirection (non inlinable) + une allocation si le callable est trop gros pour la SBO." },
  { id: 'fc39', lecon: 'perf', recto: 'Template ou `std::function` ?', verso: 'Appelé immédiatement → **template**. Stocké / types hétérogènes → **`std::function`**.' },
  { id: 'fc40', lecon: 'perf', recto: 'Stocker un callable non copiable ?', verso: '`std::move_only_function` (C++23).' },
  { id: 'fc41', lecon: 'perf', recto: "Qu'est-ce que la SBO ?", verso: '*Small Buffer Optimization* : les petits callables sont stockés **dans** l\'objet `std::function`, sans allocation.' },
];
