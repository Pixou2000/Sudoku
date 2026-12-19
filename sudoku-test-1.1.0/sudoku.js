// =====================================================
// CANVAS
// =====================================================
const canvas = document.getElementById("sudokuCanvas");
const ctx = canvas.getContext("2d");
const COULEUR_CANDIDAT_DEFAUT = "grey";
function focusGrille() {
    canvas.focus({preventScroll:true});
}
const VERSION_APP = "v1.3.3 TEST 1";
//v0.1.2: remis les bouttons Cands ON/OFF et Couleur Selection dans HTML
//v0.2.0: ajout de fonction aide avec fenêtre popup
//v0.2.2: Effacer couleur, efface aussi couleur des candidats des cellules selectionnées
//v0.2.4: Modifier taille des chiffres (de 30px à 45px)
//v0.3.0: Modification generateur de Sudoku pour passer à 1000 essais en Moyen, 100 pour les autres vs. 400 pour tous
//v0.4.0: Modification Solveur pour mieux estimer le nombre de guess
//v0.5.0: Modifier taille des chiifres pour etre proportionel à taille grille sinon trop grand sur iphone
//v0.6.0: Ajout dans stats de jeu: temps du 1er guess et nb de guess
//v1.0.2: Ajout de fonction comparaison avec historique
//v1.0.3: Historique modifié pour pour inclure date fin des parties
//v1.0.4: Historique: ajout d'une analyse de toutes las parties avec le Solveur pour mieux comparer les niveaux
//v1.0.5: Correction affichage historique
//v1.0.6: Correction mineure sur affichage historique
//v1.0.7: Verification solution unique avant de valider la grille de départ
let tailleCell;
let tailleGrille;

// =====================================================
// VARIABLES
// =====================================================
let caseSel = null;
let selectedCells = new Set();
let selectionMultiple130 = false;
// Critères temporaires, indépendants du contenu et des couleurs de la grille.
const chiffresReperage130 = new Map();
// Une couleur stable par chiffre retenu, dans l'ordre des doubles clics.
const PALETTE_REPERAGE130 = [
    "#ffdf00","#1768ed","#ed2424","#25b84a","#f58b00",
    "#8439ce","#00b5c7","#df2da2","#687787"
];
let selectionAvantGeste130 = null;
let ajoutSelection130 = false;
let drag = false;
let attenteChiffre130 = null;
const DELAI_DOUBLE_CLIC130 = 280;

let mode = "preparation";
let pileUndo = [];

let couleurCandidat = "grey";
let couleurCandidatErreur = "red";
let couleurCellule = "#ffcccc";

let longPress = false;
let pressTimer = null;

let tempsEcoule = 0;
let timerInterval = null;
let timerDepart = null;
let candidatsMasques = false;
let debutTotal = null;
let tempsTotal = 0;
let actifMs = 0;

let statsSolveur = null;
let statsPosition130 = null; // Analyse à la demande : jamais enregistrée dans l'historique.
let grilleBibliotheque = null;
const chargementBibliotheque = new Map();
let selectionBibliothequeEnCours = null;
const codesDepartBibliotheque133 = new Map();
const grillesDecodeesBibliotheque133 = new Map();
let statsJeu = null;
let guessActif = false;

let partieGagnee = false;
let autoSaveAvantQuit = true;

let nomSauvegarde = "20260323-";
const VERSION_SAUVEGARDE = 1;

let grilleCouleur = Array.from({ length: 9 }, () =>
    Array.from({ length: 9 }, () => [])
);
let couleurSelection = "#d43c35";
let grilleFixe = Array.from({ length: 9 }, () => Array(9).fill(false));
let modeCandidat = false;
let grille = Array.from({ length: 9 }, () => Array(9).fill(0));
let grilleErreur = Array.from({ length: 9 }, () => Array(9).fill(false));
let grilleCand = Array.from({ length: 9 }, () =>
    Array.from({ length: 9 }, () => [])
);

// Paramètres personnels, indépendants des sauvegardes de parties.
const CLE_PARAMETRES130 = "sudoku_parametres_v1";
const CLES_AIDE130 = ["contradictions","effacementAuto","griserCompletes","surlignerIdentiques","surlignerZone"];
const PARAMETRES_DEFAUT130 = Object.freeze({
    sansAide: false,
    contradictions: true,
    effacementAuto: true,
    griserCompletes: false,
    surlignerIdentiques: true,
    surlignerZone: true,
    chronoJeu: true,
    chronoTotal: true,
    presentationCandidats: "positions"
});
function normaliserParametres130(data) {
    const resultat = {...PARAMETRES_DEFAUT130};
    if (!data || typeof data !== "object") return resultat;
    for (const [cle, valeur] of Object.entries(PARAMETRES_DEFAUT130)) {
        if (typeof valeur === "boolean" && typeof data[cle] === "boolean") resultat[cle] = data[cle];
    }
    if (["positions","ligne"].includes(data.presentationCandidats)) resultat.presentationCandidats = data.presentationCandidats;
    if (resultat.sansAide) for(const cle of CLES_AIDE130) resultat[cle]=false;
    return resultat;
}
function lireParametres130() {
    try { return normaliserParametres130(JSON.parse(localStorage.getItem(CLE_PARAMETRES130))); }
    catch (e) { console.warn("Paramètres illisibles",e); return {...PARAMETRES_DEFAUT130}; }
}
let parametres130 = lireParametres130();
function sansAideJeu130() { return mode==="jeu" && parametres130.sansAide; }
function analyseBloquee130() { return sansAideJeu130() && !partieGagnee; }
function synchroniserModeSansAide130() {
    const actif=sansAideJeu130();
    document.getElementById("commandesJeu")?.classList.toggle("sansAide130",actif);
    for(const id of ["commandesCandidats","outilsJeu130","btnEffacerCellule130","btnCandidatClavier"]) {
        const e=document.getElementById(id);
        if(e)e.hidden=actif;
    }
    const analyse=document.getElementById("analyseComparative130");
    if(analyse)analyse.hidden=analyseBloquee130();
    if(actif){
        modeCandidat=false;
        if(selectionMultiple130) reinitialiserSelection130();
        selectedCells.clear(); // La cellule active reste sélectionnable.
        const clavier=document.getElementById("clavier");
        clavier?.classList.remove("mode-candidat");
        clavier?.classList.add("mode-chiffre");
        const crayon=document.getElementById("btnCandidatClavier");
        crayon?.classList.remove("actif");
        crayon?.classList.add("inactif");
    }
}
function enregistrerParametres130(nouveaux) {
    const valeurs = normaliserParametres130(nouveaux);
    try { localStorage.setItem(CLE_PARAMETRES130,JSON.stringify(valeurs)); }
    catch (e) { console.warn(e); alert("Impossible d’enregistrer les paramètres."); return false; }
    parametres130 = valeurs;
    if (!parametres130.surlignerIdentiques) chiffresReperage130.clear();
    afficherTimer();
    mettreAJourClavier();
    afficherStatsJeu();
    dessinerTout();
    return true;
}

// Variables pour Pointer Events
let pointerStartCell = null;
// En mode simple, un toucher qui se déplace est réservé au défilement natif.
let pointDepartToucher130 = null;
const seuilToucher130 = 8; // pixels CSS
let dragSelection = false;

// =====================================================
// INITIALISATION
// =====================================================
// Safari peut présenter un appareil iOS comme un Mac. La taille physique
// logique de l'écran (pas celle d'une fenêtre partagée) permet de distinguer
// l'iPhone en mode ordinateur de l'iPad en mode ordinateur.
function petitEcranTactile130() {
    const largeur = Number(window.screen?.width) || window.innerWidth;
    const hauteur = Number(window.screen?.height) || window.innerHeight;
    return navigator.maxTouchPoints > 0 && Math.min(largeur,hauteur) < 600;
}
function identiteTelephone130() {
    return /iPhone|iPod/i.test(navigator.userAgent || "") ||
        /iPhone|iPod/i.test(navigator.platform || "");
}
function estIPad130() {
    if (/iPad/i.test(navigator.userAgent || "") || /iPad/i.test(navigator.platform || "")) return true;
    if (identiteTelephone130() || petitEcranTactile130()) return false;
    return navigator.maxTouchPoints > 1 &&
        /Mac/i.test(navigator.platform || navigator.userAgent || "");
}
function ipadPortrait130() {
    return estIPad130() && window.innerHeight >= window.innerWidth;
}
function ajusterCanvas(limiteLargeur=Infinity) {
    const partie = document.getElementById("partie130");
    const tablettePortrait = ipadPortrait130();
    const telephonePortrait = telephoneSelection130() && window.innerHeight >= window.innerWidth;
    partie?.classList.toggle("jeuIPad130",estIPad130());
    partie?.classList.toggle("jeuIPadPortrait130",tablettePortrait);
    const largeurDisponible = partie?.clientWidth || window.innerWidth - 16;
    const largeur = Math.min(largeurDisponible,1180,limiteLargeur);
    const hauteur = window.visualViewport?.height || window.innerHeight;
    const grand = window.innerWidth > 850 && !tablettePortrait;
    const maxLargeur = grand ? largeur - (sansAideJeu130()?262:422) : largeur;
    let maxHauteur = grand ? hauteur - 92 : hauteur - 265;
    let plafond = 620;
    if (telephonePortrait) {
        // En portrait, la grille utilise toute la largeur. La glissière
        // donne accès aux commandes si les barres Safari réduisent la hauteur.
        maxHauteur = Infinity;
        plafond = largeur;
    }
    if(tablettePortrait) {
        // La grille et toutes les commandes restent visibles ensemble sur
        // l'iPad en portrait. Tenir compte de la hauteur réelle du clavier
        // et de l'en-tête (ou de leur hauteur de secours si la page est cachée).
        const jeu = document.getElementById("jeu");
        const top = jeu?.getBoundingClientRect?.().top;
        const haut = Number.isFinite(top)?Math.max(80,top+(window.scrollY||0)):80;
        const commandes = document.getElementById("commandesJeu");
        const reserveCommandes = Math.max(sansAideJeu130()?207:337,commandes?.offsetHeight||0);
        maxHauteur = hauteur - haut - reserveCommandes - 12 - 24;
        plafond = largeur;
    }
    tailleGrille = Math.floor(Math.max(Math.min(220,maxLargeur),Math.min(maxLargeur,maxHauteur,plafond)));
    partie?.style.setProperty?.("--largeurGrille130",tailleGrille+"px");
    const ratio = Math.max(1,window.devicePixelRatio || 1);
    tailleCell = tailleGrille / 9;
    canvas.style.width = tailleGrille + "px";
    canvas.style.height = tailleGrille + "px";
    const pixels = Math.round(tailleGrille * ratio);
    if(canvas.width!==pixels) canvas.width=pixels;
    if(canvas.height!==pixels) canvas.height=pixels;
    ctx.setTransform(canvas.width/tailleGrille,0,0,canvas.height/tailleGrille,0,0);
}

