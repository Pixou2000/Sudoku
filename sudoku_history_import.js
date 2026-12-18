// =====================================================
// IMPORT D'HISTORIQUE DEPUIS DES SAUVEGARDES JSON OU DES EXPORTS CSV
// =====================================================

function construireEntreeHistoriqueDepuisSauvegarde(data, nomFichier = "", dateFichier = null) {
    if (!data || typeof data !== "object") return null;

    const nom = (typeof data.nom === "string" && data.nom.trim() !== "")
        ? data.nom.trim()
        : nomFichier.replace(/\.json$/i, "").trim();

    const infoNiveau = extraireInfosNiveauDepuisNom(nom);

    const temps = (typeof data.tempsEcoule === "number") ? data.tempsEcoule : null;

    const stats = (data.statsJeu && typeof data.statsJeu === "object") ? data.statsJeu : null;

    const nbGuess = (stats && typeof stats.nb_guess === "number")
        ? stats.nb_guess
        : null;

    const premierGuess = (stats && typeof stats.premier_guess === "number")
        ? stats.premier_guess
        : null;

    const chiffresPlaces = (stats && typeof stats.chiffres_places === "number")
        ? stats.chiffres_places
        : 0;

    const undo = (stats && typeof stats.undo === "number")
        ? stats.undo
        : 0;

    const effacements = (stats && typeof stats.effacements === "number")
        ? stats.effacements
        : 0;

    const analyseSolveur = analyserGrilleDepartPourHistorique(data.grille, data.grilleFixe);        

    // On exige au minimum un nom et un temps exploitable
    if (!nom || temps === null) {
        return null;
    }

    return {
        id: "import_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8),
        date: dateFichier ?? new Date().toISOString(),
        nom: nom,
        codeGrille: codeGrilleHistorique(data.grille, data.grilleFixe),
        typeNiveau: infoNiveau.typeNiveau,
        niveau: infoNiveau.niveau,
        temps: temps,
        tempsTotal: typeof data.tempsTotal === "number" ? data.tempsTotal : null,
        note: data.grilleBibliotheque?.note ?? analyseSolveur.note ?? null,
        classe: data.grilleBibliotheque?.classe ?? analyseSolveur.classe ?? null,
        idBibliotheque: data.grilleBibliotheque?.id ?? null,
        nbGuess: nbGuess,
        premierGuess: premierGuess,
        premierGuessCases: nbCasesPremierGuess130(stats?.premier_guess_cases),
        chiffresPlaces: chiffresPlaces,
        undo: undo,
        effacements: effacements,
        niveauSolveur: analyseSolveur.niveauSolveur,
        guessSolveur: analyseSolveur.guessSolveur,
        logicLoopsSolveur: analyseSolveur.logicLoopsSolveur,
        branchesSolveur: analyseSolveur.branchesSolveur,
        sourceAnalyseSolveur: analyseSolveur.sourceAnalyseSolveur        
    };
}

// Les sauvegardes JSON contiennent des parties individuelles.
function existeDejaDansHistorique(entree, parties = historiqueParties) {
    return parties.some(p => p &&
        (p.codeGrille && entree.codeGrille ? p.codeGrille === entree.codeGrille && p.nom === entree.nom : p.nom === entree.nom) &&
        p.temps === entree.temps &&
        p.niveau === entree.niveau &&
        p.typeNiveau === entree.typeNiveau
    );
}

// CSV exporté par Sudoku : champs séparés par des points-virgules
// (les versions anciennes n'ont ni code, ni temps total, ni note).
// Le parseur respecte les guillemets doublés et les retours à la ligne.
function lireLignesCSVHistorique130(texte) {
    texte = String(texte).replace(/^\uFEFF/, "");
    const premiere = texte.split(/\r?\n/, 1)[0];
    const separateur = premiere.includes(";") ? ";" : ",";
    const lignes = [];
    let ligne = [], champ = "", cite = false, ferme = false;
    const finChamp = () => { ligne.push(champ); champ = ""; ferme = false; };
    const finLigne = () => {
        finChamp();
        if (ligne.some(v => v.trim() !== "")) lignes.push(ligne);
        ligne = [];
    };
    for (let i=0;i<texte.length;i++) {
        const c = texte[i];
        if (cite) {
            if (c === '"') {
                if (texte[i+1] === '"') { champ += '"'; i++; }
                else { cite = false; ferme = true; }
            } else champ += c;
        } else if (c === separateur) finChamp();
        else if (c === "\n" || c === "\r") {
            if (c === "\r" && texte[i+1] === "\n") i++;
            finLigne();
        } else if (ferme && /[ \t]/.test(c)) {
            // Espaces éventuels après la fermeture d'un champ cité.
        } else if (ferme) throw Error("CSV : champ mal délimité");
        else if (c === '"') {
            if (champ !== "") throw Error("CSV : guillemet inattendu");
            cite = true;
        } else champ += c;
    }
    if (cite) throw Error("CSV : guillemet non fermé");
    if (ligne.length || champ !== "" || ferme) finLigne();
    return lignes;
}

function nombreCSVHistorique130(v) {
    const s = String(v ?? "").trim();
    if (!/^\d+(?:[.,]\d+)?$/.test(s)) return null;
    const n = Number(s.replace(",","."));
    return Number.isFinite(n) ? n : null;
}

