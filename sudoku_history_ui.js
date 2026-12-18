// =====================================================
// HISTORIQUE — liste, détail et statistiques (TEST 3.5.1)
// =====================================================

function formaterDateHistorique(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (!Number.isFinite(d.getTime())) return String(iso);
    return new Intl.DateTimeFormat("fr-FR", {
        day:"2-digit", month:"2-digit", year:"numeric", hour:"2-digit", minute:"2-digit"
    }).format(d);
}

function getLibelleTypeNiveau(typeNiveau) {
    if (typeNiveau === "classique") return "Classique";
    if (typeNiveau === "sport_cerebral") return "Sport Cérébral";
    return "—";
}

const classesHistorique130 = ["Facile", "Moyen", "Difficile", "Expert"];
const filtresHistorique130 = {classe:"", periode:""};
let indexBibliothequeHistorique130 = null;
let chargementHistorique130 = null;
const informationsHistorique130 = new WeakMap();
let vueHistorique130 = null;
let recalculNotesHistorique130 = null;
const evaluationsHistorique130 = new Map(); // Une seule analyse par code au cours de cette session.

function elementHistorique130(tag, texte, parent, classe) {
    const e = document.createElement(tag);
    if (texte !== undefined && texte !== null) e.textContent = texte;
    if (classe) e.className = classe;
    if (parent) parent.append(e);
    return e;
}
function noteValideHistorique130(n) {
    return typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 10;
}
function formatNoteHistorique130(n) {
    return noteValideHistorique130(n) ? n.toFixed(1).replace(".", ",") : "—";
}
function classeNoteHistorique130(n) {
    return noteValideHistorique130(n) ? (n >= 7.5 ? "Expert" : n >= 5 ? "Difficile" : n >= 2.5 ? "Moyen" : "Facile") : null;
}
function tempsHistorique130(n) {
    return typeof n === "number" && Number.isFinite(n) && n >= 0 ? formaterTemps(n) : "—";
}
function nombreHistorique130(n) {
    return typeof n === "number" && Number.isFinite(n) ? String(n) : "—";
}

async function chargerIndexHistorique130() {
    if (chargementHistorique130) return chargementHistorique130;
    chargementHistorique130 = Promise.allSettled(classesHistorique130.map(c => chargerBibliotheque130(c.toLowerCase())))
        .then(resultats => {
            const parId = new Map(), parGrille = new Map();
            for (const resultat of resultats) {
                if (resultat.status !== "fulfilled") continue;
                for (const r of resultat.value) {
                    parId.set(r.id, r);
                    parGrille.set(r.grid, r);
                }
            }
            indexBibliothequeHistorique130 = {parId, parGrille};
            // Rejouer le chargement à la prochaine ouverture si un fichier manquait.
            if (resultats.some(r=>r.status !== "fulfilled")) chargementHistorique130 = null;
            return indexBibliothequeHistorique130;
        });
    return chargementHistorique130;
}