// Le défilement dédié ne concerne que l'iPhone, pas l'iPad ni le Mac.
function telephoneSelection130() {
    if(estIPad130())return false;
    return identiteTelephone130() ||
        (petitEcranTactile130() &&
            (/Mac/i.test(navigator.platform || navigator.userAgent || "") ||
            window.matchMedia?.("(pointer: coarse)")?.matches));
}
const zoneDefilement130 = document.getElementById("partie130");
const railDefilement130 = document.getElementById("railDefilement130");
const curseurDefilement130 = document.getElementById("curseurDefilement130");
let priseRail130=null, signatureRail130="", attenteRail130=false;
function maximumDefilement130() {
    return Math.max(0,(zoneDefilement130.scrollHeight||0)-(zoneDefilement130.clientHeight||0));
}
function geometrieRail130() {
    const rect=railDefilement130.getBoundingClientRect();
    const hauteur=rect.height||0;
    const maximum=maximumDefilement130();
    const taille=Math.min(hauteur,Math.max(36,hauteur*(zoneDefilement130.clientHeight||0)/Math.max(1,zoneDefilement130.scrollHeight||0)));
    const trajet=Math.max(0,hauteur-taille);
    const position=maximum?trajet*(zoneDefilement130.scrollTop||0)/maximum:0;
    return {rect,maximum,taille,trajet,position};
}
function dessinerRail130() {
    if(!railDefilement130 || railDefilement130.hidden)return;
    const {maximum,taille,position}=geometrieRail130();
    curseurDefilement130.style.height=taille+"px";
    curseurDefilement130.style.top=position+"px";
    railDefilement130.setAttribute("aria-valuenow",String(maximum?Math.round(100*(zoneDefilement130.scrollTop||0)/maximum):0));
}
function signatureDisposition130() {
    return [window.innerWidth,window.visualViewport?.height||window.innerHeight,
        zoneDefilement130.hidden,zoneDefilement130.clientWidth,zoneDefilement130.clientHeight,
        zoneDefilement130.scrollHeight].join("/");
}
function actualiserDispositionRail130() {
    const actif=telephoneSelection130()&&!zoneDefilement130.hidden;
    document.documentElement?.classList.toggle("pageJeuTelephone130",actif);
    zoneDefilement130.classList.toggle("jeuTelephone130",actif);
    if(!actif) {
        zoneDefilement130.classList.remove("railVisible130");
        railDefilement130.hidden=true;priseRail130=null;
        ajusterCanvas();
        signatureRail130=signatureDisposition130();
        return;
    }
    const hauteur=(window.visualViewport?.height||window.innerHeight)+"px";
    zoneDefilement130.style.setProperty?.("--hauteurVue130",hauteur);
    railDefilement130.style.setProperty?.("--hauteurVue130",hauteur);
    const ancien=zoneDefilement130.scrollTop||0;
    zoneDefilement130.classList.remove("railVisible130");
    ajusterCanvas();
    let visible=maximumDefilement130()>1;
    if(visible) {
        zoneDefilement130.classList.add("railVisible130");
        ajusterCanvas();
        if(maximumDefilement130()<=1) {
            // Si la réduction de la grille a suffi, récupérer la place
            // du rail sans agrandir à nouveau la grille.
            const largeurReduite=zoneDefilement130.clientWidth;
            zoneDefilement130.classList.remove("railVisible130");
            ajusterCanvas(largeurReduite);
            visible=maximumDefilement130()>1;
            if(visible){zoneDefilement130.classList.add("railVisible130");ajusterCanvas();}
        }
    }
    zoneDefilement130.scrollTop=visible?Math.min(ancien,maximumDefilement130()):0;
    railDefilement130.hidden=!visible;
    if(!visible)priseRail130=null;
    dessinerRail130();
    signatureRail130=signatureDisposition130();
}
function rafraichirDispositionJeu130() {
    synchroniserModeSansAide130();
    actualiserDispositionRail130();
    dessinerTout();
}
function defilerRail130(y,prise) {
    const {rect,maximum,trajet}=geometrieRail130();
    if(trajet>0)zoneDefilement130.scrollTop=Math.max(0,Math.min(1,(y-rect.top-prise)/trajet))*maximum;
    dessinerRail130();
}
railDefilement130.addEventListener("pointerdown",e=>{
    if(railDefilement130.hidden||e.isPrimary===false||(e.button!==undefined&&e.button!==0))return;
    e.preventDefault();
    const {rect,position,taille}=geometrieRail130();
    const y=e.clientY-rect.top;
    priseRail130={id:e.pointerId,decalage:y>=position&&y<=position+taille?y-position:taille/2};
    railDefilement130.setPointerCapture?.(e.pointerId);
    defilerRail130(e.clientY,priseRail130.decalage);
});
railDefilement130.addEventListener("pointermove",e=>{
    if(!priseRail130||priseRail130.id!==e.pointerId)return;
    e.preventDefault();defilerRail130(e.clientY,priseRail130.decalage);
});
for(const evt of ["pointerup","pointercancel","lostpointercapture"])
    railDefilement130.addEventListener(evt,e=>{if(priseRail130?.id===e.pointerId)priseRail130=null;});
railDefilement130.addEventListener("keydown",e=>{
    let pos=zoneDefilement130.scrollTop||0;
    const pas=zoneDefilement130.clientHeight*.8;
    switch(e.key){
        case "ArrowUp":pos-=40;break;case "ArrowDown":pos+=40;break;
        case "PageUp":pos-=pas;break;case "PageDown":pos+=pas;break;
        case "Home":pos=0;break;case "End":pos=maximumDefilement130();break;default:return;
    }
    e.preventDefault();zoneDefilement130.scrollTop=Math.max(0,Math.min(maximumDefilement130(),pos));dessinerRail130();
});
zoneDefilement130.addEventListener("scroll",dessinerRail130);
if(typeof ResizeObserver!=="undefined") {
    const observateur=new ResizeObserver(()=>{
        if(!telephoneSelection130()||zoneDefilement130.hidden||attenteRail130||signatureDisposition130()===signatureRail130)return;
        attenteRail130=true;
        requestAnimationFrame(()=>{
            attenteRail130=false;
            if(!zoneDefilement130.hidden && signatureDisposition130()!==signatureRail130)rafraichirDispositionJeu130();
        });
    });
    for(const element of [zoneDefilement130,document.getElementById("jeu"),document.getElementById("zoneStats"),document.getElementById("nomPartie")])if(element)observateur.observe(element);
}
ajusterCanvas();
window.addEventListener("resize",rafraichirDispositionJeu130);
window.visualViewport?.addEventListener("resize",rafraichirDispositionJeu130);

function afficherVersionApp() {
    const zone = document.getElementById("versionApp");
    if (zone) {
        zone.textContent = VERSION_APP;
    }
}

function afficherRubriqueAide130(rubrique) {
    for(const [cle,nom] of [["utilisation","Utilisation"],["techniques","Techniques"],["analyse","Analyse"]]) {
        const actif=rubrique===cle;
        document.getElementById("aide"+nom+"130").hidden=!actif;
        document.getElementById("ongletAide"+nom+"130").setAttribute("aria-pressed",String(actif));
    }
    document.getElementById("conteneurAide130").scrollTop=0;
}
function ouvrirAide() {
    document.getElementById("fenetreAide").style.display = "flex";
    afficherRubriqueAide130("utilisation");
}

function fermerAide() {
    document.getElementById("fenetreAide").style.display = "none";
}

window.addEventListener("click", function (e) {
    const modalAide = document.getElementById("fenetreAide");
    if (e.target === modalAide) {
        fermerAide();
    }

});

// =====================================================
// DESSIN
// =====================================================
function dessinerTout() {
    synchroniserModeSansAide130();
    ctx.clearRect(0, 0, tailleGrille, tailleGrille);

    dessinerCouleurs();
    dessinerSurlignage();
    dessinerFondSelection130();
    dessinerGrille();
    dessinerCandidats();
    dessinerChiffres();
    dessinerSelection();

    dessinerVictoire();
    mettreAJourChiffresCompletes130();
    actualiserStatutAnalyse130();
    if (typeof planifierSauvegarde130 === "function") planifierSauvegarde130();
}

function dessinerGrille() {
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1;

    for (let i = 0; i <= 9; i++) {
        let p = i * tailleCell;

        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, tailleGrille);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(tailleGrille, p);
        ctx.stroke();
    }

    ctx.lineWidth = 3;

    for (let i = 0; i <= 9; i += 3) {
        let p = i * tailleCell;

        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, tailleGrille);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(tailleGrille, p);
        ctx.stroke();
    }
}

function dessinerSurlignage() {
    if (!caseSel || !parametres130.surlignerZone) return;
    let l = caseSel.l;
    let c = caseSel.c;

    ctx.fillStyle = "rgba(200,200,200,0.4)";

    ctx.fillRect(0, l * tailleCell, tailleGrille, tailleCell);
    ctx.fillRect(c * tailleCell, 0, tailleCell, tailleGrille);

    let blocL = Math.floor(l / 3) * 3;
    let blocC = Math.floor(c / 3) * 3;

    ctx.fillStyle = "rgba(180,180,180,0.4)";
    ctx.fillRect(
        blocC * tailleCell,
        blocL * tailleCell,
        tailleCell * 3,
        tailleCell * 3
    );
}

function dessinerChiffres() {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            let n = grille[l][c];

            if (n !== 0) {
                let x = c * tailleCell + tailleCell / 2;
                let y = l * tailleCell + tailleCell / 2;

                if ((mode === "preparation" || parametres130.contradictions) && !estValidePlacement(l, c, n)) {
                    ctx.fillStyle = "red";
                    const taillePolice = Math.floor(tailleCell * 0.7);
                    ctx.font = `${taillePolice}px Arial`;
                } else {
                    if (mode === "preparation") {
                        ctx.fillStyle = "blue";
                        const taillePolice = Math.floor(tailleCell * 0.7);
                        ctx.font = `${taillePolice}px Arial`;
                    } else if (mode === "jeu") {
                        if (grilleFixe[l][c]) {
                            ctx.fillStyle = "black";
                            const taillePolice = Math.floor(tailleCell * 0.7);
                            ctx.font = `${taillePolice}px Arial`;
                        } else {
                            ctx.fillStyle = "grey";
                            const taillePolice = Math.floor(tailleCell * 0.72);
                            ctx.font = `${taillePolice}px 'Patrick Hand'`;
                        }
                    }
                }

                ctx.fillText(n, x, y);
            }
        }
    }
}

function dessinerCandidats() {
    if (candidatsMasques || sansAideJeu130()) return;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            if (grille[l][c] !== 0 || !grilleCand[l][c].length) continue;
            const liste = grilleCand[l][c];
            const ligne = parametres130.presentationCandidats === "ligne";
            // En ligne : espacement centré, adapté au nombre de candidats.
            const ordonnes = ligne ? liste.slice().sort((a,b)=>a.n-b.n) : liste;
            const pas = Math.min(tailleCell * 0.24, tailleCell * 0.91 / ordonnes.length);
            ctx.font = ligne ? Math.max(8,Math.min(18,Math.floor(tailleCell * 0.34))) + "px 'Patrick Hand'" : Math.max(9,Math.floor(tailleCell * 0.30)) + "px 'Patrick Hand'";

            ordonnes.forEach((cand,i) => {
                const n = cand.n;
                const x = ligne ? (c + 0.5) * tailleCell + (i-(ordonnes.length-1)/2)*pas
                    : c * tailleCell + ((n-1)%3) * tailleCell/3 + tailleCell/6;
                const y = ligne ? (l + 0.5) * tailleCell
                    : l * tailleCell + Math.floor((n-1)/3)*tailleCell/3 + tailleCell/6;
                ctx.fillStyle = (mode === "preparation" || parametres130.contradictions) && !estValidePlacement(l,c,n)
                    ? couleurCandidatErreur : cand.c;
                if (ligne) ctx.fillText(n,x,y,pas*0.9);
                else ctx.fillText(n,x,y);
            });
        }
    }
}

function couleurContour130() {
    // L'ancienne couleur par défaut était un fond rose translucide.
    return couleurSelection === "rgba(255,200,200,0.5)" ? "#d43c35" : couleurSelection;
}

// Teinte temporaire : aucune modification des annotations ni des sauvegardes.
function dessinerFondSelection130() {
    if (chiffresReperage130.size && selectionMultiple130) {
        dessinerFondReperage130();
        return;
    }
    const cellules = getCellsSelectionnees();
    if (!cellules.length) return;
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = sansAideJeu130() ? "#444" : couleurContour130();
    for (const {l,c} of cellules) ctx.fillRect(c*tailleCell,l*tailleCell,tailleCell,tailleCell);
    ctx.restore();
}

