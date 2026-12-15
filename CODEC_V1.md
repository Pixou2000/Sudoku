# Sudoku — spécification du codec V1.0

Date : 15 décembre 2026. Référence normative : `sudoku-codec-v1.js`, issu du TEST 6.2.
SHA-256 : `95c92220dfe701a799630566c4d604cb5b3909aa4bd38d42f2aaeb7828a646fd`.

## Contrat public

`SudokuCodec.version` vaut `1.0`. `encode(grid)` accepte une chaîne de 81 chiffres (point ou zéro pour une case vide) ou un tableau de 81 entiers de 0 à 9. `decode(code)` retourne une chaîne de 81 chiffres. Parcours ligne par ligne, de gauche à droite, indices 0 à 80. Aucune rotation ni permutation des chiffres. Seuls les indices initiaux sont représentés : nom, difficulté, candidats, progression et chronomètre sont externes. Le contrôle local interdit les doublons non nuls dans les unités. L'unicité de solution est contrôlée par l'application, non par le codec. Certaines grilles contradictoires globalement peuvent aussi échouer dans la méthode logique K.

## Format et contrôle

Alphabet exact : `0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz`. Entiers non négatifs en base 62, poids fort à gauche, sans zéro initial sauf champs de largeur imposée. Calculs entiers exacts (BigInt). Le premier caractère indique la méthode D, E, F, H, I, K ou L ; il n'existe pas de champ de version distinct dans le code V1. Le dernier caractère est le contrôle Luhn généralisé, sans séparateur. Pour le corps, parcourir de droite à gauche avec facteurs alternés 2,1. Pour chaque valeur x, ajouter floor(x*f/62)+(x*f mod 62). Le contrôle est le caractère d'indice (62-somme mod 62) mod 62. Sensible à la casse. Le décodeur refuse les formats hors expression `^[DEFHIKL][0-9A-Za-z]+$`, les longueurs supérieures à 100, les contrôles incorrects et les représentations non canoniques (réencodage exact obligatoire). Ce contrôle ne constitue ni une signature cryptographique ni une garantie contre toute altération.

## Primitives

C(n,k) est le coefficient binomial, zéro hors domaine. Pour une liste croissante p de k indices, rang R(p)=somme C(p[i],i+1), i commençant à zéro. Inversion par choix glouton décroissant du plus grand indice admissible, puis soustraction. Pour les chiffres, les candidats sont ordonnés 1 à 9, en excluant les valeurs déjà placées dans la ligne, colonne ou bloc. Un chiffre est représenté par son indice d dans les candidats, de cardinal b. Accumulation en bases mixtes : V += M*d, M *= b, initialement V=0, M=1. Lecture : d=V mod b, V=floor(V/b). Le résidu final doit être nul.

Ordre adaptatif : parmi les positions d'indices restantes (initialement croissantes), choisir celle ayant le moins de candidats, première en cas d'égalité ; le code de référence interrompt la recherche dès une cardinalité <=1. Placer le chiffre puis recommencer.

## Méthodes

Notation : B(n) est la représentation base 62 minimale ; B2(k) est complétée à deux caractères ; a(k) est un caractère de l'alphabet. P désigne les positions occupées, k leur nombre.

- D : `D` + B2(k) + B(R(P)+C(81,k)*V). V suit l'ordre croissant des positions.
- E : même structure que D, avec ordre adaptatif.
- F : variante de E. F0 + corps de E sans son premier caractère ; F1 + B2(k) + B(R(Q)+C(40,|Q|)*V), où Q est la liste des positions occupées inférieures à 40, si le motif est invariant par rotation centrale. Le centre est occupé si k est impair. Choisir F1 uniquement si strictement plus court que F0.
- H : `H` + a(t) + comptes par taille d'orbite existante (1,2,4,8 dans cet ordre) + B(N). Le motif doit être constant en occupation sur chaque orbite. Partir de N=V adaptatif ; pour chaque taille, N=N*C(nombre d'orbites, nombre sélectionné)+rang des indices d'orbites sélectionnées. Décoder en ordre inverse.
- I : `I` + a(f) + a(q) + bit centre + B(N). Sur les 40 paires (i,80-i), F est la liste des paires pleines, Q la liste des paires simples indexées dans les paires non pleines. f et q sont leurs cardinalités. Les bits des paires simples, en ordre croissant, valent 1 si la seconde case est occupée. N part de V adaptatif ; multiplier par 2^q et ajouter les bits, puis multiplier par C(40-f,q) et ajouter R(Q), puis par C(40,f) et ajouter R(F).
- K : structure D, mais V utilise la procédure logique ci-dessous.
- L : `L` + a(t) + a(f) + a(q) + a(z) + B(N). t=0..4. Séparer les orbites de taille 2 (paires) et 1 (isolées). F et Q comme I, Z indices des isolées occupées. Partir de V adaptatif ; multiplier par C(nombre isolées,z) et ajouter R(Z), puis appliquer les trois étapes de I avec le nombre de paires à la place de 40.

