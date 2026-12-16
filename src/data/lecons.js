// Contenu du cours, leçon par leçon.
//
// Blocs disponibles dans `blocs` :
//   { t: 'p', x }                    paragraphe (`code` et **gras** autorisés)
//   { t: 'h', x }                    sous-titre
//   { t: 'liste', items: [] }        liste à puces
//   { t: 'code', titre?, x }         bloc de code C++
//   { t: 'table', entetes, lignes }  tableau
//   { t: 'attention', x }            encadré "piège"
//   { t: 'astuce', x }               encadré "astuce"
//
// `retenir` : l'encadré à recopier à la main (points + code optionnel).
//
// Types d'exercices :
//   qcm    { q, code?, choix: [], bonne, explication }
//   trou   { q, code (avec ____), reponses: [], explication }
//   sortie { q, code, reponse, explication }   prédire ce qu'affiche le programme
//   ecrit  { q, indice?, solution }             à faire sur papier / PC

const c = String.raw;

export const lecons = [
  // ---------------------------------------------------------------- 0
  {
    id: 'intro',
    num: 0,
    titre: "Qu'est-ce qu'un callback ?",
    resume: 'Le principe, les usages, et les 5 formes en C++.',
    blocs: [
      {
        t: 'p',
        x: "Un **callback** (« fonction de rappel ») est **du code que tu passes à un autre code, pour qu'il l'appelle plus tard**. L'appelé ne sait pas *ce que* fait le callback, il sait seulement *quand* l'appeler.",
      },
      { t: 'h', x: 'Usages typiques' },
      {
        t: 'liste',
        items: [
          'Personnaliser un algorithme : `std::sort` avec un comparateur, `std::count_if` avec un prédicat.',
          'Réagir à un événement : clic, fin de téléchargement, timer.',
          "Programmation asynchrone : « appelle-moi quand c'est fini ».",
        ],
      },
      { t: 'h', x: 'Les 5 formes de callback en C++' },
      {
        t: 'table',
        entetes: ['Forme', 'État ?', 'Coût', 'Conteneur hétérogène ?'],
        lignes: [
          ['Pointeur de fonction', 'non (sauf `void*`)', 'très faible', 'oui, si même signature'],
          ['Foncteur', 'oui', 'nul (inline)', 'non'],
          ['Lambda', 'oui (captures)', 'nul (inline)', 'non'],
          ['Template `F&&`', 'oui', 'nul (inline)', 'non'],
          ['`std::function`', 'oui', 'indirection + allocation possible', '**oui**'],
        ],
      },
      {
        t: 'code',
        titre: 'Un premier callback : le comparateur de std::sort',
        x: c`#include <algorithm>
#include <iostream>
#include <vector>

bool decroissant(int a, int b) { return a > b; }

int main() {
    std::vector<int> v{4, 1, 3};
    std::sort(v.begin(), v.end(), decroissant); // sort "rappelle" decroissant
    for (int x : v) std::cout << x << ' ';      // 4 3 1
}`,
      },
    ],
    retenir: {
      points: [
        "Callback = code passé à une fonction, qui l'appellera **plus tard**.",
        "L'appelé décide **quand** appeler, l'appelant décide **quoi** faire.",
        '5 formes : pointeur de fonction, foncteur, lambda, template, `std::function`.',
        'Seul `std::function` permet de ranger des callables de types différents dans un même conteneur.',
      ],
    },
    exercices: [
      {
        type: 'qcm',
        q: 'Dans `std::sort(v.begin(), v.end(), decroissant)`, qui décide du moment où `decroissant` est appelée ?',
        choix: ['Le `main`', '`std::sort`', 'Le compilateur', 'Personne, elle est appelée une seule fois'],
        bonne: 1,
        explication: "C'est le principe du callback : on fournit la fonction, et c'est `std::sort` qui l'appelle quand il a besoin de comparer deux éléments.",
      },
      {
        type: 'qcm',
        q: 'Quelle forme de callback permet de stocker une lambda ET une fonction libre dans le même `std::vector` ?',
        choix: ['Un template', 'Un foncteur', '`std::function`', 'Une lambda'],
        bonne: 2,
        explication: '`std::function` efface le type réel du callable : tous les callables de même signature deviennent le même type.',
      },
      {
        type: 'ecrit',
        q: 'Écris un programme qui trie un `std::vector<std::string>` par **longueur croissante** en passant une fonction `plusCourt` à `std::sort`.',
        solution: c`#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

bool plusCourt(const std::string& a, const std::string& b) {
    return a.size() < b.size();
}

int main() {
    std::vector<std::string> mots{"banane", "kiwi", "ananas", "pomme"};
    std::sort(mots.begin(), mots.end(), plusCourt);
    for (const auto& m : mots) std::cout << m << ' ';
}`,
      },
    ],
  },

  // ---------------------------------------------------------------- 1
  {
    id: 'pointeurs',
    num: 1,
    titre: 'Les pointeurs de fonction',
    resume: "L'outil historique, hérité du C.",
    blocs: [
      {
        t: 'p',
        x: "Le nom d'une fonction se convertit implicitement en **pointeur** vers cette fonction. On peut donc le stocker dans une variable et le passer en paramètre.",
      },
      {
        t: 'liste',
        items: [
          'La syntaxe brute `int (*nom)(int, int)` est peu lisible, d\'où l\'intérêt de `using`.',
          'Un pointeur de fonction **peut être nul** : vérifie-le avant d\'appeler.',
          '**Limite majeure** : il ne transporte aucun état, seulement une adresse de code.',
        ],
      },
      {
        t: 'code',
        titre: 'Exemple à taper',
        x: c`#include <iostream>

int addition(int a, int b)       { return a + b; }
int multiplication(int a, int b) { return a * b; }

// Alias de type : plus lisible que int(*)(int, int)
using Operation = int (*)(int, int);

// Fonction qui reçoit un callback
int appliquer(int x, int y, Operation op) {
    if (op == nullptr) return 0;   // un pointeur de fonction peut être nul !
    return op(x, y);
}

int main() {
    std::cout << appliquer(3, 4, addition) << '\n';        // 7
    std::cout << appliquer(3, 4, &multiplication) << '\n'; // 12 (le & est optionnel)
    std::cout << appliquer(3, 4, nullptr) << '\n';         // 0

    int (*f)(int, int) = addition;   // syntaxe brute
    std::cout << f(10, 5) << '\n';   // 15

    Operation table[] = {addition, multiplication};
    for (Operation op : table) std::cout << op(6, 7) << ' ';
    std::cout << '\n';               // 13 42
}`,
      },
      {
        t: 'astuce',
        x: 'Lis la syntaxe de l\'intérieur vers l\'extérieur : `int (*f)(int, int)` → `f` est un **pointeur** (`*f`) vers une fonction qui prend `(int, int)` et renvoie `int`.',
      },
    ],
    retenir: {
      points: [
        'Le nom d\'une fonction = son adresse (le `&` est optionnel).',
        'Déclaration : `TypeRetour (*nom)(Params...)`.',
        'Alias moderne : `using Op = int (*)(int, int);`',
        'Peut valoir `nullptr` : **toujours vérifier** avant d\'appeler.',
        'Aucun état : seulement une adresse de code.',
      ],
      recopier: c`using Operation = int (*)(int, int);

int appliquer(int x, int y, Operation op) {
    if (op == nullptr) return 0;
    return op(x, y);
}`,
    },
    exercices: [
      {
        type: 'trou',
        q: 'Complète la déclaration : `p` est un pointeur vers une fonction qui prend un `double` et renvoie un `bool`.',
        code: c`bool estPositif(double x) { return x > 0; }

____ = estPositif;`,
        reponses: ['bool (*p)(double)', 'bool(*p)(double)'],
        explication: 'Syntaxe : `TypeRetour (*nom)(Params)`, donc `bool (*p)(double)`.',
      },
      {
        type: 'trou',
        q: "Complète l'alias de type équivalent avec `using`.",
        code: c`using Predicat = ____;`,
        reponses: ['bool (*)(double)', 'bool(*)(double)'],
        explication: "Dans un alias, on retire juste le nom : `bool (*)(double)`.",
      },
      {
        type: 'sortie',
        q: 'Qu\'affiche ce programme ?',
        code: c`int moins(int a, int b) { return a - b; }
int plus(int a, int b)  { return a + b; }

int main() {
    int (*ops[])(int, int) = {plus, moins};
    std::cout << ops[1](10, 3);
}`,
        reponse: '7',
        explication: '`ops[1]` est `moins`, donc `moins(10, 3)` = 7.',
      },
      {
        type: 'qcm',
        q: 'Que se passe-t-il si on appelle un pointeur de fonction qui vaut `nullptr` ?',
        choix: ['Il renvoie 0', 'Une exception est lancée', 'Comportement indéfini (crash probable)', 'Rien'],
        bonne: 2,
        explication: "Contrairement à `std::function` qui lance `bad_function_call`, un pointeur nul appelé donne un comportement indéfini.",
      },
      {
        type: 'ecrit',
        q: 'Écris une fonction `void pourChaque(int* tab, int n, void (*f)(int))` qui appelle `f` sur chaque élément, et teste-la avec une fonction `afficher`.',
        solution: c`#include <iostream>

void pourChaque(int* tab, int n, void (*f)(int)) {
    for (int i = 0; i < n; ++i) f(tab[i]);
}

void afficher(int x) { std::cout << x << '\n'; }

int main() {
    int t[] = {1, 2, 3};
    pourChaque(t, 3, afficher);
}`,
      },
    ],
  },

  // ---------------------------------------------------------------- 2
  {
    id: 'userdata',
    num: 2,
    titre: 'Contexte style C : le void* userData',
    resume: 'Comment les API C donnent un état à un callback.',
    blocs: [
      {
        t: 'p',
        x: "Comment donner un **état** à un pointeur de fonction ? Les bibliothèques C (GLFW, SDL, libcurl, pthread…) passent un `void*` en plus du pointeur : c'est le **contexte** ou *userData*. Tu le rencontreras dès que tu utiliseras une API C depuis du C++.",
      },
      {
        t: 'attention',
        x: "**Aucune sécurité de type** : si le `static_cast` vise le mauvais type, c'est un comportement indéfini. Le compilateur ne peut pas t'aider.",
      },
      {
        t: 'code',
        titre: 'Exemple à taper',
        x: c`#include <iostream>
#include <string>

// API "style C" : un pointeur de fonction + un void* pour le contexte
using CallbackProgression = void (*)(int pourcentage, void* userData);

void telecharger(CallbackProgression cb, void* userData) {
    for (int p = 0; p <= 100; p += 25)
        cb(p, userData);
}

struct BarreProgression {
    std::string nom;
    int nbAppels = 0;
};

void afficherProgression(int p, void* data) {
    auto* barre = static_cast<BarreProgression*>(data); // on "retrouve" le contexte
    ++barre->nbAppels;
    std::cout << barre->nom << " : " << p << "%\n";
}

int main() {
    BarreProgression barre{"fichier.zip"};
    telecharger(afficherProgression, &barre);
    std::cout << "Nombre d'appels : " << barre.nbAppels << '\n'; // 5
}`,
      },
      {
        t: 'astuce',
        x: "Une lambda **sans capture** peut servir de callback C, et le contexte passe par le `void*` : `telecharger([](int p, void* d){ ... }, &barre);`",
      },
    ],
    retenir: {
      points: [
        'Pointeur de fonction + `void* userData` = callback avec état, **style C**.',
        "L'appelant passe l'adresse de son contexte, le callback le récupère avec `static_cast<T*>(data)`.",
        'Aucune vérification de type : erreur de cast = comportement indéfini.',
        'En C++ pur, préférer foncteurs, lambdas ou `std::function`.',
      ],
      recopier: c`using Callback = void (*)(int valeur, void* userData);

void monCallback(int v, void* data) {
    auto* ctx = static_cast<MonContexte*>(data);
    // ... utiliser ctx
}`,
    },
    exercices: [
      {
        type: 'trou',
        q: 'Complète le cast pour retrouver le contexte.',
        code: c`void cb(int v, void* data) {
    auto* compteur = ____(data);
    *compteur += v;
}`,
        reponses: ['static_cast<int*>'],
        explication: '`static_cast<int*>(data)` convertit le `void*` vers le type réel du contexte.',
      },
      {
        type: 'sortie',
        q: 'Qu\'affiche ce programme ?',
        code: c`void ajouter(int v, void* data) {
    *static_cast<int*>(data) += v;
}

int main() {
    int total = 0;
    void (*cb)(int, void*) = ajouter;
    cb(5, &total);
    cb(7, &total);
    std::cout << total;
}`,
        reponse: '12',
        explication: 'Le contexte `total` est modifié via le `void*` : 0 + 5 + 7 = 12.',
      },
      {
        type: 'qcm',
        q: 'Pourquoi les API C utilisent-elles `void*` pour le contexte ?',
        choix: [
          'Pour aller plus vite',
          "Parce que le C n'a ni templates ni lambdas : `void*` peut pointer vers n'importe quel type",
          'Pour éviter les fuites mémoire',
          'Parce que le C++ l\'exige',
        ],
        bonne: 1,
        explication: "Le C n'a pas de généricité : `void*` est le seul moyen de transporter « n'importe quoi ».",
      },
      {
        type: 'ecrit',
        q: 'Écris `void repeter(int n, void (*cb)(int, void*), void* data)` qui appelle `cb(i, data)` pour i de 0 à n-1. Utilise-la pour remplir un `std::vector<int>` passé en contexte.',
        solution: c`#include <iostream>
#include <vector>

void repeter(int n, void (*cb)(int, void*), void* data) {
    for (int i = 0; i < n; ++i) cb(i, data);
}

void remplir(int i, void* data) {
    static_cast<std::vector<int>*>(data)->push_back(i * i);
}

int main() {
    std::vector<int> v;
    repeter(5, remplir, &v);
    for (int x : v) std::cout << x << ' '; // 0 1 4 9 16
}`,
      },
    ],
  },

  // ---------------------------------------------------------------- 3
  {
    id: 'foncteurs',
    num: 3,
    titre: 'Les foncteurs (objets-fonctions)',
    resume: 'Un objet qui s\'appelle comme une fonction, avec un état typé.',
    blocs: [
      {
        t: 'p',
        x: 'Un **foncteur** est un objet dont la classe surcharge `operator()`. Il s\'appelle comme une fonction **et il a un état** (ses membres). C\'est la solution C++ au problème du `void*`, et elle est typée.',
      },
      {
        t: 'p',
        x: "Bonus : le type étant connu à la compilation, le compilateur peut **inliner** l'appel. C'est souvent plus rapide qu'un pointeur de fonction.",
      },
      {
        t: 'code',
        titre: 'Exemple à taper',
        x: c`#include <algorithm>
#include <iostream>
#include <vector>

// Un foncteur = un objet qui surcharge operator()
class PlusGrandQue {
public:
    explicit PlusGrandQue(int seuil) : seuil_(seuil) {}
    bool operator()(int x) const { return x > seuil_; }
private:
    int seuil_;                 // l'état est stocké dans l'objet
};

struct Accumulateur {
    int total = 0;
    void operator()(int x) { total += x; }
};

int main() {
    std::vector<int> v{1, 8, 3, 12, 5, 20};

    PlusGrandQue plusDe5{5};
    std::cout << std::boolalpha << plusDe5(7) << '\n';    // true : s'appelle comme une fonction

    auto n = std::count_if(v.begin(), v.end(), PlusGrandQue{10});
    std::cout << "Éléments > 10 : " << n << '\n';        // 2

    // for_each renvoie le foncteur (copié) => on récupère son état
    Accumulateur acc = std::for_each(v.begin(), v.end(), Accumulateur{});
    std::cout << "Somme : " << acc.total << '\n';         // 49
}`,
      },
      {
        t: 'attention',
        x: "Les algorithmes de la STL **copient** les foncteurs. Si tu modifies l'état d'un foncteur passé à `count_if`, l'original n'est pas modifié. `for_each` est une exception : il **renvoie** sa copie.",
      },
    ],
    retenir: {
      points: [
        'Foncteur = classe avec `operator()`.',
        "L'état est dans les **membres** : typé, sûr, pas de `void*`.",
        'Type connu à la compilation → appel **inlinable**.',
        'La STL **copie** les foncteurs (sauf `for_each`, qui renvoie sa copie).',
        "Marquer `operator()` `const` s'il ne modifie pas l'état.",
      ],
      recopier: c`class PlusGrandQue {
public:
    explicit PlusGrandQue(int seuil) : seuil_(seuil) {}
    bool operator()(int x) const { return x > seuil_; }
private:
    int seuil_;
};`,
    },
    exercices: [
      {
        type: 'trou',
        q: "Complète la signature de l'opérateur d'appel.",
        code: c`struct Doubleur {
    int ____(int x) const { return 2 * x; }
};`,
        reponses: ['operator()'],
        explication: "C'est `operator()` qui rend l'objet appelable : `Doubleur{}(4)` vaut 8.",
      },
      {
        type: 'sortie',
        q: 'Qu\'affiche ce programme ?',
        code: c`struct Compteur {
    int n = 0;
    void operator()(int) { ++n; }
};

int main() {
    std::vector<int> v{1, 2, 3, 4};
    Compteur c;
    std::for_each(v.begin(), v.end(), c);
    std::cout << c.n;
}`,
        reponse: '0',
        explication: "`for_each` travaille sur une **copie** de `c`. L'original n'est pas modifié. Pour récupérer 4, il faut écrire `c = std::for_each(...)`.",
      },
      {
        type: 'qcm',
        q: 'Pourquoi un foncteur est-il souvent plus rapide qu\'un pointeur de fonction ?',
        choix: [
          'Il est alloué sur la pile',
          "Son type unique permet au compilateur d'inliner l'appel",
          'Il utilise moins de mémoire',
          'Il est toujours `constexpr`',
        ],
        bonne: 1,
        explication: "Avec un pointeur, la cible n'est connue qu'à l'exécution. Avec un foncteur, le type désigne précisément le code à appeler.",
      },
      {
        type: 'ecrit',
        q: 'Écris un foncteur `EntreBornes` construit avec `min` et `max`, qui renvoie `true` si un entier est dans `[min, max]`. Utilise-le avec `std::count_if`.',
        solution: c`#include <algorithm>
#include <iostream>
#include <vector>

class EntreBornes {
public:
    EntreBornes(int min, int max) : min_(min), max_(max) {}
    bool operator()(int x) const { return x >= min_ && x <= max_; }
private:
    int min_, max_;
};

int main() {
    std::vector<int> v{1, 5, 9, 12, 7};
    std::cout << std::count_if(v.begin(), v.end(), EntreBornes{5, 10}); // 3
}`,
      },
    ],
  },

  // ---------------------------------------------------------------- 4
  {
    id: 'lambdas',
    num: 4,
    titre: 'Les lambdas',
    resume: 'Un foncteur que le compilateur écrit pour toi.',
    blocs: [
      {
        t: 'p',
        x: "Une lambda est **un foncteur que le compilateur écrit pour toi**. `[facteur](int x){ return x * facteur; }` génère une classe anonyme avec un membre `facteur` et un `operator()`.",
      },
      { t: 'p', x: 'Syntaxe : `[captures](paramètres) mutable -> retour { corps }`' },
      {
        t: 'table',
        entetes: ['Capture', 'Signification'],
        lignes: [
          ['`[]`', 'rien'],
          ['`[x]`', '`x` par copie (figée à la création)'],
          ['`[&x]`', '`x` par référence'],
          ['`[=]` / `[&]`', 'tout ce qui est utilisé, par copie / par référence'],
          ['`[=, &b]`', 'tout par copie sauf `b`'],
          ['`[p = std::move(u)]`', 'capture initialisée (C++14)'],
          ['`[this]` / `[*this]`', "l'objet courant, par pointeur / par copie (C++17)"],
        ],
      },
      {
        t: 'code',
        titre: 'Exemple à taper',
        x: c`#include <iostream>
#include <memory>
#include <string>

int main() {
    // [captures](paramètres) -> type_retour { corps }
    auto carre = [](int x) -> int { return x * x; };
    std::cout << carre(5) << '\n';                        // 25

    int facteur = 3;
    auto parValeur    = [facteur](int x)  { return x * facteur; }; // copie au moment de la création
    auto parReference = [&facteur](int x) { return x * facteur; }; // référence vers la variable
    facteur = 10;
    std::cout << parValeur(2) << ' ' << parReference(2) << '\n';   // 6 20

    // mutable : permet de modifier la COPIE capturée
    int compteur = 0;
    auto incrementer = [compteur]() mutable { return ++compteur; };
    incrementer();
    incrementer();
    std::cout << incrementer() << " / original : " << compteur << '\n'; // 3 / original : 0

    // Capture avec initialisation (C++14) : idéal pour déplacer un unique_ptr
    auto ptr = std::make_unique<std::string>("je suis unique");
    auto avecMove = [p = std::move(ptr)] { return *p; };
    std::cout << avecMove() << " (ptr est maintenant " << (ptr ? "valide" : "nul") << ")\n";

    // Lambda générique (C++14) : paramètres auto
    auto somme = [](const auto& a, const auto& b) { return a + b; };
    std::cout << somme(1, 2) << ' ' << somme(std::string("ab"), std::string("cd")) << '\n'; // 3 abcd

    // Une lambda SANS capture se convertit en pointeur de fonction
    int (*fp)(int) = [](int x) { return x + 1; };
    std::cout << fp(41) << '\n';                          // 42

    // Captures globales : [=] tout par copie, [&] tout par référence, mélange possible
    int a = 1, b = 2;
    auto mix = [=, &b]() { b = a + 10; };                 // a copié, b par référence
    mix();
    std::cout << b << '\n';                               // 11
}`,
      },
      {
        t: 'astuce',
        x: 'La conversion en pointeur de fonction n\'existe que pour les lambdas **sans capture**. C\'est ce qui permet de passer une lambda à une API C.',
      },
    ],
    retenir: {
      points: [
        'Syntaxe : `[captures](params) mutable -> retour { corps }`.',
        '`[x]` copie **au moment de la création** ; `[&x]` voit les modifications ultérieures.',
        '`mutable` permet de modifier les **copies** capturées (pas l\'original).',
        '`[p = std::move(u)]` : capture initialisée, pour déplacer un `unique_ptr`.',
        'Paramètres `auto` → lambda générique.',
        'Sans capture → convertible en pointeur de fonction.',
        'Chaque lambda a un **type unique** : on la stocke avec `auto`.',
      ],
      recopier: c`int facteur = 3;
auto parValeur    = [facteur](int x)  { return x * facteur; };
auto parReference = [&facteur](int x) { return x * facteur; };
auto compteur     = [n = 0]() mutable { return ++n; };`,
    },
    exercices: [
      {
        type: 'sortie',
        q: 'Qu\'affiche ce programme ?',
        code: c`int x = 1;
auto f = [x] { return x * 10; };
x = 5;
std::cout << f();`,
        reponse: '10',
        explication: '`[x]` copie la valeur **au moment de la création** de la lambda (x valait 1).',
      },
      {
        type: 'sortie',
        q: 'Et celui-ci ?',
        code: c`int x = 1;
auto f = [&x] { return x * 10; };
x = 5;
std::cout << f();`,
        reponse: '50',
        explication: '`[&x]` est une référence : la lambda voit la nouvelle valeur 5.',
      },
      {
        type: 'trou',
        q: 'Ce code ne compile pas. Quel mot-clé manque-t-il ?',
        code: c`int n = 0;
auto inc = [n]() ____ { return ++n; };`,
        reponses: ['mutable'],
        explication: "Par défaut, l'`operator()` généré est `const` : il faut `mutable` pour modifier la copie capturée.",
      },
      {
        type: 'qcm',
        q: 'Laquelle de ces lambdas peut être convertie en `int (*)(int)` ?',
        choix: ['`[x](int a) { return a + x; }`', '`[&](int a) { return a; }`', '`[](int a) { return a * 2; }`', '`[=](int a) { return a; }`'],
        bonne: 2,
        explication: 'Seule une lambda **sans aucune capture** est convertible en pointeur de fonction.',
      },
      {
        type: 'trou',
        q: 'Complète la capture pour **déplacer** `ptr` (un `std::unique_ptr<int>`) dans la lambda.',
        code: c`auto f = [____] { return *p; };`,
        reponses: ['p = std::move(ptr)', 'p=std::move(ptr)'],
        explication: 'La capture initialisée `p = std::move(ptr)` crée un membre `p` à partir de `ptr` déplacé.',
      },
      {
        type: 'ecrit',
        q: 'Avec `std::sort` et une lambda, trie un `std::vector<std::pair<std::string,int>>` (nom, âge) par âge décroissant.',
        solution: c`#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::pair<std::string, int>> gens{{"Ana", 30}, {"Bob", 25}, {"Cy", 41}};
    std::sort(gens.begin(), gens.end(),
              [](const auto& a, const auto& b) { return a.second > b.second; });
    for (const auto& [nom, age] : gens) std::cout << nom << ' ' << age << '\n';
}`,
      },
    ],
  },

  // ---------------------------------------------------------------- 5
  {
    id: 'templates',
    num: 5,
    titre: 'Recevoir un callback : templates et concepts',
    resume: "Accepter n'importe quel callable, sans surcoût.",
    blocs: [
      {
        t: 'p',
        x: "Comment écrire une fonction qui accepte **n'importe quel** callable : pointeur, foncteur ou lambda ? Première solution, le **template**. Chaque lambda a un type unique, et le compilateur génère une version de la fonction par type : **zéro surcoût**, appel inlinable.",
      },
      {
        t: 'p',
        x: 'En C++20, les **concepts** (`std::invocable`, `std::predicate`) documentent ce qui est attendu et donnent des messages d\'erreur lisibles.',
      },
      {
        t: 'code',
        titre: 'Exemple à taper',
        x: c`#include <concepts>
#include <functional>
#include <iostream>
#include <vector>

// 1) Template classique : accepte n'importe quel "callable"
template <typename F>
void repeter(int n, F&& f) {
    for (int i = 0; i < n; ++i) f(i);
}

// 2) Avec un concept (C++20) : erreur claire si le callable ne convient pas
template <std::invocable<int> F>
void pourChaquePair(const std::vector<int>& v, F f) {
    for (int x : v)
        if (x % 2 == 0) std::invoke(f, x);
}

// 3) Syntaxe abrégée C++20
void executer(std::invocable auto f) { f(); }

// 4) Contraindre aussi le type de retour
template <typename F>
    requires std::predicate<F, int>
int compterSi(const std::vector<int>& v, F pred) {
    int n = 0;
    for (int x : v) if (pred(x)) ++n;
    return n;
}

int main() {
    repeter(3, [](int i) { std::cout << "Tour " << i << '\n'; });

    std::vector<int> v{1, 2, 3, 4, 5, 6};
    pourChaquePair(v, [](int x) { std::cout << x << " est pair\n"; });

    executer([] { std::cout << "Exécuté !\n"; });

    std::cout << compterSi(v, [](int x) { return x > 3; }) << '\n'; // 3

    // pourChaquePair(v, [](std::string s) {}); // décommente : erreur de concept lisible
}`,
      },
      {
        t: 'attention',
        x: "**Limite des templates** : le type est figé à la compilation. Impossible d'écrire `std::vector<???> callbacks;` pour y ranger une lambda, un foncteur et une fonction libre. C'est là qu'intervient `std::function`.",
      },
    ],
    retenir: {
      points: [
        '`template <typename F> void g(F&& f)` : accepte tout callable, **zéro surcoût**.',
        '`std::invocable<F, Args...>` : F est appelable avec ces arguments.',
        '`std::predicate<F, Args...>` : idem, et renvoie un booléen.',
        'Syntaxe abrégée : `void g(std::invocable auto f)`.',
        '`std::invoke(f, args...)` appelle uniformément tout callable (y compris les pointeurs sur membre).',
        'Limite : impossible de **stocker** des callables de types différents.',
      ],
      recopier: c`template <std::invocable<int> F>
void pourChaque(const std::vector<int>& v, F f) {
    for (int x : v) std::invoke(f, x);
}`,
    },
    exercices: [
      {
        type: 'trou',
        q: 'Complète le concept pour exiger un callable appelable avec un `int`.',
        code: c`template <____ F>
void appliquer(F f) { f(42); }`,
        reponses: ['std::invocable<int>'],
        explication: '`std::invocable<int>` vérifie que `f(int)` est une expression valide.',
      },
      {
        type: 'qcm',
        q: 'Quel est le principal avantage d\'un paramètre template `F` par rapport à `std::function` ?',
        choix: ['On peut le stocker dans un vector', 'Zéro surcoût : l\'appel peut être inliné', 'Il accepte les callables non copiables seulement', 'Il fonctionne en C'],
        bonne: 1,
        explication: 'Le compilateur connaît le type exact du callable et peut inliner son code.',
      },
      {
        type: 'sortie',
        q: 'Qu\'affiche ce programme ?',
        code: c`template <typename F>
int appliquerDeuxFois(F f, int x) { return f(f(x)); }

int main() {
    std::cout << appliquerDeuxFois([](int v) { return v + 3; }, 1);
}`,
        reponse: '7',
        explication: 'f(1) = 4, puis f(4) = 7.',
      },
      {
        type: 'ecrit',
        q: 'Écris `template<std::invocable F> bool reessayer(int n, F f)` qui appelle `f` jusqu\'à ce qu\'elle renvoie `true`, au plus `n` fois. Teste-la avec une lambda qui réussit au 3e appel.',
        indice: 'Utilise une lambda `mutable` avec un compteur capturé.',
        solution: c`#include <concepts>
#include <iostream>

template <std::invocable F>
bool reessayer(int n, F f) {
    for (int i = 0; i < n; ++i)
        if (f()) return true;
    return false;
}

int main() {
    auto tentative = [essai = 0]() mutable {
        ++essai;
        std::cout << "Essai " << essai << '\n';
        return essai == 3;
    };
    std::cout << std::boolalpha << reessayer(5, tentative) << '\n'; // true
}`,
      },
    ],
  },

  // ---------------------------------------------------------------- 6
  {
    id: 'function',
    num: 6,
    titre: 'std::function',
    resume: 'Le conteneur universel de callables.',
    blocs: [
      {
        t: 'p',
        x: "`std::function<R(Args...)>` (dans `<functional>`) peut contenir **n'importe quel callable copiable** de signature compatible : fonction libre, foncteur, lambda avec captures, résultat de `std::bind`, pointeur sur membre.",
      },
      {
        t: 'p',
        x: "La technique s'appelle l'**effacement de type** (*type erasure*) : le type réel du callable est « caché » derrière une interface commune.",
      },
      {
        t: 'liste',
        items: [
          'Par défaut il est **vide** : teste-le avec `if (f)`. L\'appeler vide lance `std::bad_function_call`.',
          'On peut le réaffecter avec un callable d\'un autre type.',
          'Il est **copiable** : copier un `std::function` copie aussi le callable et ses captures.',
          'Conversions d\'arguments et de retour permises si elles sont implicites.',
        ],
      },
      {
        t: 'code',
        titre: 'Exemple à taper',
        x: c`#include <functional>
#include <iostream>
#include <vector>

int doubler(int x) { return 2 * x; }

struct Tripler {
    int operator()(int x) const { return 3 * x; }
};

int main() {
    // std::function<TypeRetour(TypesParamètres...)>
    std::function<int(int)> f;              // vide par défaut

    if (!f) std::cout << "f est vide\n";
    try {
        f(1);                               // appeler un std::function vide...
    } catch (const std::bad_function_call& e) {
        std::cout << "Exception : " << e.what() << '\n';
    }

    f = doubler;     std::cout << f(5) << '\n';                 // 10  (fonction libre)
    f = Tripler{};   std::cout << f(5) << '\n';                 // 15  (foncteur)
    int decalage = 100;
    f = [decalage](int x) { return x + decalage; };
    std::cout << f(5) << '\n';                                  // 105 (lambda avec capture)

    // Le grand intérêt : stocker des callables DE TYPES DIFFÉRENTS dans un même conteneur
    std::vector<std::function<int(int)>> pipeline{
        doubler,
        Tripler{},
        [](int x) { return x - 1; }
    };
    int valeur = 1;
    for (const auto& etape : pipeline) valeur = etape(valeur);
    std::cout << "Pipeline : " << valeur << '\n';               // ((1*2)*3)-1 = 5

    // Conversions de paramètres autorisées si compatibles
    std::function<double(double)> g = [](int x) { return x * 2; }; // double -> int -> double
    std::cout << g(3.9) << '\n';                                // 6

    f = nullptr;                                                // on peut le vider
    std::cout << std::boolalpha << static_cast<bool>(f) << '\n';// false
}`,
      },
    ],
    retenir: {
      points: [
        '`#include <functional>` puis `std::function<Retour(Params...)>`.',
        'Contient **tout callable copiable** de signature compatible.',
        "Principe : **effacement de type** (type erasure).",
        'Vide par défaut ; `if (f)` pour tester ; appel à vide → `std::bad_function_call`.',
        '`f = nullptr;` pour le vider.',
        'Usage phare : `std::vector<std::function<...>>` de callables hétérogènes.',
      ],
      recopier: c`std::function<int(int)> f;
if (!f) { /* vide */ }
f = [](int x) { return x * 2; };
std::vector<std::function<int(int)>> v{f, Tripler{}, doubler};`,
    },
    exercices: [
      {
        type: 'trou',
        q: 'Déclare `f`, un `std::function` qui prend deux `int` et renvoie un `bool`.',
        code: c`____ f = [](int a, int b) { return a < b; };`,
        reponses: ['std::function<bool(int,int)>', 'std::function<bool(int, int)>'],
        explication: 'La signature s\'écrit comme un type de fonction : `bool(int, int)`.',
      },
      {
        type: 'qcm',
        q: 'Que se passe-t-il quand on appelle un `std::function` vide ?',
        choix: ['Il renvoie une valeur par défaut', 'Il lance `std::bad_function_call`', 'Comportement indéfini', 'Erreur de compilation'],
        bonne: 1,
        explication: "C'est une différence importante avec les pointeurs de fonction nuls.",
      },
      {
        type: 'sortie',
        q: 'Qu\'affiche ce programme ?',
        code: c`std::vector<std::function<int(int)>> etapes{
    [](int x) { return x + 1; },
    [](int x) { return x * 10; },
};
int v = 2;
for (auto& e : etapes) v = e(v);
std::cout << v;`,
        reponse: '30',
        explication: '(2 + 1) * 10 = 30.',
      },
      {
        type: 'qcm',
        q: 'Lequel de ces callables ne peut **pas** être stocké dans un `std::function<int()>` ?',
        choix: [
          '`[] { return 1; }`',
          '`[x = 5] { return x; }`',
          '`[p = std::make_unique<int>(1)] { return *p; }`',
          'Une fonction `int f();`',
        ],
        bonne: 2,
        explication: "Une lambda qui capture un `unique_ptr` n'est pas copiable. `std::function` exige un callable copiable (voir `std::move_only_function`, leçon 10).",
      },
      {
        type: 'ecrit',
        q: 'Calculatrice : crée une `std::map<char, std::function<double(double,double)>>` pour `+ - * /`, puis lis une expression comme `3 * 4` au clavier et affiche le résultat.',
        solution: c`#include <functional>
#include <iostream>
#include <map>

int main() {
    std::map<char, std::function<double(double, double)>> ops{
        {'+', [](double a, double b) { return a + b; }},
        {'-', [](double a, double b) { return a - b; }},
        {'*', [](double a, double b) { return a * b; }},
        {'/', [](double a, double b) { return a / b; }},
    };
    double a, b;
    char op;
    std::cin >> a >> op >> b;
    if (auto it = ops.find(op); it != ops.end())
        std::cout << it->second(a, b) << '\n';
    else
        std::cout << "Opérateur inconnu\n";
}`,
      },
    ],
  },

  // ---------------------------------------------------------------- 7
  {
    id: 'membres',
    num: 7,
    titre: 'Callbacks vers des méthodes',
    resume: '6 façons d\'associer une méthode à un objet.',
    blocs: [
      {
        t: 'p',
        x: "Une méthode a besoin d'un objet (`this`). Un `&Lampe::regler` seul ne suffit donc pas, il faut l'associer à une instance. Voici 6 façons de le faire, de la plus brute à la plus moderne.",
      },
      {
        t: 'astuce',
        x: 'En pratique, **privilégie la lambda (n°3)** : c\'est la plus lisible et la mieux optimisée.',
      },
      {
        t: 'code',
        titre: 'Exemple à taper',
        x: c`#include <functional>
#include <iostream>
#include <string>

class Lampe {
public:
    explicit Lampe(std::string nom) : nom_(std::move(nom)) {}
    void allumer()              { std::cout << nom_ << " allumée\n"; }
    void regler(int intensite)  { std::cout << nom_ << " -> intensité " << intensite << '\n'; }
private:
    std::string nom_;
};

int main() {
    Lampe salon{"Salon"};

    // 1) Pointeur sur fonction membre (syntaxe brute)
    void (Lampe::*pm)(int) = &Lampe::regler;
    (salon.*pm)(10);                         // via un objet
    Lampe* p = &salon;
    (p->*pm)(20);                            // via un pointeur

    // 2) std::invoke (C++17) : syntaxe uniforme pour TOUT callable
    std::invoke(&Lampe::regler, salon, 30);

    // 3) Lambda qui capture l'objet : la solution recommandée
    std::function<void()> cb1 = [&salon] { salon.allumer(); };
    cb1();

    // 4) std::bind (ancien style, à connaître pour lire du code existant)
    using namespace std::placeholders;
    std::function<void(int)> cb2 = std::bind(&Lampe::regler, &salon, _1);
    cb2(40);

    // 5) std::bind_front (C++20) : plus simple que bind
    std::function<void(int)> cb3 = std::bind_front(&Lampe::regler, &salon);
    cb3(50);

    // 6) L'objet devient le premier paramètre
    std::function<void(Lampe&, int)> cb4 = &Lampe::regler;
    Lampe cuisine{"Cuisine"};
    cb4(cuisine, 60);
}`,
      },
      {
        t: 'attention',
        x: 'Les parenthèses de `(salon.*pm)(10)` sont **obligatoires** : `salon.*pm(10)` ne compile pas, à cause de la priorité des opérateurs.',
      },
    ],
    retenir: {
      points: [
        'Pointeur sur membre : `void (Lampe::*pm)(int) = &Lampe::regler;` (le `&` est **obligatoire**).',
        'Appel : `(obj.*pm)(args)` ou `(ptr->*pm)(args)`.',
        '`std::invoke(&Lampe::regler, obj, args)` : syntaxe uniforme.',
        '**Recommandé** : `[&obj] { obj.methode(); }`.',
        '`std::bind_front(&Classe::m, &obj)` (C++20) > `std::bind`.',
        '`std::function<void(Lampe&, int)> f = &Lampe::regler;` : l\'objet devient le 1er paramètre.',
      ],
      recopier: c`void (Lampe::*pm)(int) = &Lampe::regler;
(salon.*pm)(10);
std::function<void()> cb = [&salon] { salon.allumer(); };
auto cb2 = std::bind_front(&Lampe::regler, &salon);`,
    },
    exercices: [
      {
        type: 'trou',
        q: 'Complète l\'appel via le pointeur sur membre `pm` et l\'objet `salon`.',
        code: c`void (Lampe::*pm)(int) = &Lampe::regler;
____(75);`,
        reponses: ['(salon.*pm)'],
        explication: 'Il faut les parenthèses : `(salon.*pm)(75)`.',
      },
      {
        type: 'trou',
        q: 'Complète avec `std::bind_front` pour obtenir un callable qui prend seulement l\'intensité.',
        code: c`std::function<void(int)> f = ____;`,
        reponses: ['std::bind_front(&Lampe::regler, &salon)', 'std::bind_front(&Lampe::regler,&salon)', 'std::bind_front(&Lampe::regler, salon)', 'std::bind_front(&Lampe::regler,salon)'],
        explication: '`bind_front` fixe les premiers arguments : la méthode et l\'objet.',
      },
      {
        type: 'qcm',
        q: 'Quelle est la façon recommandée de créer un `std::function<void()>` qui appelle `salon.allumer()` ?',
        choix: ['`std::bind(&Lampe::allumer, &salon)`', '`[&salon] { salon.allumer(); }`', '`&Lampe::allumer`', '`salon.allumer`'],
        bonne: 1,
        explication: 'La lambda est la plus lisible et la plus facile à optimiser pour le compilateur.',
      },
      {
        type: 'ecrit',
        q: 'Crée une classe `Compteur` avec une méthode `void ajouter(int n)`. Stocke dans un `std::vector<std::function<void(int)>>` trois callbacks vers `ajouter` sur **trois compteurs différents**, appelle-les tous avec 5, puis affiche les totaux.',
        solution: c`#include <functional>
#include <iostream>
#include <vector>

class Compteur {
public:
    void ajouter(int n) { total_ += n; }
    int total() const { return total_; }
private:
    int total_ = 0;
};

int main() {
    Compteur a, b, c;
    std::vector<std::function<void(int)>> cbs{
        [&a](int n) { a.ajouter(n); },
        std::bind_front(&Compteur::ajouter, &b),
        [&c](int n) { c.ajouter(n * 2); },
    };
    for (auto& cb : cbs) cb(5);
    std::cout << a.total() << ' ' << b.total() << ' ' << c.total() << '\n'; // 5 5 10
}`,
      },
    ],
  },

  // ---------------------------------------------------------------- 8
  {
    id: 'evenements',
    num: 8,
    titre: "Cas pratique : système d'événements",
    resume: 'Le pattern Observer avec std::function.',
    blocs: [
      {
        t: 'p',
        x: "C'est l'usage le plus courant de `std::function` en vrai code : interfaces graphiques, moteurs de jeu, réseau. On construit un `Signal` générique grâce à un **template variadique**. Chaque abonnement renvoie un **identifiant**, qui sert ensuite à se désabonner.",
      },
      {
        t: 'code',
        titre: 'Exemple à taper',
        x: c`#include <functional>
#include <iostream>
#include <map>
#include <string>

// Un "signal" générique : on y connecte des callbacks, puis on les déclenche tous
template <typename... Args>
class Signal {
public:
    using Slot = std::function<void(Args...)>;
    using Id   = std::size_t;

    Id connecter(Slot slot) {
        Id id = prochainId_++;
        slots_.emplace(id, std::move(slot));
        return id;                           // l'id permet de se déconnecter plus tard
    }
    void deconnecter(Id id) { slots_.erase(id); }

    void emettre(Args... args) const {
        for (const auto& [id, slot] : slots_) slot(args...);
    }
private:
    std::map<Id, Slot> slots_;
    Id prochainId_ = 0;
};

class Bouton {
public:
    explicit Bouton(std::string nom) : nom_(std::move(nom)) {}
    Signal<const std::string&> clique;       // événement public
    void cliquer() { clique.emettre(nom_); }
private:
    std::string nom_;
};

class Journal {
public:
    void enregistrer(const std::string& nom) {
        std::cout << "[LOG] clic sur " << nom << '\n';
        ++nb_;
    }
    int nb() const { return nb_; }
private:
    int nb_ = 0;
};

int main() {
    Bouton ok{"OK"};
    Journal journal;

    auto idMessage = ok.clique.connecter([](const std::string& nom) {
        std::cout << "Le bouton " << nom << " a été cliqué !\n";
    });
    ok.clique.connecter([&journal](const std::string& nom) { journal.enregistrer(nom); });

    ok.cliquer();                 // les 2 callbacks sont appelés
    ok.clique.deconnecter(idMessage);
    ok.cliquer();                 // seul le journal réagit

    std::cout << "Clics journalisés : " << journal.nb() << '\n'; // 2
}`,
      },
      {
        t: 'attention',
        x: "Limite de cette version : si un callback appelle `deconnecter` **pendant** `emettre`, l'itérateur de la `map` est invalidé (comportement indéfini). Les vraies bibliothèques (Qt, Boost.Signals2) gèrent ce cas.",
      },
    ],
    retenir: {
      points: [
        'Pattern **Observer** : un sujet notifie une liste d\'abonnés.',
        '`template <typename... Args>` + `std::function<void(Args...)>` = signal générique.',
        '`connecter` renvoie un **id** ; `deconnecter(id)` retire l\'abonné.',
        '`emettre(args...)` appelle tous les slots.',
        'Piège : modifier la liste **pendant** l\'émission invalide les itérateurs.',
      ],
      recopier: c`template <typename... Args>
class Signal {
public:
    using Slot = std::function<void(Args...)>;
    std::size_t connecter(Slot s) { slots_.emplace(id_, std::move(s)); return id_++; }
    void deconnecter(std::size_t id) { slots_.erase(id); }
    void emettre(Args... a) const { for (auto& [id, s] : slots_) s(a...); }
private:
    std::map<std::size_t, Slot> slots_;
    std::size_t id_ = 0;
};`,
    },
    exercices: [
      {
        type: 'trou',
        q: 'Complète le type de slot pour un signal qui transmet un `int` et un `std::string`.',
        code: c`using Slot = ____;`,
        reponses: ['std::function<void(int,std::string)>', 'std::function<void(int, std::string)>'],
        explication: 'Un slot ne renvoie rien (`void`) et reçoit les arguments de l\'événement.',
      },
      {
        type: 'sortie',
        q: 'Avec la classe `Signal` de la leçon, qu\'affiche ce code ?',
        code: c`Signal<int> s;
int total = 0;
auto id = s.connecter([&total](int v) { total += v; });
s.connecter([&total](int v) { total += 2 * v; });
s.emettre(1);
s.deconnecter(id);
s.emettre(10);
std::cout << total;`,
        reponse: '23',
        explication: '1er emettre : 1 + 2 = 3. Après déconnexion du premier slot : 3 + 20 = 23.',
      },
      {
        type: 'qcm',
        q: "Pourquoi utiliser une `std::map<Id, Slot>` plutôt qu'un `std::vector<Slot>` ?",
        choix: [
          'Pour aller plus vite',
          "Pour pouvoir retirer un abonné précis via son id, sans décaler les autres",
          'Parce que `std::function` ne va pas dans un vector',
          'Pour trier les callbacks par ordre alphabétique',
        ],
        bonne: 1,
        explication: "Dans un vector, supprimer un élément décale les indices. L'id stable de la map règle le problème.",
      },
      {
        type: 'ecrit',
        q: 'Signal robuste : modifie `emettre` pour qu\'un callback puisse appeler `deconnecter` sur lui-même pendant l\'émission sans comportement indéfini.',
        indice: 'Le plus simple : itérer sur une **copie** de la map.',
        solution: c`void emettre(Args... args) {
    auto copie = slots_;                 // on itère sur une copie
    for (const auto& [id, slot] : copie)
        if (slots_.count(id))            // ignoré s'il a été déconnecté entre-temps
            slot(args...);
}`,
      },
    ],
  },

  // ---------------------------------------------------------------- 9
  {
    id: 'pieges',
    num: 9,
    titre: 'Les pièges : durée de vie',
    resume: 'Le callback survit à ce qu\'il référence.',
    blocs: [
      {
        t: 'p',
        x: "Le danger n°1 des callbacks : **le callback survit à ce qu'il référence**. Il est souvent appelé *plus tard*, alors que la variable ou l'objet capturé peut avoir été détruit entre-temps.",
      },
      { t: 'h', x: 'Les 4 règles' },
      {
        t: 'liste',
        items: [
          'Si le callback est **stocké** ou **retourné**, ne capture pas les variables locales par référence (`[&]`).',
          '`[this]` est une référence déguisée. Si l\'objet peut mourir avant le callback, utilise un `std::weak_ptr`.',
          'Capturer un `shared_ptr` par copie garde l\'objet vivant. Attention aux **cycles** (A garde un callback qui garde A) : fuite mémoire. `weak_ptr` règle aussi ce problème.',
          'En C++20, `[=]` ne capture plus `this` implicitement (déprécié). Écris `[=, this]` ou `[*this]`.',
        ],
      },
      {
        t: 'code',
        titre: 'Exemple à taper',
        x: c`#include <functional>
#include <iostream>
#include <memory>
#include <string>

// PIÈGE 1 : capturer par référence une variable locale qui va mourir
std::function<int()> creerCompteurDangereux() {
    int compte = 0;
    return [&compte] { return ++compte; };  // ⚠ référence pendante => comportement indéfini
}
std::function<int()> creerCompteurCorrect() {
    int compte = 0;
    return [compte]() mutable { return ++compte; }; // copie : OK
}

// PIÈGE 2 : un callback qui survit à l'objet qu'il utilise
class Capteur : public std::enable_shared_from_this<Capteur> {
public:
    explicit Capteur(std::string nom) : nom_(std::move(nom)) {}
    ~Capteur() { std::cout << "~Capteur(" << nom_ << ")\n"; }

    std::function<void()> callbackDangereux() {
        return [this] { std::cout << nom_ << '\n'; };  // ⚠ this peut être détruit
    }

    std::function<void()> callbackSur() {
        std::weak_ptr<Capteur> faible = weak_from_this(); // ne prolonge pas la vie de l'objet
        return [faible] {
            if (auto fort = faible.lock())
                std::cout << "Mesure de " << fort->nom_ << '\n';
            else
                std::cout << "Capteur détruit : callback ignoré\n";
        };
    }
private:
    std::string nom_;
};

int main() {
    auto c = creerCompteurCorrect();
    c();
    std::cout << c() << '\n';               // 2

    std::function<void()> cb;
    {
        auto capteur = std::make_shared<Capteur>("Température");
        cb = capteur->callbackSur();
        cb();                               // Mesure de Température
    }                                       // ~Capteur(Température)
    cb();                                   // Capteur détruit : callback ignoré
}`,
      },
      {
        t: 'astuce',
        x: 'Pour détecter ces bugs, compile avec `-fsanitize=address,undefined`. Essaie d\'appeler `creerCompteurDangereux()` avec cette option : le sanitizer signale l\'erreur.',
      },
    ],
    retenir: {
      points: [
        'Callback **stocké ou retourné** → pas de `[&]` sur des variables locales.',
        '`[this]` = pointeur brut : danger si l\'objet meurt avant le callback.',
        'Solution : capturer un `std::weak_ptr` et faire `if (auto p = w.lock())`.',
        '`shared_ptr` capturé par copie = objet maintenu en vie (attention aux **cycles**).',
        'C++20 : `[=]` ne capture plus `this` implicitement → `[=, this]` ou `[*this]`.',
        'Outil : `-fsanitize=address,undefined`.',
      ],
      recopier: c`std::weak_ptr<Capteur> faible = weak_from_this();
return [faible] {
    if (auto fort = faible.lock()) { /* objet encore vivant */ }
    else { /* détruit : on ignore */ }
};`,
    },
    exercices: [
      {
        type: 'qcm',
        q: 'Quel est le problème de ce code ?',
        code: c`std::function<int()> f() {
    int x = 42;
    return [&x] { return x; };
}`,
        choix: ['Aucun', 'Erreur de compilation', 'Référence pendante : `x` est détruit à la fin de `f`', 'Fuite mémoire'],
        bonne: 2,
        explication: 'La lambda survit à `f` mais référence une variable locale détruite. Il faut capturer par copie : `[x]`.',
      },
      {
        type: 'trou',
        q: 'Complète pour obtenir un `shared_ptr` temporaire depuis le `weak_ptr` `w`.',
        code: c`if (auto p = w.____()) {
    p->mesurer();
}`,
        reponses: ['lock'],
        explication: '`lock()` renvoie un `shared_ptr` valide si l\'objet existe encore, sinon un `shared_ptr` vide.',
      },
      {
        type: 'qcm',
        q: 'Un objet A stocke un callback qui capture un `shared_ptr<A>` vers lui-même. Que se passe-t-il ?',
        choix: ['A est détruit normalement', 'Cycle de références : A n\'est jamais détruit (fuite)', 'Double libération', 'Erreur de compilation'],
        bonne: 1,
        explication: 'A garde le callback, qui garde A : le compteur de références ne tombe jamais à 0. Il faut capturer un `weak_ptr`.',
      },
      {
        type: 'qcm',
        q: 'En C++20, comment capturer correctement `this` avec tout le reste par copie ?',
        choix: ['`[=]`', '`[=, this]`', '`[&this]`', '`[this=]`'],
        bonne: 1,
        explication: 'La capture implicite de `this` via `[=]` est dépréciée en C++20 : on l\'écrit explicitement.',
      },
      {
        type: 'ecrit',
        q: 'Compile l\'exemple de la leçon avec `-fsanitize=address,undefined`, ajoute un appel à `creerCompteurDangereux()()` dans `main`, et observe le message du sanitizer. Corrige ensuite le code.',
        solution: c`// g++ -std=c++20 -g -fsanitize=address,undefined pieges.cpp && ./a.out
// ASan signale : stack-use-after-return (ou stack-use-after-scope)
// Correction : capturer par copie
std::function<int()> creerCompteur() {
    int compte = 0;
    return [compte]() mutable { return ++compte; };
}`,
      },
    ],
  },

  // ---------------------------------------------------------------- 10
  {
    id: 'perf',
    num: 10,
    titre: 'Performance et alternatives modernes',
    resume: 'Quand utiliser quoi, et move_only_function.',
    blocs: [
      { t: 'h', x: 'Coût de std::function' },
      {
        t: 'liste',
        items: [
          "L'appel passe par une **indirection**, comparable à un appel virtuel, et ne peut généralement pas être inliné.",
          'Si le callable est gros (beaucoup de captures), il est **alloué sur le tas**. Les petits callables sont stockés en interne (*Small Buffer Optimization*).',
          '`sizeof(std::function)` vaut 32 octets avec GCC, contre 1 octet pour une lambda vide.',
        ],
      },
      { t: 'h', x: 'Quand utiliser quoi ?' },
      {
        t: 'table',
        entetes: ['Situation', 'Outil'],
        lignes: [
          ['Appelé tout de suite, pas stocké', 'template / `auto`'],
          ['Stocké, types hétérogènes, interface non-template (.cpp)', '`std::function`'],
          ['Non copiable (capture un `unique_ptr`)', '`std::move_only_function` (C++23)'],
          ['Paramètre non stocké, sans template', '`std::function_ref` (C++26)'],
        ],
      },
      {
        t: 'code',
        titre: 'Exemple à taper (compiler avec -std=c++23)',
        x: c`#include <functional>
#include <iostream>
#include <memory>

int main() {
    auto lambda = [](int x) { return x + 1; };
    std::function<int(int)> f = lambda;

    std::cout << "sizeof(lambda sans capture) = " << sizeof(lambda) << '\n';
    std::cout << "sizeof(std::function)       = " << sizeof(f) << '\n';

    // std::function exige un callable COPIABLE :
    auto ptr = std::make_unique<int>(42);
    // std::function<int()> g = [p = std::move(ptr)] { return *p; }; // ❌ ne compile pas

#if defined(__cpp_lib_move_only_function)
    // C++23 : std::move_only_function accepte les callables non copiables
    std::move_only_function<int()> g = [p = std::move(ptr)] { return *p; };
    std::cout << "move_only_function : " << g() << '\n';
#else
    std::cout << "std::move_only_function indisponible (il faut C++23)\n";
#endif
}`,
      },
    ],
    retenir: {
      points: [
        '`std::function` : indirection + allocation possible (SBO pour les petits callables).',
        'Pas stocké → **template**. Stocké → **`std::function`**.',
        'Non copiable → **`std::move_only_function`** (C++23).',
        '`std::function_ref` (C++26) : référence légère vers un callable, non propriétaire.',
      ],
      recopier: c`Besoin d'un état ?        non → pointeur de fonction
                          oui ↓
Appelé immédiatement ?    oui → template F&& / std::invocable auto
                          non ↓ (stocké)
Copiable ?                oui → std::function
                          non → std::move_only_function`,
    },
    exercices: [
      {
        type: 'qcm',
        q: 'Une fonction `trierAvec(vector&, Comparateur)` appelle le comparateur immédiatement sans le stocker. Quel type de paramètre choisir pour la performance ?',
        choix: ['`std::function<bool(int,int)>`', 'Un paramètre template', '`void*`', '`std::move_only_function`'],
        bonne: 1,
        explication: 'Pas de stockage → template : zéro surcoût, appel inlinable.',
      },
      {
        type: 'qcm',
        q: 'Tu dois stocker un callback qui capture un `std::unique_ptr`. Que choisir ?',
        choix: ['`std::function`', '`std::move_only_function`', 'Un pointeur de fonction', '`std::function_ref`'],
        bonne: 1,
        explication: '`std::function` exige la copie ; `move_only_function` (C++23) accepte les callables déplaçables uniquement.',
      },
      {
        type: 'trou',
        q: 'Complète pour stocker cette lambda non copiable.',
        code: c`auto u = std::make_unique<int>(7);
____ g = [p = std::move(u)] { return *p; };`,
        reponses: ['std::move_only_function<int()>'],
        explication: 'La signature est `int()` : aucun paramètre, renvoie `int`.',
      },
      {
        type: 'ecrit',
        q: 'Défi : écris ta propre mini-classe `MaFonction` qui imite `std::function<int(int)>` (classe de base abstraite + classe dérivée template). C\'est le meilleur moyen de comprendre l\'effacement de type.',
        indice: 'Une interface `Concept` avec `virtual int appeler(int) = 0;` et un `template<class F> struct Modele : Concept` qui contient le callable. `MaFonction` garde un `std::unique_ptr<Concept>`.',
        solution: c`#include <iostream>
#include <memory>

class MaFonction {
    struct Concept {
        virtual ~Concept() = default;
        virtual int appeler(int) = 0;
    };
    template <typename F>
    struct Modele : Concept {
        F f;
        explicit Modele(F fn) : f(std::move(fn)) {}
        int appeler(int x) override { return f(x); }
    };
    std::unique_ptr<Concept> impl_;
public:
    template <typename F>
    MaFonction(F f) : impl_(std::make_unique<Modele<F>>(std::move(f))) {}
    int operator()(int x) { return impl_->appeler(x); }
};

int main() {
    int k = 10;
    MaFonction f = [k](int x) { return x + k; };
    std::cout << f(5) << '\n'; // 15
}`,
      },
    ],
  },
];