// Les couleurs de repérage sont uniquement dessinées : elles ne modifient
// ni les couleurs manuelles ni les candidats enregistrés.
function couleursReperageCellule130(l,c) {
    const couleurs = [];
    for (const [n,couleur] of chiffresReperage130) {
        if (correspondReperage130(l,c,n)) couleurs.push(couleur);
    }
    return couleurs;
}
function dessinerFondReperage130() {
    ctx.save();
    ctx.globalAlpha = 0.24;
    const w=tailleCell;
    for (let l=0;l<9;l++) for(let c=0;c<9;c++) {
        const couleurs=couleursReperageCellule130(l,c);
        if (!couleurs.length) continue;
        const x=c*w,y=l*w;
        if(couleurs.length===1) {
            ctx.fillStyle=couleurs[0];
            ctx.fillRect(x,y,w,w);
        } else if(couleurs.length===2) {
            // Les deux couleurs restent immédiatement distinguables.
            ctx.fillStyle=couleurs[0];
            ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x,y+w);ctx.closePath();ctx.fill();
            ctx.fillStyle=couleurs[1];
            ctx.beginPath();ctx.moveTo(x+w,y);ctx.lineTo(x+w,y+w);ctx.lineTo(x,y+w);ctx.closePath();ctx.fill();
        } else {
            // Toutes les couleurs, même au-delà de trois critères.
            ctx.save();
            ctx.beginPath();ctx.rect(x,y,w,w);ctx.clip();
            ctx.translate(x+w/2,y+w/2);ctx.rotate(-Math.PI/4);
            const diag=Math.SQRT2*w,bande=diag/couleurs.length;
            couleurs.forEach((couleur,i)=>{
                ctx.fillStyle=couleur;
                ctx.fillRect(-diag/2,-diag/2+i*bande,diag,bande);
            });
            ctx.restore();
        }
    }
    ctx.restore();
}

function dessinerSelection() {
    const cellules = getCellsSelectionnees();
    if (!cellules.length) return;
    const ensemble = new Set(cellules.map(({l,c})=>keyCell(l,c)));
    ctx.strokeStyle = sansAideJeu130() ? "#444" : couleurContour130();
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    const bord = (x1,y1,x2,y2) => {
        // Ne pas couper les contours situés au bord du canvas.
        const limite = v=>Math.max(1.5,Math.min(tailleGrille-1.5,v));
        ctx.moveTo(limite(x1),limite(y1));
        ctx.lineTo(limite(x2),limite(y2));
    };
    for (const {l,c} of cellules) {
        const x=c*tailleCell,y=l*tailleCell,w=tailleCell;
        if(!ensemble.has(keyCell(l-1,c))) bord(x,y,x+w,y);
        if(!ensemble.has(keyCell(l+1,c))) bord(x,y+w,x+w,y+w);
        if(!ensemble.has(keyCell(l,c-1))) bord(x,y,x,y+w);
        if(!ensemble.has(keyCell(l,c+1))) bord(x+w,y,x+w,y+w);
    }
    ctx.stroke();
}

function dessinerCouleurs() {
    if (sansAideJeu130()) return;
    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            const couleurs = grilleCouleur[l][c];

            if (!couleurs || couleurs.length === 0) continue;

            const x = c * tailleCell;
            const y = l * tailleCell;
            const w = tailleCell;
            const h = tailleCell;

            // 1 couleur : fond plein
            if (couleurs.length === 1) {
                ctx.fillStyle = couleurTransparente(couleurs[0]);
                ctx.fillRect(x, y, w, h);
            }

            // 2 couleurs : diagonale simple
            else if (couleurs.length === 2) {
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + w, y);
                ctx.lineTo(x, y + h);
                ctx.closePath();
                ctx.fillStyle = couleurTransparente(couleurs[0]);
                ctx.fill();

                ctx.beginPath();
                ctx.moveTo(x + w, y);
                ctx.lineTo(x + w, y + h);
                ctx.lineTo(x, y + h);
                ctx.closePath();
                ctx.fillStyle = couleurTransparente(couleurs[1]);
                ctx.fill();
            }

            // 3 couleurs : 3 bandes diagonales régulières
            // 3 couleurs : 3 bandes diagonales régulières sans chevauchement
            else {
                ctx.save();

                // clip à la cellule
                ctx.beginPath();
                ctx.rect(x, y, w, h);
                ctx.clip();

                // centre de la cellule
                const cx = x + w / 2;
                const cy = y + h / 2;

                // diagonale utile après rotation
                const diag = Math.sqrt(w * w + h * h);

                // largeur d'une bande
                const bande = diag / 3;

                // rotation pour obtenir des bandes à 45°
                ctx.translate(cx, cy);
                ctx.rotate(-Math.PI / 4);

                // bande 1
                ctx.fillStyle = couleurTransparente(couleurs[0]);
                ctx.fillRect(-diag / 2, -diag / 2, diag, bande);

                // bande 2
                ctx.fillStyle = couleurTransparente(couleurs[1]);
                ctx.fillRect(-diag / 2, -diag / 2 + bande, diag, bande);

                // bande 3
                ctx.fillStyle = couleurTransparente(couleurs[2]);
                ctx.fillRect(-diag / 2, -diag / 2 + 2 * bande, diag, bande);

                ctx.restore();
            }
        }
    }
}

function colorerSelection() {
    if (sansAideJeu130()) return;
    const cellules = getCellsSelectionnees();

    cellules.forEach(({ l, c }) => {
        ajouterCouleurCellule(l, c, couleurCellule);
    });

    viderSelectionApresAction130();
    dessinerTout();
}



function dessinerVictoire() {
    if (!partieGagnee) return;

    ctx.fillStyle = "rgba(120, 220, 120, 0.28)";
    ctx.fillRect(0, 0, tailleGrille, tailleGrille);

    ctx.fillStyle = "rgba(0, 120, 0, 0.95)";
    ctx.font = "bold 56px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Gagné !", tailleGrille / 2, tailleGrille / 2);
}

// =====================================================
// SAVE / LOAD
// =====================================================
function sauverPartie(){const data=construireDonneesSauvegarde();data.pileUndo=pileUndo;data.partieId=actif130;data.savedAt=Date.now();exporter130(data);}
function chargerPartie(event){const file=event.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const d=JSON.parse(reader.result);if(d?.format===FORMAT_LOT130)importerToutesParties130(d);else importer130(d);}catch(e){alert('Fichier de sauvegarde invalide : '+e.message);}finally{event.target.value='';}};reader.readAsText(file);}

function afficherNomPartie() {
    // Réduire uniquement le nom affiché des grilles de bibliothèque.
    // Les noms enregistrés, les tentatives et l'identifiant restent inchangés.
    let nomAffiche = nomSauvegarde;
    const id = grilleBibliotheque?.id;
    if (typeof id === "string" && id && nomAffiche.startsWith(id)) {
        const suffixe = nomAffiche.slice(id.length).match(/^-(?:facile|moyen|difficile|expert)( \(\d+\))?$/i);
        if (suffixe) nomAffiche = id + (suffixe[1] || "");
    }
    document.getElementById("nomPartie").textContent = grilleBibliotheque
        ? nomAffiche + " — " + texteNoteSudokuJS(grilleBibliotheque)
        : nomAffiche;
}

function construireDonneesSauvegarde() {
    actualiserTemps();
    return {
        version: VERSION_SAUVEGARDE,
        grilleBibliotheque: grilleBibliotheque,
        codeGrille: mode === "jeu" ? codeGrilleHistorique(grille, grilleFixe) : null,
        nom: nomSauvegarde,
        grille: grille,
        grilleCand: grilleCand,
        grilleFixe: grilleFixe,
        grilleCouleur: grilleCouleur,
        mode: mode,
        modeCandidat: modeCandidat,
        tempsEcoule: tempsEcoule,
        tempsJeuMs: actifMs + (timerDepart === null ? 0 : Math.max(0, Date.now() - timerDepart)),
        tempsTotal: tempsTotal,
        debutTotal: debutTotal,
        candidatsMasques: candidatsMasques,
        couleurCandidat: couleurCandidat,
        couleurSelection: couleurSelection,
        couleurCellule: couleurCellule,
        statsSolveur: statsSolveur,
        statsJeu: statsJeu,
        partieGagnee: partieGagnee
    };
}

function sauvegardeLocaleSilencieuse() {
    try {
        if (mode === "jeu") {
            arreterTimer();
        }

        const data = construireDonneesSauvegarde();
        localStorage.setItem("sudoku_autosave", JSON.stringify(data));
    } catch (err) {
        console.error("Erreur autosave :", err);
    }
}

function chargerAutosaveLocale(donnees = null) {
    annulerChiffreEnAttente130();
    try {
        const brut = donnees ? JSON.stringify(donnees) : localStorage.getItem("sudoku_autosave");
        if (!brut) return;

        const data = JSON.parse(brut);

        grille = data.grille ?? Array.from({ length: 9 }, () => Array(9).fill(0));
        grilleCand = data.grilleCand ?? Array.from({ length: 9 }, () =>
            Array.from({ length: 9 }, () => [])
        );
        grilleFixe = data.grilleFixe ?? Array.from({ length: 9 }, () => Array(9).fill(false));
        grilleCouleur = data.grilleCouleur ?? Array.from({ length: 9 }, () =>
        Array.from({ length: 9 }, () => [])
        );
        mode = data.mode ?? "preparation";
        modeCandidat = data.modeCandidat ?? false;

        arreterTimer();
            tempsEcoule = data.tempsEcoule ?? 0;
            actifMs = Number.isFinite(data.tempsJeuMs) ? data.tempsJeuMs : tempsEcoule * 1000;
            tempsTotal = data.tempsTotal ?? tempsEcoule;
            debutTotal = null;
            candidatsMasques = data.candidatsMasques ?? false;
        couleurCandidat = data.couleurCandidat ?? "grey";
        couleurSelection = data.couleurSelection ?? "#d43c35";
        couleurCellule = data.couleurCellule ?? "#ffcccc";
        synchroniserPalettes130();

        grilleBibliotheque = data.grilleBibliotheque ?? null;
            statsSolveur = data.statsSolveur ?? null;
        statsPosition130 = null;
        statsJeu = {
            ...creerStatsJeuParDefaut(),
            ...(data.statsJeu ?? {})
        };
        guessActif = false;

        partieGagnee = data.partieGagnee ?? false;
            debutTotal = mode === "jeu" && !partieGagnee ? (data.debutTotal ?? Date.now() - tempsTotal * 1000) : null;

        nomSauvegarde = data.nom ?? "sudoku";
        afficherNomPartie();
        const infoNiveauCharge = extraireInfosNiveauDepuisNom(nomSauvegarde);
        definirNiveauPartie(grilleBibliotheque?.id ? "classique" : infoNiveauCharge.typeNiveau, grilleBibliotheque?.classe ?? infoNiveauCharge.niveau);

        selectedCells.clear();
        reinitialiserSelection130();
        caseSel = null;
        pileUndo = Array.isArray(data.pileUndo) ? data.pileUndo : [];
        drag = false;
        pointerStartCell = null;
        dragSelection = false;
        longPress = false;
        clearTimeout(pressTimer);

        if (mode === "jeu") {
            document.getElementById("btnValider").style.display = "none";
            document.getElementById("infoMode").style.display = "inline";
        } else {
            document.getElementById("btnValider").style.display = "inline";
            document.getElementById("infoMode").style.display = "none";
        }

        afficherBoutonCandidats();

        arreterTimer();
        afficherTimer();

        verifierGrille();
        mettreAJourClavier();
        afficherStatsSolveur();
        afficherStatsJeu();
        dessinerTout();

        if (mode === "jeu" && !partieGagnee) {
            demarrerTimer();
        }
    } catch (err) {
        console.error("Erreur chargement autosave :", err);
    }
}

function quitterPartie() {
    sauvegardeLocaleSilencieuse();

    alert("Partie enregistrée avant fermeture.");

    try {
        window.close();
    } catch (err) {
        console.error(err);
    }
}

function dateFormatSauvegarde() {
    const d = new Date();

    const annee = d.getFullYear();
    const mois = String(d.getMonth() + 1).padStart(2, "0");
    const jour = String(d.getDate()).padStart(2, "0");

    return `${annee}${mois}${jour}-`;
}