### Transformations et orbites

Pour (r,c) dans 0..8 : 0=(8-r,8-c), 1=(r,8-c), 2=(8-r,c), 3=(c,r), 4=(8-c,8-r), 5=(c,8-r). Groupes t de H dans l'ordre : [0], [1], [2], [3], [4], [5], [1,2], [3,4], [1,5]. Construire les orbites par fermeture sous les transformations, en parcourant les indices de 0 à 80 et en ignorant les indices déjà visités. Trier chaque orbite par indice ; conserver l'ordre de découverte des orbites. L utilise les cinq premiers groupes.

### Procédure logique K

Masques initiaux 1022 (bits 1..9). Placer un chiffre efface le masque de sa case et retire ce chiffre des pairs. Avant chaque sélection d'indice, propager les singles nus (première case par indice croissant), puis les singles cachés (unités : lignes, colonnes, blocs, chacune en ordre croissant ; chiffres 1..9). Après chaque placement reprendre au début. Choisir parmi les indices restants selon le reduce exact du source : un indice déjà déduit remplace le meilleur courant ; sinon conserver un meilleur déjà déduit ; sinon préférer strictement le plus petit nombre de candidats. Ainsi le dernier indice déjà déduit est préféré. Un indice déduit ne consomme aucun chiffre de V ; vérifier sa valeur à l'encodage. Sinon utiliser les bases mixtes. Au décodage ne restituer que les positions d'indices initiales, pas les déductions supplémentaires. Les détails d'erreur et d'ordre du source sont normatifs.

## Canonicalisation et compatibilité

Comparer D, E, F, les neuf variantes H admissibles, I, K et les cinq variantes L. Retenir le corps le plus court, puis le premier en ordre lexicographique ASCII (identique à l'ordre de l'alphabet). Ajouter ensuite le contrôle. Les méthodes historiques A/B/C et les sélecteurs G/J/M, ainsi que l'ancien contrôle avec `~`, présents dans le source, ne sont pas des formats publics acceptés par V1.0. Ne pas modifier le choix canonique, les ordres ou le contrôle pour V1. Une future version devra avoir un mécanisme de distinction non ambigu et conserver le décodage V1.

## Vecteurs de référence vérifiés

| Grille | Indices | Code |
|---|---|---|
| F-0001 | `003280791582007630000046825395008200100003070406012058001739542230800060009600183` | `K0l1SZmAEQlXH9rHrWojId6z5T7l2K` |
| F-0020 | `698342010005060040400795030000010000004503070000904068006001097020400083900030401` | `E0an2d4hhvthIE7GHJweNolkGjzEmk` |
| F-0031 | `040072000305600090087000140860090275001000689000007000058230000030080564004000320` | `D0YkS2dj1AoPBbsvtaQ6EGpFxIulCq` |
| F-0070 | `005230401027600058004050000060300500003041000970586003002005004000760002080000090` | `I1T1kI3SpcPMsJLqOYr61YZLkClC1` |

Vérifier encode(indices) === code et decode(code) === indices. Les 1 500 grilles de la bibliothèque ont passé le test aller-retour le 15 décembre 2026. Les vecteurs ci-dessus couvrent les quatre méthodes effectivement sélectionnées dans cette bibliothèque, pas toutes les variantes internes.

## Intégration web

Le paramètre URL `grille` transporte le code ; le nom éventuel est une métadonnée séparée. Le code est indépendant de la bibliothèque et du serveur. L'application doit conserver le codec V1 pour ouvrir les anciens liens. La disponibilité hors connexion dépend du cache de l'application, pas du codec. Cette spécification décrit le format ; le fichier JavaScript de référence reste l'arbitre des détails d'implémentation.