function construireEntreesHistoriqueCSV130(texte) {
    const lignes = lireLignesCSVHistorique130(texte);
    const entete = (lignes.shift() || []).map(x=>x.trim().toLowerCase());
    if (!["date","nom","temps_secondes"].every(k=>entete.includes(k)) ||
        new Set(entete).size !== entete.length)
        throw Error("CSV d’historique non reconnu");
    const index = new Map(entete.map((k,i)=>[k,i]));
    const entrees = [];
    let ignorees = 0;
    for (const ligne of lignes) {
        if (ligne.length !== entete.length) { ignorees++; continue; }
        const get = k => index.has(k) ? ligne[index.get(k)].trim() || null : null;
        const num = k => nombreCSVHistorique130(get(k));
        const nom = get("nom"), date = get("date"), temps = num("temps_secondes");
        if (!nom || !date || !Number.isFinite(Date.parse(date)) || temps === null) {
            ignorees++; continue;
        }
        const note = num("note");
        entrees.push({
            id: "import_csv_" + Date.now() + "_" + Math.random().toString(36).slice(2, 10),
            date: new Date(date).toISOString(),
            nom,
            codeGrille: get("codegrille"),
            typeNiveau: get("type_niveau"),
            niveau: get("niveau"),
            temps,
            tempsTotal: num("temps_total_secondes"),
            note: note !== null && note <= 10 ? note : null,
            classe: get("classe"),
            idBibliotheque: get("id_bibliotheque"),
            nbGuess: num("nb_guess"),
            premierGuess: num("premier_guess_secondes"),
            premierGuessCases: nbCasesPremierGuess130(num("premier_guess_cases")),
            chiffresPlaces: num("chiffres_places"),
            undo: num("undo"),
            effacements: num("effacements"),
            niveauSolveur: get("niveau_solveur"),
            guessSolveur: num("guess_solveur"),
            logicLoopsSolveur: num("logic_loops_solveur"),
            branchesSolveur: num("branches_solveur"),
            sourceAnalyseSolveur: null
        });
    }
    return {entrees, ignorees};
}

// Un CSV conserve la date exacte de chaque partie : deux tentatives ayant
// le même nom et le même temps mais des dates différentes restent distinctes.
function existeDejaHistoriqueCSV130(entree, parties = historiqueParties) {
    const date = Date.parse(entree.date);
    return parties.some(p => p && p.nom === entree.nom && p.temps === entree.temps &&
        Date.parse(p.date) === date &&
        (!p.codeGrille || !entree.codeGrille || p.codeGrille === entree.codeGrille));
}

function lireFichierHistorique130(file) {
    if (typeof file.text === "function") return file.text();
    return new Promise((resolve,reject)=>{
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reader.onabort = () => reject(Error("Lecture du fichier impossible"));
        reader.readAsText(file);
    });
}

async function importerHistoriqueDepuisFichiers(event) {
    const fichiers = Array.from(event.target.files || []);
    if (!fichiers.length) return;
    let ajoutes = 0, ignores = 0, lignesIgnorees = 0, doublons = 0, erreurs = 0;
    const aImporter = [];
    // Préparer avant de modifier l'historique existant.
    for (const file of fichiers) {
        try {
            const texte = await lireFichierHistorique130(file);
            const csv = /\.csv$/i.test(file.name || "") || file.type === "text/csv";
            if (csv) {
                const resultat = construireEntreesHistoriqueCSV130(texte);
                lignesIgnorees += resultat.ignorees;
                if (!resultat.entrees.length && !resultat.ignorees) ignores++;
                for (const entree of resultat.entrees) aImporter.push({entree,csv:true});
            } else {
                const data = JSON.parse(String(texte).replace(/^\uFEFF/,""));
                const dateFichier = file.lastModified ? new Date(file.lastModified).toISOString() : new Date().toISOString();
                const entree = construireEntreeHistoriqueDepuisSauvegarde(data,file.name,dateFichier);
                if (entree) aImporter.push({entree,csv:false});
                else ignores++;
            }
        } catch (err) {
            console.error("Erreur import fichier :",file.name,err);
            erreurs++;
        }
    }
    const fusion = historiqueParties.slice();
    for (const {entree,csv} of aImporter) {
        const existe = csv ? existeDejaHistoriqueCSV130(entree,fusion) : existeDejaDansHistorique(entree,fusion);
        if (existe) doublons++;
        else { fusion.push(entree); ajoutes++; }
    }
    try {
        if (ajoutes) {
            // Vérifier la réussite de la sauvegarde avant de confirmer l'import.
            localStorage.setItem(CLE_HISTORIQUE_PARTIES,JSON.stringify(fusion));
            // Garder les références d'objets existantes pour le recalcul en cours.
            historiqueParties = fusion;
        }
        alert(
            "Import historique terminé\n\n" +
            "Ajoutées : " + ajoutes + "\n" +
            "Doublons ignorés : " + doublons + "\n" +
            "Lignes CSV ignorées : " + lignesIgnorees + "\n" +
            "Fichiers ignorés : " + ignores + "\n" +
            "Erreurs de fichier : " + erreurs + "\n" +
            "Total historique : " + historiqueParties.length
        );
    } catch (err) {
        console.error("Sauvegarde de l'import impossible",err);
        alert("Impossible d’enregistrer l’historique importé. Aucun ajout n’a été enregistré.");
    } finally {
        event.target.value = "";
        if (typeof actualiserHistorique130 === "function") actualiserHistorique130();
    }
}

function ouvrirImportHistorique() {
    const input = document.getElementById("importHistorique");
    if (input) input.click();
}