// =====================================================
// MINUTERIE
// =====================================================
function formaterTemps(totalSecondes) {
    totalSecondes = Math.max(0, Math.floor(totalSecondes));
    if (totalSecondes >= 86400) return `${Math.floor(totalSecondes/86400)} j ${Math.floor(totalSecondes%86400/3600)} h ${Math.floor(totalSecondes%3600/60)} min`;
    if (totalSecondes >= 3600) return `${Math.floor(totalSecondes/3600)} h ${Math.floor(totalSecondes%3600/60)} min`;
    let minutes = Math.floor(totalSecondes / 60);
    let secondes = totalSecondes % 60;

    let mm = String(minutes).padStart(2, "0");
    let ss = String(secondes).padStart(2, "0");

    return mm + ":" + ss;
}

function actualiserTemps() {
    const maintenant = Date.now();
    tempsEcoule = Math.floor((actifMs + (timerDepart === null ? 0 : Math.max(0, maintenant - timerDepart))) / 1000);
    if (debutTotal !== null) tempsTotal = Math.max(tempsEcoule, Math.floor((maintenant - debutTotal) / 1000));
}
function afficherTimer() {
    actualiserTemps();
    document.getElementById("timer").textContent = formaterTemps(tempsEcoule);
    document.getElementById("timerTotal").textContent = formaterTemps(tempsTotal);
    document.getElementById("chronoJeu130").hidden = !parametres130.chronoJeu;
    document.getElementById("chronoTotal130").hidden = !parametres130.chronoTotal;
}
function demarrerTimer() {
    if (mode !== "jeu" || partieGagnee) return;
    if (debutTotal === null) debutTotal = Date.now() - tempsTotal * 1000;
    if (timerInterval === null) timerInterval = setInterval(afficherTimer, 250);
    if (!document.hidden && document.hasFocus() && timerDepart === null) timerDepart = Date.now();
    afficherTimer();
}
function arreterTimer() {
    if (timerDepart !== null) actifMs += Math.max(0, Date.now() - timerDepart);
    timerDepart = null;
    if (timerInterval !== null) clearInterval(timerInterval);
    timerInterval = null;
    afficherTimer();
}
function reinitialiserTimer() {
    arreterTimer();
    debutTotal = null;
    actifMs = tempsEcoule = tempsTotal = 0;
    afficherTimer();
}
function synchroniserTimer() {
    if (document.getElementById("partie130")?.hidden) return;
    if (mode !== "jeu" || partieGagnee || debutTotal === null) return;
    if (document.hidden || !document.hasFocus()) {
        if (timerDepart !== null) actifMs += Math.max(0, Date.now() - timerDepart);
        timerDepart = null;
        afficherTimer();
    } else demarrerTimer();
}
document.addEventListener("visibilitychange", synchroniserTimer);
window.addEventListener("blur", synchroniserTimer);
window.addEventListener("focus", synchroniserTimer);
function afficherBoutonCandidats() {
    document.getElementById("btnCandidat").textContent = candidatsMasques ? "Afficher candidats" : "Masquer candidats";
}
function toggleVisibiliteCandidats() {
    if (sansAideJeu130()) return;
    candidatsMasques = !candidatsMasques;
    afficherBoutonCandidats();
    if (chiffresReperage130.size) appliquerReperage130(chiffresReperage130.keys());
    dessinerTout();
}

// =====================================================
// LOGIQUE SUDOKU
// =====================================================
function nouvelleGrille() {
    nouvelleIdentite130();
    grilleBibliotheque = null;
    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            grille[l][c] = 0;
            grilleCand[l][c] = [];
            grilleFixe[l][c] = false;
            grilleErreur[l][c] = false;
            grilleCouleur[l][c] = [];
        }
    }

    mode = "preparation";
    modeCandidat = false;
    caseSel = null;
    selectedCells.clear();
    reinitialiserSelection130();
    pileUndo = [];

    drag = false;
    pointerStartCell = null;
    dragSelection = false;
    longPress = false;
    partieGagnee = false;
    clearTimeout(pressTimer);
    document.getElementById("btnValider").style.display = "inline";
    document.getElementById("infoMode").style.display = "none";
    candidatsMasques = false; afficherBoutonCandidats();

    ajusterCanvas();
    dessinerTout();
    reinitialiserTimer();
    reinitialiserStatsJeu();
    reinitialiserInfosHistoriquePartie();

    statsSolveur = null;
    statsPosition130 = null;
    afficherStatsSolveur();

    mettreAJourClavier();

    nomSauvegarde = "sudoku";
    afficherNomPartie();

    focusGrille();
}

function effacerCands() {
    if (sansAideJeu130()) return;

    let cellules = getCellsSelectionnees();

    cellules.forEach(({ l, c }) => {

        if (grilleFixe[l][c]) return;

        if (grilleCand[l][c].length > 0) {
            grilleCand[l][c] = [];

            if (statsJeu) {
                statsJeu.effacements += 1;
            }
        }

    });

    viderSelectionApresAction130();
    verifierGrille();
    dessinerTout();
    afficherStatsJeu();
}

function effacer(cellules = getCellsSelectionnees()) {
    if (sansAideJeu130()) return;

    cellules.forEach(({ l, c }) => {

        if (grilleFixe[l][c]) return;

        const avaitQuelqueChose =
            (grille[l][c] !== 0) ||
            (grilleCand[l][c].length > 0);

        grille[l][c] = 0;
        grilleCand[l][c] = [];

        if (avaitQuelqueChose && statsJeu) {
            statsJeu.effacements += 1;
        }

    });

    viderSelectionApresAction130();
    verifierGrille();
    dessinerTout();
    afficherStatsJeu();
}

function effacerBouton() {
    if (sansAideJeu130()) return;
    if (!getCellsSelectionnees().length) return;
    sauverEtat();
    effacer();
}

function effacerCelluleActive130() {
    if (sansAideJeu130()) return;
    if (!caseSel) return;
    sauverEtat();
    effacer([caseSel]);
}
function effacerBoutonCands() {
    if (sansAideJeu130()) return;
    if (!getCellsSelectionnees().length) return;
    sauverEtat();
    effacerCands();
}

function grilleCompleteEtValide() {
    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            const n = grille[l][c];
            if (n === 0) return false;
            if (!estValidePlacement(l, c, n)) return false;
        }
    }
    return true;
}

function verifierVictoire() {
    if (mode !== "jeu") return;
    if (partieGagnee) return;

    if (grilleCompleteEtValide()) {
        partieGagnee = true;
        arreterTimer();
        debutTotal = null;
        enregistrerPartieTermineeHistorique();
        dessinerTout();
        afficherComparaisonFinPartie();
    }
}

// =====================================================
// CANDIDATS
// =====================================================
function creerCandidatsCellule(l, c) {
    if (grille[l][c] !== 0) return 0;

    const anciens = new Set(grilleCand[l][c].map(x => x.n));
    const nouveaux = [];

    for (let n = 1; n <= 9; n++) {
        if (estValide(l, c, n)) {
            nouveaux.push({ n: n, c: couleurCandidat });
        }
    }

    grilleCand[l][c] = nouveaux;

    let ajoutes = 0;
    for (const cand of nouveaux) {
        if (!anciens.has(cand.n)) {
            ajoutes += 1;
        }
    }

    return ajoutes;
}

function supprimerCandidatAutour(l, c, n) {
    for (let i = 0; i < 9; i++) {
        grilleCand[l][i] = grilleCand[l][i].filter(x => x.n !== n);
    }

    for (let i = 0; i < 9; i++) {
        grilleCand[i][c] = grilleCand[i][c].filter(x => x.n !== n);
    }

    let blocL = Math.floor(l / 3) * 3;
    let blocC = Math.floor(c / 3) * 3;

    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            let ll = blocL + i;
            let cc = blocC + j;
            grilleCand[ll][cc] = grilleCand[ll][cc].filter(x => x.n !== n);
        }
    }
}

function creerTousCandidats() {
    if (sansAideJeu130()) return;
    if (mode !== "jeu") return;
    if (partieGagnee) return;

    sauverEtat();

    if (statsJeu && statsJeu.premier_usage_tous_cands === null) {
        statsJeu.premier_usage_tous_cands = tempsEcoule;
    }

    let totalAjoutes = 0;

    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            if (grilleFixe[l][c]) continue;
            if (grille[l][c] !== 0) continue;

            totalAjoutes += creerCandidatsCellule(l, c);
        }
    }

    if (statsJeu) {
        statsJeu.candidats_ajoutes_tous_cands += totalAjoutes;
    }

    dessinerTout();
    afficherStatsJeu();
}

// =====================================================
// VALIDATION
// =====================================================
function estValide(l, c, n) {
    for (let i = 0; i < 9; i++) {
        if (grille[l][i] === n) return false;
    }

    for (let i = 0; i < 9; i++) {
        if (grille[i][c] === n) return false;
    }

    let blocL = Math.floor(l / 3) * 3;
    let blocC = Math.floor(c / 3) * 3;

    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (grille[blocL + i][blocC + j] === n) return false;
        }
    }

    return true;
}

function estValidePlacement(l, c, n) {
    for (let i = 0; i < 9; i++) {
        if (i !== c && grille[l][i] === n) return false;
    }

    for (let i = 0; i < 9; i++) {
        if (i !== l && grille[i][c] === n) return false;
    }

    let blocL = Math.floor(l / 3) * 3;
    let blocC = Math.floor(c / 3) * 3;

    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            let ll = blocL + i;
            let cc = blocC + j;

            if ((ll !== l || cc !== c) && grille[ll][cc] === n) {
                return false;
            }
        }
    }

    return true;
}

function compterSolutions(grilleTest, limite = 2) {
    let nb = 0;

    function chercher() {
        if (nb >= limite) return;

        let meilleureCase = null;
        let meilleursCandidats = null;

        for (let l = 0; l < 9; l++) {
            for (let c = 0; c < 9; c++) {
                if (grilleTest[l][c] === 0) {
                    let candidats = [];

                    for (let n = 1; n <= 9; n++) {
                        if (estValidePlacementDansGrille(grilleTest, l, c, n)) {
                            candidats.push(n);
                        }
                    }

                    if (candidats.length === 0) return;

                    if (meilleursCandidats === null || candidats.length < meilleursCandidats.length) {
                        meilleureCase = { l, c };
                        meilleursCandidats = candidats;
                    }
                }
            }
        }

        if (meilleureCase === null) {
            nb++;
            return;
        }

        for (let n of meilleursCandidats) {
            grilleTest[meilleureCase.l][meilleureCase.c] = n;
            chercher();
            grilleTest[meilleureCase.l][meilleureCase.c] = 0;

            if (nb >= limite) return;
        }
    }

    chercher();
    return nb;
}

function estValidePlacementDansGrille(g, l, c, n) {
    for (let i = 0; i < 9; i++) {
        if (i !== c && g[l][i] === n) return false;
        if (i !== l && g[i][c] === n) return false;
    }

    let l0 = Math.floor(l / 3) * 3;
    let c0 = Math.floor(c / 3) * 3;

    for (let i = l0; i < l0 + 3; i++) {
        for (let j = c0; j < c0 + 3; j++) {
            if ((i !== l || j !== c) && g[i][j] === n) return false;
        }
    }

    return true;
}

function validerGrilleDepart() {
    if (mode === "jeu") {
        return false;
    }

    let ok = true;

    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            let n = grille[l][c];

            if (n !== 0 && !estValidePlacement(l, c, n)) {
                ok = false;
            }
        }
    }

    if (!ok) {
        alert("La grille de départ contient des erreurs.");
        dessinerTout();
        return false;
    }

    let copieGrille = grille.map(ligne => ligne.slice());
    let nbSolutions = compterSolutions(copieGrille, 2);

    if (nbSolutions === 0) {
        alert("La grille de départ est impossible : aucune solution.");
        dessinerTout();
        return false;
    }

    if (nbSolutions > 1) {
        alert("La grille de départ est ambiguë : plusieurs solutions possibles.");
        dessinerTout();
        return false;
    }

    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            grilleFixe[l][c] = (grille[l][c] !== 0);
        }
    }

    mode = "jeu";
    modeCandidat = false;
    partieGagnee = false;
    reinitialiserTimer();
    demarrerTimer();
    selectedCells.clear();
    reinitialiserSelection130();
    candidatsMasques = false; afficherBoutonCandidats();
    document.getElementById("btnValider").style.display = "none";
    document.getElementById("infoMode").style.display = "inline";

    const analyse = resoudreSudokuJS(grille);
    statsSolveur = analyse.success ? analyse.stats : null;
    statsPosition130 = null;
    const note = noterSudokuJS(statsSolveur);
    grilleBibliotheque = note ? {id:null, classe:note.classe, note:note.note} : null;
    afficherNomPartie();
    afficherStatsSolveur();

    dessinerTout();

    focusGrille();
    return true;
}