function informationsPartieHistorique130(p, recupererCode = false) {
    let cache = informationsHistorique130.get(p);
    if (!cache) {
        cache = {grille:null, code:null, noteCalculee:null, verifiee:null};
        if (typeof p.codeGrille === "string" && p.codeGrille) {
            try {
                const g = SudokuCodec.decode(p.codeGrille);
                if (/^[0-9]{81}$/.test(g) && /[1-9]/.test(g)) {
                    cache.grille = g;
                    cache.code = p.codeGrille; // decode vérifie déjà le contrôle et la forme canonique
                }
            } catch (_) { /* ancien code invalide : ne pas deviner */ }
        }
        informationsHistorique130.set(p, cache);
    }
    let entree = null;
    if (cache.grille) {
        entree = indexBibliothequeHistorique130?.parGrille.get(cache.grille) || null;
    } else if (!p.codeGrille) {
        // Même convention d'identifiants que le cycle de la bibliothèque.
        // On n'utilise le nom qu'en l'absence de code et s'il désigne exactement une grille.
        const m = String(p.nom || "").match(/^([FMDE]-\d{4})(?:-(Facile|Moyen|Difficile|Expert))?(?: \(\d+\))?$/i);
        const id = typeof p.idBibliotheque === "string" && p.idBibliotheque ? p.idBibliotheque : m?.[1]?.toUpperCase();
        const candidat = indexBibliothequeHistorique130?.parId.get(id);
        if (candidat && (!m?.[2] || m[2].toLowerCase() === candidat.classe.toLowerCase())) entree = candidat;
    }
    let code = cache.code;
    let texte = cache.grille;
    if (!code && entree && recupererCode) {
        try {
            if (cache.grilleBibliotheque !== entree.grid) {
                cache.codeBibliotheque = SudokuCodec.encode(entree.grid);
                cache.grilleBibliotheque = entree.grid;
            }
            code = cache.codeBibliotheque; texte = entree.grid;
        } catch (_) {}
    }
    const note = noteValideHistorique130(p.note) ? p.note : (noteValideHistorique130(entree?.note) ? entree.note : cache.noteCalculee);
    const classe = [p.classe, entree?.classe, classeNoteHistorique130(note)].find(c => classesHistorique130.includes(c)) || null;
    return {note, classe, code, texte, entree, cache};
}

function listeHistoriqueFiltree130() {
    const seuil = filtresHistorique130.periode ? Date.now() - Number(filtresHistorique130.periode)*86400000 : null;
    return historiqueParties.filter(p => p && typeof p === "object").filter(p => {
        if (seuil !== null && !(Date.parse(p.date) >= seuil)) return false;
        const classe = informationsPartieHistorique130(p).classe || "non-classee";
        return !filtresHistorique130.classe || classe === filtresHistorique130.classe;
    }).sort((a,b) => (Date.parse(b.date)||0)-(Date.parse(a.date)||0));
}

function controlesHistorique130(parent, actualiser) {
    const filtres = elementHistorique130("div", null, parent, "historiqueFiltres130");
    const ajouter = (libelle, cle, options) => {
        const label = elementHistorique130("label", libelle, filtres);
        const select = elementHistorique130("select", null, label);
        for (const [val, texte] of options) {
            const o = elementHistorique130("option", texte, select); o.value = val;
        }
        select.value = filtresHistorique130[cle];
        select.addEventListener("change", () => {filtresHistorique130[cle] = select.value; actualiser();});
    };
    ajouter("Difficulté", "classe", [["","Toutes"], ...classesHistorique130.map(c=>[c,c]), ["non-classee","Non classée"]]);
    ajouter("Période", "periode", [["","Toutes"],["7","7 derniers jours"],["30","30 derniers jours"],["365","365 derniers jours"]]);
}