export const exercicesSynthese = [
  {
    type: 'ecrit',
    q: 'Timer : une classe `Minuteur` qui stocke des paires `(délai en ms, std::function<void()>)` et une méthode `avancer(int ms)` qui déclenche les callbacks arrivés à échéance (une seule fois chacun).',
    indice: 'Garde un temps courant `maintenant_` et stocke l\'échéance absolue `maintenant_ + delai`.',
    solution: c`#include <functional>
#include <iostream>
#include <vector>

class Minuteur {
public:
    void apres(int delai, std::function<void()> cb) {
        taches_.push_back({maintenant_ + delai, std::move(cb)});
    }
    void avancer(int ms) {
        maintenant_ += ms;
        std::vector<Tache> restantes;
        for (auto& t : taches_) {
            if (t.echeance <= maintenant_) t.cb();
            else restantes.push_back(std::move(t));
        }
        taches_ = std::move(restantes);
    }
private:
    struct Tache { int echeance; std::function<void()> cb; };
    std::vector<Tache> taches_;
    int maintenant_ = 0;
};

int main() {
    Minuteur m;
    m.apres(100, [] { std::cout << "100 ms\n"; });
    m.apres(250, [] { std::cout << "250 ms\n"; });
    m.avancer(150); // 100 ms
    m.avancer(150); // 250 ms
}`,
  },
];