function verifierGrille() {
    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            grilleErreur[l][c] = false;

            let n = grille[l][c];

            if (n !== 0) {
                if (!estValidePlacement(l, c, n)) {
                    grilleErreur[l][c] = true;
                }
            }
        }
    }
}

// Un chiffre n'est complet que si les neuf occurrences ne se contredisent pas.
// On ne consulte jamais la solution (ce serait une aide supplémentaire).
function chiffreComplet130(n) {
    if (mode !== "jeu") return false;
    let compte = 0;
    for (let l=0;l<9;l++) for (let c=0;c<9;c++) {
        if (grille[l][c] === n) {
            if (!estValidePlacement(l,c,n)) return false;
            compte++;
        }
    }
    return compte === 9;
}
function peutRetirerCandidatComplet130(n) {
    // Lorsque l'effacement automatique est désactivé, permettre encore le
    // retrait manuel d'un candidat ancien, sans pouvoir en ajouter d'autres.
    return modeCandidat && getCellsSelectionnees().some(({l,c})=>
        !grilleFixe[l][c] && grille[l][c]===0 && grilleCand[l][c].some(x=>x.n===n));
}
function chiffreBloque130(n) {
    return parametres130.griserCompletes && chiffreComplet130(n) && !peutRetirerCandidatComplet130(n);
}
function mettreAJourChiffresCompletes130() {
    for (let n=1;n<=9;n++) {
        const bouton = document.getElementById("chiffreClavier"+n);
        if (!bouton) continue;
        const complet = parametres130.griserCompletes && chiffreComplet130(n);
        bouton.classList.toggle("complet130",complet);
        const couleurRepere = selectionMultiple130 ? chiffresReperage130.get(n) : null;
        const repere = !!couleurRepere;
        bouton.classList.toggle("repere130",repere);
        bouton.style.backgroundColor = repere ? couleurTransparente(couleurRepere,0.28) : "";
        bouton.style.borderColor = repere ? couleurTransparente(couleurRepere,0.62) : "";
        bouton.style.boxShadow = repere ? "inset 0 0 0 1px "+couleurTransparente(couleurRepere,0.62) : "";
        bouton.disabled = complet && !peutRetirerCandidatComplet130(n);
        bouton.title = complet ? n + " : 9 chiffres placés" : repere ? n+" : critère de repérage (double clic pour le retirer)" : "";
        // Garder la position du bouton ; afficher le chiffre seulement pour
        // le retrait exceptionnel d'un ancien candidat encore présent.
        bouton.textContent = complet && bouton.disabled ? "" : String(n);
        bouton.setAttribute("aria-label",(complet?n+" : complet":String(n))+(repere?" : critère de repérage":""));
    }
}

function mettreAJourClavier() {
    synchroniserModeSansAide130();
    const clavier = document.getElementById("clavier");
    const btn = document.getElementById("btnCandidatClavier");

    if (!clavier || !btn) return;
    mettreAJourChiffresCompletes130();

    if (modeCandidat) {
        clavier.classList.remove("mode-chiffre");
        clavier.classList.add("mode-candidat");

        btn.classList.remove("inactif");
        btn.classList.add("actif");
    } else {
        clavier.classList.remove("mode-candidat");
        clavier.classList.add("mode-chiffre");

        btn.classList.remove("actif");
        btn.classList.add("inactif");
    }
}

// =====================================================
// ACTIONS UTILISATEUR
// =====================================================
function touche(n) {
    if(sansAideJeu130()) modeCandidat=false;
    if (partieGagnee || chiffreBloque130(n)) return;
    if (mode === "preparation") {
        const cellules = getCellsSelectionnees();

        cellules.forEach(({ l, c }) => {
            grille[l][c] = n;
            grilleCand[l][c] = [];
        });

        verifierGrille();
        dessinerTout();
        return;
    }

    if (mode === "jeu") {
        if (modeCandidat) {
            const cellules = getCellsSelectionnees();
            const chiffreComplet = parametres130.griserCompletes && chiffreComplet130(n);
            let candidatColorieNonDefaut = false;

            cellules.forEach(({ l, c }) => {
                if (grilleFixe[l][c]) return;
                if (grille[l][c] !== 0) return;

                let liste = grilleCand[l][c];

                if (liste.some(x => x.n === n)) {
                    grilleCand[l][c] = liste.filter(x => x.n !== n);

                    if (statsJeu) {
                        statsJeu.candidats_supprimes_manuel += 1;
                    }
                } else if (!chiffreComplet) {
                    liste.push({ n: n, c: couleurCandidat });
                    liste.sort((a, b) => a.n - b.n);

                    if (statsJeu) {
                        statsJeu.candidats_ajoutes_manuel += 1;
                    }

                    if (couleurCandidat !== COULEUR_CANDIDAT_DEFAUT) {
                        candidatColorieNonDefaut = true;
                    }
                }
            });

            if (candidatColorieNonDefaut) {
                enregistrerGuessSiBesoin();
            }
        } else {
            if (!caseSel) return;
            if (grilleFixe[caseSel.l][caseSel.c]) return;

            grille[caseSel.l][caseSel.c] = n;
            grilleCand[caseSel.l][caseSel.c] = [];

            if (statsJeu) statsJeu.chiffres_places += 1;

            if (parametres130.effacementAuto) supprimerCandidatAutour(caseSel.l, caseSel.c, n);
            viderSelectionApresAction130();
        }

        verifierGrille();
        dessinerTout();
        afficherStatsJeu();
        verifierVictoire();
    }
}

function toucheBouton(n) {
    if (partieGagnee || chiffreBloque130(n) || !getCellsSelectionnees().length) return;
    if (mode === "jeu" && !modeCandidat && (!caseSel || grilleFixe[caseSel.l][caseSel.c])) return;
    sauverEtat();
    touche(n);
}

// Un clic simple doit attendre la fin de la fenêtre de double clic ; aucun
// chiffre ni candidat n'est modifié si le second clic arrive à temps.
function annulerChiffreEnAttente130() {
    if (!attenteChiffre130) return;
    clearTimeout(attenteChiffre130.timer);
    attenteChiffre130 = null;
}
function validerChiffreEnAttente130() {
    const attente = attenteChiffre130;
    if (!attente) return;
    annulerChiffreEnAttente130();
    // Ne jamais appliquer une saisie différée à une autre partie/sélection.
    if (document.getElementById("partie130")?.hidden || attente.grille !== grille ||
        attente.mode !== mode || attente.candidat !== modeCandidat ||
        attente.selection !== JSON.stringify(getCellsSelectionnees()) ||
        attente.active !== JSON.stringify(caseSel)) return;
    toucheBouton(attente.n);
}
function toucheClavierVirtuel130(n) {
    if (partieGagnee) return;
    if (mode !== "jeu" || sansAideJeu130() || !parametres130.surlignerIdentiques) {
        validerChiffreEnAttente130();
        toucheBouton(n);
        return;
    }
    if (attenteChiffre130?.n === n &&
        Date.now() - attenteChiffre130.debut <= DELAI_DOUBLE_CLIC130) {
        annulerChiffreEnAttente130();
        selectionnerToutesLesMemesValeurs(n);
        return;
    }
    validerChiffreEnAttente130();
    if (partieGagnee || chiffreBloque130(n)) return;
    const attente = {n, debut:Date.now(), grille, mode, candidat:modeCandidat,
        selection:JSON.stringify(getCellsSelectionnees()), active:JSON.stringify(caseSel), timer:null};
    attenteChiffre130=attente;
    attente.timer=setTimeout(()=>{
        if(attenteChiffre130===attente) validerChiffreEnAttente130();
    }, DELAI_DOUBLE_CLIC130);
}
// Un geste différent confirme immédiatement le clic simple précédent, avant
// de changer de cellule, d'outil ou de partie. Le double clic sur la même
// touche reste possible sur souris et écran tactile.
function confirmerAvantAutreAction130(e) {
    if (!attenteChiffre130) return;
    const id = e.target?.closest?.("button")?.id;
    if (id !== "chiffreClavier"+attenteChiffre130.n) validerChiffreEnAttente130();
}
document.addEventListener("pointerdown",confirmerAvantAutreAction130,true);
document.addEventListener("click",confirmerAvantAutreAction130,true);
document.addEventListener("visibilitychange",()=>{if(document.hidden)validerChiffreEnAttente130();});
window.addEventListener("pagehide",validerChiffreEnAttente130);

function toggleModeCandidat() {
    if (sansAideJeu130()) return;
    modeCandidat = !modeCandidat;

    mettreAJourClavier();
    dessinerTout();
}

function getCellsSelectionnees() {
    if(sansAideJeu130()) return caseSel?[caseSel]:[];
    if (selectedCells.size > 0) {
        let cellules = [];
        selectedCells.forEach(key => {
            let [l, c] = key.split("_").map(Number);
            cellules.push({ l, c });
        });
        return cellules;
    }

    return caseSel ? [caseSel] : [];
}

function creerCandidatsSelection() {
    if (sansAideJeu130()) return;
    if (mode !== "jeu") return;
    if (partieGagnee) return;

    sauverEtat();

    if (statsJeu && statsJeu.premier_usage_cands_selection === null) {
        statsJeu.premier_usage_cands_selection = tempsEcoule;
    }

    const cellules = getCellsSelectionnees();
    let totalAjoutes = 0;

    cellules.forEach(({ l, c }) => {
        if (grilleFixe[l][c]) return;
        if (grille[l][c] !== 0) return;

        totalAjoutes += creerCandidatsCellule(l, c);
    });

    if (statsJeu) {
        statsJeu.candidats_ajoutes_cands_selection += totalAjoutes;
    }

    dessinerTout();
    afficherStatsJeu();
}

function changerCouleurCandidats() {
    let nouvelleCouleur = prompt("Couleur des candidats :", couleurCandidat);

    if (nouvelleCouleur) {
        couleurCandidat = nouvelleCouleur;
        dessinerTout();
    }
}

function changerCouleurSelection() {
    let nouvelleCouleur = prompt("Couleur des cellules sélectionnées :", couleurSelection);

    if (nouvelleCouleur) {
        couleurSelection = nouvelleCouleur;
        dessinerTout();
    }
}

function ajouterCouleurCellule(l, c, couleur) {

    if (!Array.isArray(grilleCouleur[l][c])) {
        grilleCouleur[l][c] = [];
    }

    const liste = grilleCouleur[l][c];

    if (liste.length > 0 && liste[liste.length - 1] === couleur) return;

    liste.push(couleur);

    if (liste.length > 3) {
        grilleCouleur[l][c] = liste.slice(-3);
    }
}

function effacerCouleurSelection(type = "toutes") {
    if (sansAideJeu130()) return;
    const cellules = getCellsSelectionnees();
    let aReinitialiseDesCouleursCandidat = false;

    cellules.forEach(({ l, c }) => {
        // Les indices de départ peuvent être coloriés et décoloriés, mais pas modifiés.
        if (type !== "candidats") grilleCouleur[l][c] = [];

        // remet les candidats de la cellule à la couleur par défaut
        if (!grilleFixe[l][c] && type !== "cellules") grilleCand[l][c].forEach(cand => {
            if (cand.c !== COULEUR_CANDIDAT_DEFAUT) {
                cand.c = COULEUR_CANDIDAT_DEFAUT;
                aReinitialiseDesCouleursCandidat = true;
            }
        });
    });

    if (aReinitialiseDesCouleursCandidat) {
        guessActif = false;
    }

    viderSelectionApresAction130();
    dessinerTout();
    afficherStatsJeu();
}