function ouvrirHistoriqueModal() {
    if (!partie130.hidden) accueil130(); // sauvegarde et pause avant de quitter le jeu
    rubrique130("Historique");
    const cadre = elementHistorique130("section", null, contenu130, "historique130");
    vueHistorique130 = {type:"liste", cadre};
    const liste = elementHistorique130("div", null, null);
    const actualiser = () => {
        if (!cadre.isConnected || vueHistorique130?.cadre !== cadre) return;
        liste.replaceChildren();
        const lignes = listeHistoriqueFiltree130();
        elementHistorique130("p", lignes.length + (lignes.length === 1 ? " partie" : " parties"), liste, "historiqueCompte130");
        if (!lignes.length) {elementHistorique130("p","Aucune partie pour ces filtres.",liste); return;}
        const table = elementHistorique130("table",null,liste,"historiqueTable130");
        const thead = elementHistorique130("thead",null,table);
        const h = elementHistorique130("tr",null,thead);
        for (const titre of ["Date","Grille","Note","Temps"]) elementHistorique130("th",titre,h).scope="col";
        const tbody = elementHistorique130("tbody",null,table);
        for (const p of lignes) {
            const info = informationsPartieHistorique130(p);
            const tr = elementHistorique130("tr",null,tbody);
            const date = new Date(p.date || NaN);
            elementHistorique130("td", Number.isFinite(date.getTime()) ? date.toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit",year:"2-digit"}) : "—",tr);
            const cellule = elementHistorique130("td",null,tr);
            const bouton = bouton130(cellule,p.nom || "Sudoku",()=>ouvrirDetailHistorique130(p));
            if(info.classe) bouton.classList.add("niveau-"+info.classe.toLowerCase());
            bouton.setAttribute("aria-label","Détail : "+(p.nom || "Sudoku")+", "+formaterDateHistorique(p.date));
            elementHistorique130("td",formatNoteHistorique130(info.note),tr);
            elementHistorique130("td",tempsHistorique130(p.temps),tr);
            tr.addEventListener("click",e=>{if(!e.target.closest("button"))ouvrirDetailHistorique130(p);});
        }
    };
    vueHistorique130.actualiser = actualiser;
    bouton130(cadre,"Importer un historique (CSV ou JSON)",ouvrirImportHistorique);
    controlesHistorique130(cadre,actualiser);
    ajouterStatutNotesHistorique130(cadre);
    cadre.append(liste);
    const actions = elementHistorique130("div",null,cadre,"historiqueActions130");
    vueHistorique130.boutonExport = bouton130(actions,"Exporter l’historique CSV",exporterHistoriqueCSV);
    vueHistorique130.boutonExport.disabled = !!recalculNotesHistorique130;
    const effacer = bouton130(actions,"Effacer l’historique",()=>{effacerHistoriqueParties();actualiser();});
    effacer.classList.add("historiqueEffacer130");
    actualiser();
    chargerIndexHistorique130().then(actualiser).catch(console.warn);
    lancerRecalculNotesHistorique130();
}
function fermerHistoriqueModal() {
    accueil130();
}
function actualiserHistorique130() {
    rafraichirVueHistorique130();
    if (vueHistoriqueActive130()) lancerRecalculNotesHistorique130();
}

function ajouterValeursHistorique130(parent, lignes) {
    const dl = elementHistorique130("dl",null,parent,"historiqueDetail130");
    for (const [libelle,valeur] of lignes) {
        elementHistorique130("dt",libelle,dl);
        elementHistorique130("dd",valeur ?? "—",dl);
    }
    return dl;
}

function verifierGrilleHistorique130(info) {
    if (info.entree && info.code) return true;
    if (!info.code || !info.texte) return false;
    if (info.cache.verifiee !== null) return info.cache.verifiee;
    try {
        const g = Array.from({length:9},(_,i)=>Array.from(info.texte.slice(i*9,i*9+9),Number));
        info.cache.verifiee = !g.some((r,l)=>r.some((n,c)=>n&&!estValidePlacementDansGrille(g,l,c,n))) &&
            compterSolutions(g.map(r=>r.slice()),2)===1;
    } catch (e) {info.cache.verifiee = false; console.warn(e);}
    return info.cache.verifiee;
}

// Calcul de note exclusivement à partir des indices initiaux. Ne jamais utiliser
// les chiffres placés, le temps du joueur ou son nombre de guesses.
function calculerNoteHistorique130(info) {
    if (noteValideHistorique130(info.note)) return info.note;
    if (!info.code || !info.texte) return null;
    if (evaluationsHistorique130.has(info.code)) {
        const resultat = evaluationsHistorique130.get(info.code);
        info.cache.verifiee = resultat.unique;
        info.cache.noteCalculee = resultat.note;
        return resultat.note;
    }
    const unique = verifierGrilleHistorique130(info);
    let note = null;
    if (unique) {
        try {
            const g = Array.from({length:9},(_,i)=>Array.from(info.texte.slice(i*9,i*9+9),Number));
            const a = resoudreSudokuJS(g);
            const n = a.success ? noterSudokuJS(a.stats)?.note : null;
            if (noteValideHistorique130(n)) note = n;
        } catch (e) {console.warn("Note historique indisponible",e);}
    }
    info.cache.noteCalculee = note;
    evaluationsHistorique130.set(info.code,{unique,note});
    return note;
}

function evaluerPartieHistorique130(p) {
    if (!p || typeof p !== "object") return false;
    // Une ancienne note valide ne doit jamais être écrasée.
    if (noteValideHistorique130(p.note)) {
        if (classesHistorique130.includes(p.classe)) return false;
        p.classe = classeNoteHistorique130(p.note);
        return true;
    }
    const info = informationsPartieHistorique130(p);
    const note = calculerNoteHistorique130(info);
    if (!noteValideHistorique130(note)) return false;
    p.note = note;
    // Les niveaux d'origine (par exemple Sport Cérébral N15) restent inchangés.
    p.classe = classeNoteHistorique130(note);
    return true;
}

function vueHistoriqueActive130() {
    return !page130.hidden && !!vueHistorique130?.cadre.isConnected;
}
function rafraichirVueHistorique130() {
    if (!vueHistoriqueActive130()) return;
    if (vueHistorique130.statut) {
        vueHistorique130.statut.hidden = !recalculNotesHistorique130;
    }
    if (vueHistorique130.boutonExport) vueHistorique130.boutonExport.disabled = !!recalculNotesHistorique130;
    vueHistorique130.actualiser?.();
}
function ajouterStatutNotesHistorique130(cadre) {
    const statut = elementHistorique130("p","Calcul des notes manquantes…",cadre,"historiqueCompte130");
    statut.setAttribute("role","status");
    statut.hidden = !recalculNotesHistorique130;
    vueHistorique130.statut = statut;
}

// Travail par petits lots, avec sauvegarde régulière : le joueur reste libre
// de quitter cette page, les notes restantes seront traitées à sa prochaine visite.
function lancerRecalculNotesHistorique130() {
    if (recalculNotesHistorique130) return recalculNotesHistorique130;
    const aFaire = historiqueParties.filter(p => p && typeof p === "object" &&
        (noteValideHistorique130(p.note)
            ? !classesHistorique130.includes(p.classe)
            : !!(p.codeGrille || p.idBibliotheque || /^([FMDE]-\d{4})(?:-(Facile|Moyen|Difficile|Expert))?(?: \(\d+\))?$/i.test(p.nom || ""))));
    if (!aFaire.length) return Promise.resolve(0);

    // Lancer après le chargement de la bibliothèque, afin d'éviter tout calcul
    // du solveur pour une grille dont la note est déjà connue.
    recalculNotesHistorique130 = (async () => {
        await chargerIndexHistorique130();
        let total = 0, modifie = false, depuis = Date.now(), traite = 0;
        try {
            for (const p of aFaire) {
                if (!vueHistoriqueActive130()) break;
                if (!historiqueParties.includes(p)) continue; // historique éventuellement effacé
                if (evaluerPartieHistorique130(p)) { total++; modifie = true; }
                traite++;
                if (traite >= 8 || Date.now()-depuis >= 40) {
                    if (modifie) { sauverHistoriqueParties(); modifie = false; rafraichirVueHistorique130(); }
                    await new Promise(resolve=>setTimeout(resolve,0));
                    traite = 0; depuis = Date.now();
                }
            }
        } finally {
            if (modifie) sauverHistoriqueParties();
        }
        return total;
    })().catch(e=>{console.warn("Évaluation de l’historique interrompue",e);return 0;})
        .finally(()=>{
            recalculNotesHistorique130 = null;
            rafraichirVueHistorique130();
        });
    if (vueHistoriqueActive130()) {
        if (vueHistorique130.statut) vueHistorique130.statut.hidden = false;
        if (vueHistorique130.boutonExport) vueHistorique130.boutonExport.disabled = true;
    }
    return recalculNotesHistorique130;
}

function ouvrirDetailHistorique130(p) {
    rubrique130("Détail de la partie");
    const cadre = elementHistorique130("section",null,contenu130,"historique130");
    vueHistorique130 = {type:"detail", cadre};
    bouton130(cadre,"‹ Retour à l’historique",ouvrirHistoriqueModal);
    elementHistorique130("h3",p.nom || "Sudoku",cadre);
    const donnees = elementHistorique130("div",null,cadre);
    const remplir = () => {
        if (!cadre.isConnected || vueHistorique130?.cadre !== cadre) return;
        let info = informationsPartieHistorique130(p,true);
        const rejouable = verifierGrilleHistorique130(info);
        // Le détail reste utilisable même avant la fin du recalcul automatique.
        if (indexBibliothequeHistorique130 && historiqueParties.includes(p) && evaluerPartieHistorique130(p)) sauverHistoriqueParties();
        info = informationsPartieHistorique130(p,true);
        donnees.replaceChildren();
        ajouterValeursHistorique130(donnees,[
            ["Date",formaterDateHistorique(p.date)],
            ["Difficulté",info.classe || "—"],
            ["Note",noteValideHistorique130(info.note) ? formatNoteHistorique130(info.note)+"/10" : "—"],
            ["Type / niveau d’origine",p.niveau ? getLibelleTypeNiveau(p.typeNiveau)+" · "+p.niveau : getLibelleTypeNiveau(p.typeNiveau)],
            ["Temps de jeu",tempsHistorique130(p.temps)],
            ["Temps total",tempsHistorique130(p.tempsTotal)],
            ["Guesses",nombreHistorique130(p.nbGuess)],
            ["Premier guess (temps de jeu)",tempsHistorique130(p.premierGuess)],
            ["Cases remplies au premier guess",nombreHistorique130(nbCasesPremierGuess130(p.premierGuessCases))],
            ["Chiffres placés",nombreHistorique130(p.chiffresPlaces)],
            ["Annulations (Undo)",nombreHistorique130(p.undo)],
            ["Effacements",nombreHistorique130(p.effacements)]
        ]);
        elementHistorique130("h3","Analyse du solveur",donnees);
        ajouterValeursHistorique130(donnees,[
            ["Niveau solveur",p.niveauSolveur || "—"],
            ["Guesses solveur",nombreHistorique130(p.guessSolveur)],
            ["Boucles logiques",nombreHistorique130(p.logicLoopsSolveur)],
            ["Branches",nombreHistorique130(p.branchesSolveur)]
        ]);
        if (rejouable) {
            ajouterValeursHistorique130(donnees,[["Code de la grille",info.code]]);
            const actions = elementHistorique130("div",null,donnees,"historiqueActions130");
            bouton130(actions,"Rejouer la grille",()=>chargerCodeGrilleDepuisTexte(info.code,p.nom));
            bouton130(actions,"Partager la grille",()=>partagerHistorique130(info,p));
        } else {
            elementHistorique130("p","Grille initiale indisponible : impossible de rejouer ou partager cette partie.",donnees,"historiqueCompte130");
        }
    };
    vueHistorique130.actualiser = remplir;
    remplir();
    chargerIndexHistorique130().then(remplir).catch(console.warn);
    lancerRecalculNotesHistorique130();
}

async function partagerHistorique130(info,p) {
    const url = new URL("./", location.href);
    url.searchParams.set("grille",info.code);
    const nom = nettoyerNomPartage(p.nom);
    if (nom && !info.entree) url.searchParams.set("nom",nom);
    if (typeof navigator.share === "function") {
        try {await navigator.share({title:"Sudoku",url:url.href});return;}
        catch(e){if(e.name==="AbortError")return;}
    }
    try {await navigator.clipboard.writeText(url.href);alert("Lien copié.");}
    catch (_) {window.prompt("Copiez le lien de la grille :",url.href);}
}

function ouvrirStatistiquesHistorique130() {
    rubrique130("Statistiques");
    const cadre = elementHistorique130("section",null,contenu130,"historique130");
    vueHistorique130 = {type:"stats",cadre};
    const stats = elementHistorique130("div",null,null);
    const actualiser = () => {
        if (!cadre.isConnected || vueHistorique130?.cadre !== cadre) return;
        const lignes = listeHistoriqueFiltree130();
        const temps = lignes.map(p=>p.temps).filter(t=>typeof t==="number"&&Number.isFinite(t)&&t>=0);
        const guesses = lignes.map(p=>p.nbGuess).filter(t=>typeof t==="number"&&Number.isFinite(t)&&t>=0);
        stats.replaceChildren();
        ajouterValeursHistorique130(stats,[
            ["Parties",lignes.length],
            ["Temps de jeu cumulé",temps.length?formaterTemps(temps.reduce((a,b)=>a+b,0)):"—"],
            ["Meilleur temps",temps.length?formaterTemps(temps.reduce((a,b)=>Math.min(a,b))):"—"],
            ["Temps moyen",temps.length?formaterTemps(Math.round(moyenneListeNombres(temps))):"—"],
            ["Meilleur nombre de guesses",guesses.length?guesses.reduce((a,b)=>Math.min(a,b)):"—"],
            ["Guesses moyens",guesses.length?nombreHistorique130(moyenneListeNombres(guesses,1)):"—"]
        ]);
    };
    vueHistorique130.actualiser = actualiser;
    controlesHistorique130(cadre,actualiser);
    ajouterStatutNotesHistorique130(cadre);
    cadre.append(stats);
    actualiser();chargerIndexHistorique130().then(actualiser).catch(console.warn);
    lancerRecalculNotesHistorique130();
}

function echapperCSV(valeur) {
    if (valeur === null || valeur === undefined) return "";
    const texte = String(valeur).replace(/"/g, '""');
    return `"${texte}"`;
}

function exporterHistoriqueCSV() {
    if (!historiqueParties || historiqueParties.length === 0) {
        alert("Historique vide");
        return;
    }

    const lignes = [];
    lignes.push([
        "date",
        "nom",
        "codeGrille",
        "type_niveau",
        "niveau",
        "temps_secondes",
        "temps_mmss",
        "temps_total_secondes",
        "nb_guess",
        "premier_guess_secondes",
        "premier_guess_mmss",
        "chiffres_places",
        "undo",
        "effacements",
        "niveau_solveur",
        "guess_solveur",
        "logic_loops_solveur",
        "branches_solveur",
        "note",
        "classe",
        "id_bibliotheque",
        "premier_guess_cases"
    ].join(";"));

    historiqueParties.forEach(p => {
        lignes.push([
            echapperCSV(p.date || ""),
            echapperCSV(p.nom || ""),
            echapperCSV(p.codeGrille || ""),
            echapperCSV(p.typeNiveau || ""),
            echapperCSV(p.niveau || ""),
            echapperCSV(typeof p.temps === "number" ? p.temps : ""),
            echapperCSV(typeof p.temps === "number" ? formaterTemps(p.temps) : ""),
            echapperCSV(typeof p.tempsTotal === "number" ? p.tempsTotal : ""),
            echapperCSV(typeof p.nbGuess === "number" ? p.nbGuess : ""),
            echapperCSV(typeof p.premierGuess === "number" ? p.premierGuess : ""),
            echapperCSV(typeof p.premierGuess === "number" ? formaterTemps(p.premierGuess) : ""),
            echapperCSV(typeof p.chiffresPlaces === "number" ? p.chiffresPlaces : ""),
            echapperCSV(typeof p.undo === "number" ? p.undo : ""),
            echapperCSV(typeof p.effacements === "number" ? p.effacements : ""),
            echapperCSV(p.niveauSolveur || ""),
            echapperCSV(typeof p.guessSolveur === "number" ? p.guessSolveur : ""),
            echapperCSV(typeof p.logicLoopsSolveur === "number" ? p.logicLoopsSolveur : ""),
            echapperCSV(typeof p.branchesSolveur === "number" ? p.branchesSolveur : ""),
            echapperCSV(informationsPartieHistorique130(p).note ?? ""),
            echapperCSV(informationsPartieHistorique130(p).classe ?? ""),
            echapperCSV(p.idBibliotheque || informationsPartieHistorique130(p).entree?.id || ""),
            echapperCSV(nbCasesPremierGuess130(p.premierGuessCases))
        ].join(";"));
    });

    const contenu = lignes.join("\n");
    const blob = new Blob([contenu], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "sudoku_historique.csv";
    a.click();

    URL.revokeObjectURL(url);
}