function couleurTransparente(hex, alpha = 0.35) {

    if (!hex || hex[0] !== "#") return hex;

    const r = parseInt(hex.substring(1, 3), 16);
    const g = parseInt(hex.substring(3, 5), 16);
    const b = parseInt(hex.substring(5, 7), 16);

    return `rgba(${r},${g},${b},${alpha})`;
}

function clePositionAnalyse130() {
    return mode === "jeu" ? grilleInitialeAnalyse130().flat().join("")+"|"+grille.flat().join("") : null;
}
function grilleInitialeAnalyse130() {
    return grille.map((r,l)=>r.map((v,c)=>grilleFixe[l][c]?v:0));
}
function noteInitialeAnalyse130() {
    return Number.isFinite(grilleBibliotheque?.note) ? grilleBibliotheque : noterSudokuJS(statsSolveur);
}
function analyserPositionActuelle130() {
    const cle = clePositionAnalyse130();
    if (!cle) { statsPosition130=null; return; }
    if (statsPosition130?.cle === cle) return;
    if (grille.some((r,l)=>r.some((n,c)=>n&&!estValidePlacementDansGrille(grille,l,c,n)))) {
        statsPosition130={cle,stats:null,note:null,erreur:"La position actuelle contient des contradictions."};
        return;
    }
    // Ne jamais utiliser les candidats annotés par le joueur ni la solution.
    // Les candidats possibles sont recalculés à partir des chiffres en place.
    try {
        if (statsSolveur && grille.flat().join("") === grilleInitialeAnalyse130().flat().join("")) {
            statsPosition130={cle,stats:statsSolveur,note:noteInitialeAnalyse130(),erreur:null};
        } else {
            const resultat=resoudreSudokuJS(grille.map(r=>r.slice()));
            statsPosition130=resultat.success
                ? {cle,stats:resultat.stats,note:noterSudokuJS(resultat.stats),erreur:null}
                : {cle,stats:null,note:null,erreur:"Aucune solution trouvée pour la position actuelle."};
        }
    } catch (e) {
        console.warn("Analyse de la position indisponible",e);
        statsPosition130={cle,stats:null,note:null,erreur:"Analyse de la position actuelle indisponible."};
    }
}
function actualiserStatutAnalyse130() {
    const zone=document.getElementById("zoneStats"), statut=document.getElementById("statutAnalyse130");
    if (!zone || zone.hidden || !statut) return;
    const modifiee=mode==="jeu" && statsPosition130 && statsPosition130.cle!==clePositionAnalyse130();
    statut.hidden=!modifiee;
    statut.textContent=modifiee?"Position modifiée : le bilan restant correspond à la dernière position analysée.":"";
}
function afficherStatsSolveur() {
    const zone = document.getElementById("statsSolveur");
    if (!zone) return;
    zone.replaceChildren();
    if (!statsSolveur && !statsPosition130) return;
    const creer=(tag,texte,parent=zone)=>{
        const e=document.createElement(tag);
        if(texte!==undefined)e.textContent=texte;
        parent.append(e);
        return e;
    };
    const position=mode==="jeu"?statsPosition130:null;
    const actuel=position?.stats;
    const format=n=>Number.isFinite(n)?String(n):"—";
    const duo=(x,y)=>format(x)+" / "+format(y);
    creer("h3","Analyse de la grille");
    creer("p","Difficulté initiale : "+texteNoteSudokuJS(noteInitialeAnalyse130()));
    if (mode==="jeu") {
        creer("p","Difficulté restante : "+(position?.note?texteNoteSudokuJS(position.note):"Non évaluée"));
        if(position?.erreur) creer("p",position.erreur);
    }
    const initial=statsSolveur?.analyse_logique, courant=actuel?.analyse_logique;
    creer("h4",mode==="jeu"?"Bilan initial / restant":"Bilan initial");
    const ligne=(libelle,x,y)=>creer("p",libelle+" : "+(mode==="jeu"?duo(x,y):format(x)));
    ligne("Cases à résoudre",initial?initial.resolues+initial.restantes:null,courant?courant.resolues+courant.restantes:null);
    ligne("Résolues en phase logique",initial?.resolues,courant?.resolues);
    ligne("Restantes après phase logique",initial?.restantes,courant?.restantes);
    ligne("Hypothèses (guesses)",statsSolveur?.guess,actuel?.guess);
    const table=creer("table");
    const tr=creer("tr",undefined,creer("thead",undefined,table));
    creer("th","Technique",tr).scope="col";
    const entete=libelle=>{
        const th=creer("th",undefined,tr);
        th.scope="col";
        creer("strong",libelle,th);
        creer("span","Logique / Avec guess",th).className="phasesAnalyse130";
    };
    entete("Initiale");
    if (mode==="jeu") entete("Restante");
    // Les compteurs de la phase logique sont ceux d'avant la première hypothèse.
    // Les compteurs suivants incluent toutes les branches parcourues.
    const phases=(stats,k)=>{
        const logique=stats?.analyse_logique?.techniques?.[k];
        const total=stats?.[k];
        const apres=stats?.analyse_logique?.backtracking?.[k];
        return [logique,Number.isFinite(apres)?apres:
            Number.isFinite(logique)&&Number.isFinite(total)?total-logique:undefined];
    };
    const corps=creer("tbody",undefined,table);
    let lignes=0;
    for (const [k,label] of TECHNIQUES_ANALYSE_JS) {
        const x=phases(statsSolveur,k),y=phases(actuel,k);
        if (![...x,...y].some(n=>n>0)) continue;
        const r=creer("tr",undefined,corps);
        creer("td",label,r);
        creer("td",duo(...x),r);
        if (mode==="jeu") creer("td",duo(...y),r);
        lignes++;
    }
    if(!lignes) {
        const r=creer("tr",undefined,corps);
        creer("td",statsSolveur||actuel?"Aucune technique utilisée":"Analyse indisponible",r).colSpan=mode==="jeu"?3:2;
    }
    const precision=creer("p","La phase avec guess comprend aussi les branches infructueuses.");
    precision.className="noteAnalyse130";
    actualiserStatutAnalyse130();
}

function resoudreGrille() {
    const resultat = resoudreSudokuJS(grille);

    if (!resultat.success) {
        alert("Pas de solution trouvée");
        return;
    }

    sauverEtat();

    grille = resultat.solution.map(ligne => ligne.slice());
    // L’analyse initiale ne doit pas être remplacée par une résolution en cours de jeu.
    if (mode !== "jeu") statsSolveur = resultat.stats;

   for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            grilleCand[l][c] = [];
        }
    }

    verifierGrille();
    dessinerTout();

    afficherStatsSolveur();
}

function analyserStatsGrille() {
    const depart = mode === "jeu" ? grille.map((r,l)=>r.map((v,c)=>grilleFixe[l][c]?v:0)) : grille;
    const resultat = resoudreSudokuJS(depart);

    statsSolveur = resultat.success ? resultat.stats : null;
    afficherStatsSolveur();

    if (!resultat.success) {
        alert("Pas de solution trouvée");
    }
}

// =====================================================
// Generateur
// =====================================================

function genererNouvellePartie(cellsToRemove = 45) {
    grilleBibliotheque = null;
    const resultat = generateSudoku(cellsToRemove);

    if (!resultat) {
        alert("Impossible de générer une grille");
        return;
    }

    const { puzzle, solution } = resultat;

    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            grille[l][c] = puzzle[l][c];
            grilleCand[l][c] = [];
            grilleFixe[l][c] = (puzzle[l][c] !== 0);
            grilleErreur[l][c] = false;
            grilleCouleur[l][c] = [];
        }
    }

    mode = "jeu";
    modeCandidat = false;
    caseSel = null;
    selectedCells.clear();
    reinitialiserSelection130();
    pileUndo = [];

    drag = false;
    pointerStartCell = null;
    dragSelection = false;
    longPress = false;
    partieGagnee = false;
    clearTimeout(pressTimer);
    document.getElementById("btnValider").style.display = "none";
    document.getElementById("infoMode").style.display = "inline";
    candidatsMasques = false; afficherBoutonCandidats();

    reinitialiserTimer();
    demarrerTimer();
    reinitialiserStatsJeu();
    definirNiveauPartie(
        "classique",
        resultat.niveau
            ? resultat.niveau.charAt(0).toUpperCase() + resultat.niveau.slice(1)
            : null
    );

    statsSolveur = null;
    statsPosition130 = null;
    afficherStatsSolveur();

    window.solutionCourante = solution;

    verifierGrille();
    mettreAJourClavier();
    afficherStatsJeu();
    dessinerTout();

    nomSauvegarde = "sudoku";
    afficherNomPartie();
    focusGrille();
}

function genererNouvellePartieNiveau(niveau, entree) {
    const matrice = texte => Array.from({length:9}, (_,i) => Array.from(texte.slice(i*9,i*9+9), Number));
    const resultat = entree ? {puzzle:matrice(entree.grid), solution:matrice(entree.solution)} : null;

    if (!resultat) {
        alert("Grille de bibliothèque indisponible");
        return;
    }

    nouvelleIdentite130();
    grilleBibliotheque = entree ? {id:entree.id, classe:entree.classe, note:entree.note} : null;
    const { puzzle, solution } = resultat;

    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            grille[l][c] = puzzle[l][c];
            grilleCand[l][c] = [];
            grilleFixe[l][c] = (puzzle[l][c] !== 0);
            grilleErreur[l][c] = false;
            grilleCouleur[l][c] = [];
        }
    }

    mode = "jeu";
    modeCandidat = false;
    caseSel = null;
    selectedCells.clear();
    reinitialiserSelection130();
    pileUndo = [];

    drag = false;
    pointerStartCell = null;
    dragSelection = false;
    longPress = false;
    partieGagnee = false;
    clearTimeout(pressTimer);
    document.getElementById("btnValider").style.display = "none";
    document.getElementById("infoMode").style.display = "inline";
    candidatsMasques = false; afficherBoutonCandidats();

    reinitialiserTimer();
    demarrerTimer();
    reinitialiserStatsJeu();
    definirNiveauPartie(
        "classique",
        niveau ? niveau.charAt(0).toUpperCase() + niveau.slice(1) : null
    );

    statsSolveur = entree ? entree.stats : null;
    statsPosition130 = null;
    afficherStatsSolveur();

    window.solutionCourante = solution;

    verifierGrille();
    mettreAJourClavier();
    afficherStatsJeu();
    dessinerTout();

    nomSauvegarde = entree ? entree.id + "-" + entree.classe : "sudoku";
    afficherNomPartie();
    focusGrille();
}

function confirmerNouvelleGrille() { return true; }

// Les codes canoniques sont précalculés dans les fichiers de bibliothèque.
// Compatibilité avec les anciennes bibliothèques : décoder uniquement les codes
// historiques rencontrés, jamais réencoder les centaines de grilles du catalogue.
function decoderHistoriqueBibliotheque133(code) {
    if(!grillesDecodeesBibliotheque133.has(code)){
        let grille=null;
        try{grille=SudokuCodec.decode(code);}catch{}
        grillesDecodeesBibliotheque133.set(code,grille);
    }
    return grillesDecodeesBibliotheque133.get(code);
}
function etatBibliotheque130(niveau, choix, stockage = localStorage) {
    const cle = 'sudoku_cycle_terminees_v130_' + niveau;
    const debut = Number(stockage.getItem(cle) || 0);
    const ids = new Set(choix.map(r=>r.id));
    const grilles = new Map(choix.map(r=>[r.grid,r.id]));
    const codes = new Map(choix.filter(r=>typeof r.code==='string' && r.code).map(r=>[r.code,r.id]));
    const ancienCatalogue = choix.some(r=>!r.code);
    const identifier = (code, nom, id) => codes.get(code)
        || (ancienCatalogue && code ? grilles.get(decoderHistoriqueBibliotheque133(code)) : null)
        || (ids.has(id)?id:null)
        || (!code ? (String(nom||'').match(/^[FMDE]-\d{4}(?=-|$)/)||[])[0] : null);
    const identifierEnCours = d => {
        if(d.mode==='jeu'){
            const depart=reconstruireGrilleDepartDepuisGrilleFixe(d.grille,d.grilleFixe);
            if(depart){
                const texte=depart.flat().join('');
                const trouve=grilles.get(texte);
                if(trouve)return trouve;
                // Parties personnelles ou d'un autre niveau : ne calculer leur
                // code qu'une fois, même si les quatre niveaux sont interrogés.
                if(!codesDepartBibliotheque133.has(texte))codesDepartBibliotheque133.set(texte,code130(d));
                return identifier(codesDepartBibliotheque133.get(texte),d.nom,d.grilleBibliotheque?.id);
            }
        }
        return identifier(null,d.nom,d.grilleBibliotheque?.id);
    };
    const cours = new Set(Object.values(lire130()).map(({data:d})=>identifierEnCours(d)).filter(id=>ids.has(id)));
    const finis = new Set(historiqueParties.filter(p=>!debut || Date.parse(p.date)>=debut).map(p=>identifier(p.codeGrille,p.nom)).filter(id=>ids.has(id)));
    const disponibles = choix.filter(r=>!cours.has(r.id)&&!finis.has(r.id));
    return {cle,cours,finis,disponibles,reset:!disponibles.length && choix.some(r=>!cours.has(r.id))};
}
function choisirGrilleCycle(niveau, choix, stockage = localStorage, hasard = Math.random) {
    const e=etatBibliotheque130(niveau,choix,stockage);
    let disponibles=e.disponibles;
    if(e.reset){stockage.setItem(e.cle,String(Date.now()));disponibles=choix.filter(r=>!e.cours.has(r.id));}
    return disponibles.length ? disponibles[Math.floor(hasard()*disponibles.length)] : null;
}
async function chargerBibliotheque130(niveau){
    if (!chargementBibliotheque.has(niveau)) {
        chargementBibliotheque.set(niveau, fetch(`Sudoku-${niveau}.json?v=133`).then(r => {if (!r.ok) throw Error('HTTP '+r.status); return r.json();}).then(d => {if (!Array.isArray(d.records)) throw Error('Bibliothèque invalide'); return d.records;}).catch(e => {chargementBibliotheque.delete(niveau); throw e;}));
    }
    return (await chargementBibliotheque.get(niveau)).filter(r=>r.classe.toLowerCase()===niveau);
}
async function genererDepuisBouton(niveau, estActuelle=null) {
    if (!['facile','moyen','difficile','expert'].includes(niveau) || selectionBibliothequeEnCours?.estActuelle()) return false;
    const requete={estActuelle:estActuelle||(()=>true)};
    selectionBibliothequeEnCours = requete;
    // La rubrique moderne gère ses propres états. Conserver les anciens
    // boutons de développement, sans agir sur une nouvelle rubrique.
    const boutons = estActuelle?[]:[...document.querySelectorAll('.btn-generation')];
    boutons.forEach(b => b.disabled = true);
    try {
        const choix=await chargerBibliotheque130(niveau);
        if(!requete.estActuelle())return false;
        if(!choix.length)throw Error('Niveau absent');
        const entree=choisirGrilleCycle(niveau,choix);
        if(!entree){alert('Toutes les grilles de ce niveau sont en cours.');return false;}
        genererNouvellePartieNiveau(niveau,entree);
        focusGrille();
        return true;
    } catch(e) { if(requete.estActuelle()){console.error(e);alert('Bibliothèque indisponible. Réessayez.');}return false; }
    finally {
        if(selectionBibliothequeEnCours===requete)selectionBibliothequeEnCours=null;
        boutons.forEach(b => b.disabled = false);
    }
}
// =====================================================
// UNDO
// =====================================================
function sauverEtat() {
    // Une action de jeu termine la recherche ; la sélection elle-même reste utilisable.
    chiffresReperage130.clear();
    let etat = {
        grille: JSON.parse(JSON.stringify(grille)),
        grilleCand: JSON.parse(JSON.stringify(grilleCand)),
        grilleCouleur: JSON.parse(JSON.stringify(grilleCouleur)),
        caseSel: caseSel ? { ...caseSel } : null,
        selectedCells: Array.from(selectedCells),
        modeCandidat: modeCandidat
    };

    pileUndo.push(etat);
}

function undo() {
    if (pileUndo.length === 0) return;
    chiffresReperage130.clear();
    if (statsJeu) statsJeu.undo += 1;
    let etat = pileUndo.pop();

    grille = etat.grille;
    grilleCand = etat.grilleCand;
    grilleCouleur = etat.grilleCouleur ?? grilleCouleur;
    caseSel = Number.isInteger(etat.caseSel?.l) && Number.isInteger(etat.caseSel?.c) ? etat.caseSel : null;
    selectedCells = new Set(etat.selectedCells ?? []);
    modeCandidat = etat.modeCandidat ?? modeCandidat;

    afficherBoutonCandidats();

    verifierGrille();
    dessinerTout();
    mettreAJourClavier();
    afficherStatsJeu();
}

function colorerSelectionBouton() {
    if (sansAideJeu130()) return;
    if (!getCellsSelectionnees().length) return;
    sauverEtat();
    colorerSelection();
}

function effacerCouleurSelectionBouton(type) {
    if (sansAideJeu130()) return;
    if (!getCellsSelectionnees().length) return;
    sauverEtat();
    effacerCouleurSelection(type);
}

// =====================================================
// OUTILS SELECTION
// =====================================================
function celluleDepuisPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();

    const x = (clientX - rect.left) * tailleGrille / rect.width;
    const y = (clientY - rect.top) * tailleGrille / rect.height;

    let c = Math.floor(x / tailleCell);
    let l = Math.floor(y / tailleCell);

    c = Math.max(0, Math.min(8, c));
    l = Math.max(0, Math.min(8, l));

    return { l, c };
}

function keyCell(l, c) {
    return l + "_" + c;
}

function memeCellule(a, b) {
    return a && b && a.l === b.l && a.c === b.c;
}

function selectionCourante130() {
    return new Set(getCellsSelectionnees().map(({l,c})=>keyCell(l,c)));
}
function annulerGesteSelection130() {
    annulerChiffreEnAttente130();
    chiffresReperage130.clear();
    drag=false; dragSelection=false; pointerStartCell=null; pointDepartToucher130=null;
}
function viderSelectionApresAction130() {
    // Montrer le résultat de l’action sans le contour ni le surlignage de zone.
    // Conserver le mode de sélection multiple pour les actions suivantes.
    annulerGesteSelection130();
    selectedCells.clear();
    caseSel=null;
}
function reinitialiserSelection130() {
    selectionMultiple130=false;
    canvas.classList.toggle("selectionMultiple130",false);
    const bouton=document.getElementById("multiSelection130");
    if(bouton) bouton.setAttribute("aria-pressed","false");
    annulerGesteSelection130();
}
function toggleSelectionMultiple130() {
    if (sansAideJeu130()) return;
    annulerGesteSelection130();
    selectionMultiple130=!selectionMultiple130;
    canvas.classList.toggle("selectionMultiple130",selectionMultiple130);
    document.getElementById("multiSelection130").setAttribute("aria-pressed",String(selectionMultiple130));
    // La sélection existante est conservée jusqu'au prochain clic simple.
    dessinerTout();
}
function remplirRectangleSelection(cellA, cellB, base = []) {
    selectedCells = new Set(base);
    for(let l=Math.min(cellA.l,cellB.l);l<=Math.max(cellA.l,cellB.l);l++)
        for(let c=Math.min(cellA.c,cellB.c);c<=Math.max(cellA.c,cellB.c);c++)
            selectedCells.add(keyCell(l,c));
}
function basculerCellule130(cell) {
    selectedCells = new Set(selectionAvantGeste130);
    const k=keyCell(cell.l,cell.c);
    if(selectedCells.has(k)) {
        selectedCells.delete(k);
        const dernier=[...selectedCells].pop();
        if(dernier) { const [l,c]=dernier.split("_").map(Number); caseSel={l,c}; }
        else caseSel=null;
    } else { selectedCells.add(k); caseSel=cell; }
    dessinerTout();
}
function synchroniserPalettes130() {
    for(const [id,val] of [["paletteCellule130",couleurCellule],["paletteCandidat130",couleurCandidat],["paletteSelection130",couleurContour130()]]) {
        const e=document.getElementById(id);
        if(e) e.value=/^#[0-9a-f]{6}$/i.test(val)?val:val==="grey"?"#808080":id==="paletteSelection130"?"#d43c35":"#ffcccc";
    }
}
function actualiserAnalyse130() {
    if (analyseBloquee130()) { afficherStatsJeu(); return; }
    // Réutiliser l'analyse initiale si elle contient les statistiques détaillées
    // et recalculer la position uniquement lorsque les chiffres ont changé.
    if (mode !== "jeu" || !statsSolveur?.analyse_logique?.techniques) analyserStatsGrille();
    analyserPositionActuelle130();
    afficherStatsJeu();
    afficherStatsSolveur();
    actualiserStatutAnalyse130();
}
function afficherZoneStats130(force=false) {
    const zone=document.getElementById("zoneStats");
    if(!zone)return;
    zone.hidden=force?false:!zone.hidden;
    if (!zone.hidden) {
        synchroniserModeSansAide130();
        actualiserAnalyse130();
    }
    if(telephoneSelection130()){
        const menu=document.getElementById("autresJeu130");if(menu)menu.open=false;
        rafraichirDispositionJeu130();
        if(!zone.hidden){zoneDefilement130.scrollTop=Math.min(zone.offsetTop||0,maximumDefilement130());dessinerRail130();}
    }else if(!zone.hidden)zone.scrollIntoView?.({block:"nearest"});
}

// Chiffres posés (indices compris) et candidats visibles sont traités
// de la même façon. Un repérage multiple conserve leur union et les
// intersections portent chacune des couleurs concernées.
function correspondReperage130(l,c,n) {
    return grille[l][c] !== 0 ? grille[l][c] === n :
        !candidatsMasques && grilleCand[l][c].some(cand=>cand.n===n);
}
function appliquerReperage130(criteres) {
    selectedCells.clear();
    caseSel = null;
    const chiffres = [...criteres];
    if (!chiffres.length) return;
    for(let l=0;l<9;l++) for(let c=0;c<9;c++) {
        if(chiffres.some(n=>correspondReperage130(l,c,n))) selectedCells.add(keyCell(l,c));
    }
}

function selectionnerToutesLesMemesValeurs(n) {
    if (sansAideJeu130() || !parametres130.surlignerIdentiques || mode !== "jeu" || !Number.isInteger(n) || n<1 || n>9) return;
    if (selectionMultiple130) {
        if (chiffresReperage130.has(n)) chiffresReperage130.delete(n);
        else {
            const couleursUtilisees = new Set(chiffresReperage130.values());
            chiffresReperage130.set(n, PALETTE_REPERAGE130.find(c=>!couleursUtilisees.has(c)));
        }
        appliquerReperage130(chiffresReperage130.keys());
    } else {
        chiffresReperage130.clear();
        appliquerReperage130([n]);
    }
    dessinerTout();
}

// =====================================================
// EVENEMENTS POINTEUR (Mac + iPad)
// =====================================================
canvas.addEventListener("pointerdown", (e) => {
    if (e.isPrimary === false || (e.button !== undefined && e.button !== 0)) return;
    // Sur iPhone et iPad, le glissement dans la grille sert à sélectionner.
    const toucherSimple = e.pointerType === "touch" && !telephoneSelection130() && !estIPad130() && !selectionMultiple130;
    pointDepartToucher130 = toucherSimple ? {x:e.clientX,y:e.clientY} : null;
    // Ne pas empêcher le navigateur de défiler en mode tactile simple.
    if (!toucherSimple) {
        e.preventDefault();
        focusGrille();
    }
    validerChiffreEnAttente130();
    if (chiffresReperage130.size) {
        chiffresReperage130.clear();
        mettreAJourChiffresCompletes130();
    }
    drag = true;
    dragSelection = false;
    pointerStartCell = celluleDepuisPoint(e.clientX,e.clientY);
    ajoutSelection130 = !sansAideJeu130() && (selectionMultiple130 || e.shiftKey);
    selectionAvantGeste130 = selectionCourante130();
    if (!toucherSimple) canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove", (e) => {
    if (!drag || !pointerStartCell || e.isPrimary === false) return;
    if (pointDepartToucher130) {
        if (Math.hypot(e.clientX-pointDepartToucher130.x,e.clientY-pointDepartToucher130.y)>seuilToucher130)
            annulerGesteSelection130();
        return;
    }
    e.preventDefault();
    if (sansAideJeu130()) return;
    const cell=celluleDepuisPoint(e.clientX,e.clientY);
    if (dragSelection || !memeCellule(cell,pointerStartCell)) {
        dragSelection=true;
        remplirRectangleSelection(pointerStartCell,cell,ajoutSelection130?selectionAvantGeste130:[]);
        caseSel=cell;
        dessinerTout();
    }
});

canvas.addEventListener("pointerup", (e) => {
    if (!pointerStartCell || e.isPrimary === false) return;
    if (pointDepartToucher130 && Math.hypot(e.clientX-pointDepartToucher130.x,e.clientY-pointDepartToucher130.y)>seuilToucher130) {
        annulerGesteSelection130();
        return;
    }
    e.preventDefault();
    // Un toucher bref sélectionne sa cellule de départ, même si le doigt
    // a légèrement bougé. Aucun aperçu de sélection pendant le défilement.
    const cell=pointDepartToucher130 ? pointerStartCell : celluleDepuisPoint(e.clientX,e.clientY);
    if(!pointDepartToucher130 && !sansAideJeu130() && !memeCellule(cell,pointerStartCell))dragSelection=true;
    if (pointDepartToucher130) focusGrille();
    if (dragSelection) {
        remplirRectangleSelection(pointerStartCell,cell,ajoutSelection130?selectionAvantGeste130:[]);
        caseSel=cell; dessinerTout();
    } else if (ajoutSelection130) {
        basculerCellule130(cell);
    } else {
        const meme = memeCellule(cell,caseSel) && selectedCells.size<=1;
        selectedCells.clear();
        caseSel=meme?null:cell;
        dessinerTout();
    }
    drag=false;dragSelection=false;pointerStartCell=null;pointDepartToucher130=null;
});

canvas.addEventListener("pointercancel", () => {
    annulerGesteSelection130();
});

// =====================================================
// EVENEMENTS CLAVIER
// =====================================================
function toucheClavier(e) {
    if (document.getElementById("partie130")?.hidden || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName)) return;
    const key = e.key;
    if (/^[0-9]$/.test(key) || ["n","Backspace","Delete"].includes(key)) validerChiffreEnAttente130();

    if (mode === "jeu" && key === "n") {
        toggleModeCandidat();
        return;
    }

    if (/^[1-9]$/.test(key)) {
        toucheBouton(Number(key));
        return;
    }

    if (key === "Backspace" || key === "Delete" || key === "0") {
        e.preventDefault?.();
        effacerCelluleActive130();
        return;
    }
}

document.addEventListener("keydown", toucheClavier);

// =====================================================
// STATS DE JEU
// =====================================================

function creerStatsJeuParDefaut() {
    return {
        chiffres_places: 0,

        candidats_ajoutes_manuel: 0,
        candidats_supprimes_manuel: 0,

        candidats_ajoutes_cands_selection: 0,
        candidats_ajoutes_tous_cands: 0,

        premier_usage_cands_selection: null,
        premier_usage_tous_cands: null,

        premier_guess: null,
        premier_guess_cases: null,
        nb_guess: 0,

        effacements: 0,
        undo: 0
    };
}

function reinitialiserStatsJeu() {
    statsJeu = creerStatsJeuParDefaut();
    guessActif = false;
    afficherStatsJeu();
}

function afficherStatsJeu() {
    const zone = document.getElementById("statsJeu");
    if (!zone) return;

    if (!statsJeu) {
        zone.textContent = "";
        return;
    }

    const tCandsSelection = statsJeu.premier_usage_cands_selection === null
        ? "-"
        : formaterTemps(statsJeu.premier_usage_cands_selection);

    const tTousCands = statsJeu.premier_usage_tous_cands === null
        ? "-"
        : formaterTemps(statsJeu.premier_usage_tous_cands);

    const tPremierGuess = Number.isFinite(statsJeu.premier_guess)
        ? formaterTemps(statsJeu.premier_guess)
        : "-";
    const casesPremierGuess = nbCasesPremierGuess130(statsJeu.premier_guess_cases);

    zone.textContent =
        "Stats joueur\n" +
        "Chiffres placés : " + statsJeu.chiffres_places + "\n" +
        "\n" +
        "Candidats manuels + : " + statsJeu.candidats_ajoutes_manuel + "\n" +
        "Candidats manuels - : " + statsJeu.candidats_supprimes_manuel + "\n" +
        "\n" +
        "Ajout via Cands sélection : " + statsJeu.candidats_ajoutes_cands_selection + "\n" +
        "1er usage Cands sélection : " + tCandsSelection + "\n" +
        "\n" +
        "Ajout via Tous cands : " + statsJeu.candidats_ajoutes_tous_cands + "\n" +
        "1er usage Tous cands : " + tTousCands + "\n" +
        "\n" +
        "Nb guesses : " + statsJeu.nb_guess + "\n" +
        "1er guess (jeu) : " + tPremierGuess + "\n" +
        "Cases remplies au 1er guess : " + (casesPremierGuess ?? "-") + "\n" +
        "\n" +
        "Effacements : " + statsJeu.effacements + "\n" +
        "Undo : " + statsJeu.undo +
        (parametres130.chronoJeu ? "\nTemps de jeu : " + formaterTemps(tempsEcoule) : "") +
        (parametres130.chronoTotal ? "\nTemps total : " + formaterTemps(tempsTotal) : "");
}

function enregistrerGuessSiBesoin() {
    if (!statsJeu) return;

    if (!guessActif) {
        guessActif = true;
        statsJeu.nb_guess += 1;

        if (statsJeu.nb_guess === 1 && statsJeu.premier_guess === null) {
            actualiserTemps();
            statsJeu.premier_guess = tempsEcoule;
            // Compter les cases réellement remplies, hors indices initiaux.
            // Une case effacée ou un chiffre remplacé ne gonfle pas le compteur.
            statsJeu.premier_guess_cases = grille.reduce((total,ligne,l)=>
                total + ligne.filter((n,c)=>n!==0&&!grilleFixe[l][c]).length,0);
        }

        afficherStatsJeu();
    }
}

// =====================================================
// DEBUG / INIT
// =====================================================
function afficherMode() {
    console.log("Mode actuel :", mode);
}

/*window.addEventListener("beforeunload", () => {
   if (autoSaveAvantQuit) {
        sauvegardeLocaleSilencieuse();
   }
});*/

statsJeu = creerStatsJeuParDefaut();
statsSolveur = null;

chargerHistoriqueParties();

dessinerTout();
afficherStatsSolveur();
afficherNomPartie();
afficherTimer();
mettreAJourClavier();
afficherStatsJeu();
afficherVersionApp();

const inputImportHistorique = document.getElementById("importHistorique");
if (inputImportHistorique) {
    inputImportHistorique.addEventListener("change", importerHistoriqueDepuisFichiers);
}

// Codec V1.0 : les indices fixes seuls constituent l'identifiant permanent.
function afficherCodeGrille() {
    if (mode !== "jeu") { alert("Validez d’abord la grille initiale."); return; }
    try {
        const initiale = grille.flatMap((r,l) => r.map((n,c) => grilleFixe[l][c] ? n : 0));
        const code = SudokuCodec.encode(initiale);
        window.prompt("Code permanent de la grille — copiez ce code :", code);
    } catch (e) { alert("Code indisponible : " + e.message); }
    focusGrille();
}
async function chargerCodeGrille() {
    const saisie = window.prompt("Collez le code de la grille Sudoku :");
    if (saisie === null) return;
    return chargerCodeGrilleDepuisTexte(saisie);
}
async function chargerCodeGrilleDepuisTexte(saisie, nomPartage = null) {
    let g;
    try {
        const code = saisie.trim();
        const texte = SudokuCodec.decode(code);
        g = Array.from({length:9}, (_,l) => Array.from(texte.slice(l*9,l*9+9), Number));
        if (compterSolutions(g.map(r => r.slice()), 2) !== 1) throw Error("La grille doit avoir une solution unique.");
    } catch (e) { alert("Code refusé : " + e.message); return; }
    if(doublonCode130(SudokuCodec.encode(g.flat().join(''))))return;
    const entree = await retrouverGrilleBibliotheque(g.flat().join(''));
    if (!confirmerNouvelleGrille()) return;
    if (entree) { genererNouvellePartieNiveau(entree.classe.toLowerCase(), entree); nomSauvegarde=nomTentative130(nomSauvegarde,SudokuCodec.encode(g.flat().join(''))); afficherNomPartie(); planifierSauvegarde130(); return; }
    nouvelleGrille();
    window.solutionCourante = null;
    grille = g;
    if (validerGrilleDepart()) {
        definirNiveauPartie("classique", grilleBibliotheque?.classe ?? null);
        const nom = nettoyerNomPartage(nomPartage);
        nomSauvegarde = nomTentative130(nom || nomSauvegarde,SudokuCodec.encode(g.flat().join(''))); afficherNomPartie(); planifierSauvegarde130();
    }
}

async function retrouverGrilleBibliotheque(texte) {
    for (const niveau of ['facile','moyen','difficile','expert']) {
        try {
            if (!chargementBibliotheque.has(niveau)) chargementBibliotheque.set(niveau, fetch(`Sudoku-${niveau}.json?v=133`).then(r => {if (!r.ok) throw Error('HTTP '+r.status); return r.json();}).then(d => {if (!Array.isArray(d.records)) throw Error('Bibliothèque invalide'); return d.records;}).catch(e => {chargementBibliotheque.delete(niveau); throw e;}));
            const entree = (await chargementBibliotheque.get(niveau)).find(r => r.grid === texte);
            if (entree) return entree;
        } catch(e) { console.warn('Bibliothèque indisponible', niveau, e); }
    }
    return null;
}


// Partage de la grille initiale uniquement.
function nettoyerNomPartage(nom) {
    if (typeof nom !== "string") return "";
    return nom.replace(/[^\p{L}\p{N} ._()–—-]/gu, " ").trim().slice(0, 100).trim();
}
function lienGrille() {
    if (mode !== "jeu") throw Error("Validez d’abord la grille initiale.");
    const initiale = grille.flatMap((r,l) => r.map((n,c) => grilleFixe[l][c] ? n : 0));
    const url = new URL("./", location.href);
    url.searchParams.set("grille", SudokuCodec.encode(initiale));
    const nom = nettoyerNomPartage(nomSauvegarde);
    if (nom && nom !== "sudoku" && !grilleBibliotheque?.id) url.searchParams.set("nom", nom);
    return url.href;
}
async function copierLienGrille() {
    try {
        const url = lienGrille();
        try { await navigator.clipboard.writeText(url); alert("Lien copié."); }
        catch (_) { window.prompt("Copiez le lien de la grille :", url); }
    } catch(e) { alert(e.message); }
}
async function partagerGrille() {
    try {
        const url = lienGrille();
        if (typeof navigator.share !== "function") { await copierLienGrille(); return; }
        try { await navigator.share({title:"Sudoku", url}); }
        catch(e) { if(e.name !== "AbortError") await copierLienGrille(); }
    } catch(e) { alert(e.message); }
}
window.addEventListener("load", async () => {
    const url = new URL(location.href);
    if (!url.searchParams.has("grille")) return;
    try { await chargerCodeGrilleDepuisTexte(url.searchParams.get("grille"), url.searchParams.get("nom")); }
    catch(e) { alert("Chargement impossible : " + e.message); }
    finally { url.searchParams.delete("grille"); url.searchParams.delete("nom"); history.replaceState(history.state, "", url.href); }
}, {once:true});
