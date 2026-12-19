'use strict';
const nav130=document.getElementById('navigation130'), page130=document.getElementById('page130'), partie130=document.getElementById('partie130'), contenu130=document.getElementById('contenu130');
let partiePresente130=false;
const cle130='sudoku_autosaves_v130';
let actif130=null, restauration130=false, attente130=false;
function valideSauvegarde130(d){return d && ['jeu','preparation'].includes(d.mode) && Array.isArray(d.grille) && d.grille.length===9 && d.grille.every(r=>Array.isArray(r)&&r.length===9&&r.every(n=>Number.isInteger(n)&&n>=0&&n<=9));}
function lire130(){const b=localStorage.getItem(cle130);return b===null?{}:JSON.parse(b);}
function ecrire130(o){localStorage.setItem(cle130,JSON.stringify(o));}
function id130(){return crypto.randomUUID();}
function migrer130(){if(localStorage.getItem(cle130)!==null)return;const b=localStorage.getItem('sudoku_autosave');const o={};if(b){const d=JSON.parse(b);if(!valideSauvegarde130(d))throw Error('Ancienne sauvegarde invalide');if(!d.partieGagnee)o[id130()]={data:d,date:Date.now()};}ecrire130(o);}
function enregistrer130(){if(restauration130||!actif130)return;try{const o=lire130();if(partieGagnee){delete o[actif130];}else{const data=construireDonneesSauvegarde();data.pileUndo=pileUndo;o[actif130]={data,date:Date.now()};}ecrire130(o);}catch(e){console.error(e);alert('Sauvegarde locale impossible. Exportez votre partie avant de continuer.');throw e;}}
function nouvelleIdentite130(){const stats=document.getElementById("zoneStats");if(stats)stats.hidden=true;partie130.scrollTop=0;if(actif130&&!partie130.hidden)enregistrer130();actif130=id130();}
function planifierSauvegarde130(){if(attente130||restauration130||!actif130||partie130.hidden)return;attente130=true;queueMicrotask(()=>{attente130=false;if(!partie130.hidden)enregistrer130();});}
function reprendre130(id){const stats=document.getElementById("zoneStats");if(stats)stats.hidden=true;partie130.scrollTop=0;const d=lire130()[id]?.data;if(!d)return;restauration130=true;try{actif130=id;chargerAutosaveLocale(d);jouer130();}finally{restauration130=false;}enregistrer130();}
function liste130(){rubrique130('Grilles en cours');const lignes=Object.entries(lire130()).sort((a,b)=>b[1].date-a[1].date);if(!lignes.length){contenu130.textContent='Aucune grille en cours.';return;}const t=document.createElement('table');t.className='liste130';const h=t.insertRow();for(const x of ['Grille','Note','Temps','Avanc.','']){const c=document.createElement('th');c.textContent=x;h.append(c);}for(const [id,{data:d}] of lignes){const r=t.insertRow();const fixe=d.grilleFixe?.flat()||[];const g=d.grille.flat();const n=81-fixe.filter(Boolean).length;const a=g.filter((v,i)=>v&&!fixe[i]).length;const b=document.createElement('button');b.textContent=d.nom||'Sudoku';b.className='niveau-'+(d.grilleBibliotheque?.classe||'').toLowerCase();b.onclick=()=>reprendre130(id);r.insertCell().append(b);r.insertCell().textContent=d.grilleBibliotheque?.note??'—';r.insertCell().textContent=formaterTemps(d.tempsEcoule||0);r.insertCell().textContent=d.mode==='jeu'&&n?Math.round(a/n*100)+' %':'—';r.insertCell().append(bouton130(document.createDocumentFragment(),'⋯',()=>actions130(id)));}contenu130.append(t);bouton130(contenu130,'Exporter toutes les parties',exporterToutesParties130);}
sauvegardeLocaleSilencieuse=function(){arreterTimer();enregistrer130();};

function bouton130(parent,label,action){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;parent.append(b);return b;}
function jouer130(){nav130.hidden=page130.hidden=true;partie130.hidden=false;partiePresente130=true;if(!actif130)actif130=id130();rafraichirDispositionJeu130();demarrerTimer();planifierSauvegarde130();}
function accueil130(){if(!partie130.hidden){annulerGesteSelection130();const menu=document.getElementById('autresJeu130');if(menu)menu.open=false;sauvegardeLocaleSilencieuse();partiePresente130=true;}partie130.hidden=page130.hidden=true;actualiserDispositionRail130();nav130.hidden=false;menu130();}
function rubrique130(titre,actions=[],message=''){const retour=document.getElementById('retourPage130');if(retour){retour.textContent='‹ Accueil';retour.onclick=accueil130;}nav130.hidden=partie130.hidden=true;actualiserDispositionRail130();page130.hidden=false;document.getElementById('titre130').textContent=titre;contenu130.replaceChildren();if(message){const p=document.createElement('p');p.textContent=message;contenu130.append(p);}for(const [label,action] of actions)bouton130(contenu130,label,action);}
function menu130(){const m=document.getElementById('menu130');m.replaceChildren();const entries=[['Grilles en cours ('+Object.keys(lire130()).length+')',liste130],['Nouvelle grille',nouvelleBibliotheque130],['Saisir une grille',saisie130],['Scanner une grille',scannerGrille],['Charger une grille',()=>rubrique130('Charger une grille',[['Charger un code',chargerCodeGrille],['Choisir un fichier',()=>document.getElementById('fileLoader').click()]])],['Historique',ouvrirHistoriqueModal],['Statistiques',ouvrirStatistiquesHistorique130],['Paramètres',ouvrirParametres130],['Aide',ouvrirAide]];for(const [label,action] of entries){const b=bouton130(m,label,action);const a=document.createElement('span');a.textContent='›';b.append(a);}}
// Les points d'entrée existants ouvrent la page de jeu après validation.
const gen130=genererNouvellePartieNiveau;genererNouvellePartieNiveau=function(...args){gen130(...args);jouer130();};
const val130=validerGrilleDepart;validerGrilleDepart=function(...args){const result=val130(...args);if(result)jouer130();return result;};
const load130=chargerPartie; // Le chargement JSON reste accessible via la page de jeu existante.

let pression130;const version130=document.getElementById('version130');version130.addEventListener('pointerdown',()=>{pression130=setTimeout(()=>rubrique130('Développement',[['Outils de jeu existants',()=>{if(actif130)jouer130();else{const id=Object.keys(lire130())[0];if(id)reprendre130(id);else{nouvelleGrille();jouer130();}}}]],'Outils dédiés à organiser dans un prochain test.'),700);});for(const ev of ['pointerup','pointercancel','pointerleave'])version130.addEventListener(ev,()=>clearTimeout(pression130));version130.addEventListener('contextmenu',e=>e.preventDefault());
try{migrer130();}catch(e){alert('Migration impossible : '+e.message);throw e;}
window.addEventListener('pagehide',()=>{if(!partie130.hidden)sauvegardeLocaleSilencieuse();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!partie130.hidden)sauvegardeLocaleSilencieuse();});
setInterval(()=>{if(!partie130.hidden&&actif130&&mode==='jeu'&&!partieGagnee)enregistrer130();},15000);
menu130();

// Une seule annonce de la mise à jour de production par navigateur/appareil.
(function annoncerMiseAJour130(){
    const cle='sudoku_annonce_prod_130';
    const annonce=document.getElementById('bienvenue130');
    try {
        if(!annonce || localStorage.getItem(cle)==='1')return;
        if(typeof annonce.showModal==='function'){
            annonce.addEventListener('close',()=>{try{localStorage.setItem(cle,'1');}catch(e){console.warn('Annonce non mémorisée',e);}},{once:true});
            annonce.showModal();
        }else{
            alert('Mise à jour majeure — Sudoku V1.3.3. Bon jeu !');
            localStorage.setItem(cle,'1');
        }
    }catch(e){console.warn('Annonce de mise à jour indisponible',e);}
})();

function actions130(id){const e=lire130()[id];if(!e)return;rubrique130(e.data.nom||'Sudoku',[
 ['Renommer',()=>{const o=lire130();const n=prompt('Nouveau nom :',o[id].data.nom||'Sudoku');if(n&&n.trim()){o[id].data.nom=n.trim().slice(0,100);ecrire130(o);if(actif130===id)nomSauvegarde=o[id].data.nom;}liste130();}],
 ['Exporter',()=>exporter130({...lire130()[id].data,partieId:id,savedAt:lire130()[id].date})],
 ['Abandonner',()=>{if(confirm('Abandonner définitivement cette partie ?')){const o=lire130();delete o[id];ecrire130(o);if(actif130===id)actif130=null;}liste130();}],['Retour aux grilles',liste130]]);}
async function exporter130(d,nomFichier=null){const nom=nomFichier||(d.nom||'Sudoku').replace(/[\\/:*?"<>|]/g,'_')+'.json';const f=new File([JSON.stringify(d,null,2)],nom,{type:'application/json'});const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);if(apple&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return;}catch(e){if(e.name==='AbortError')return;}}const u=URL.createObjectURL(f);const a=document.createElement('a');a.href=u;a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);}
// Export/import groupé : le fichier est indépendant du navigateur et de la version TEST/PROD.
const FORMAT_LOT130='sudoku-parties-en-cours';
function exporterToutesParties130(){
    const parties=Object.entries(lire130()).map(([partieId,e])=>({...e.data,partieId,savedAt:e.date}));
    if(!parties.length)return;
    const date=new Date();
    const paquet={format:FORMAT_LOT130,version:1,exportedAt:date.getTime(),parties};
    const jour=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
    return exporter130(paquet,'Sudoku-parties-en-cours-'+jour+'.json');
}
function matriceLot130(m,ok){
    return Array.isArray(m)&&m.length===9&&m.every(r=>Array.isArray(r)&&r.length===9&&r.every(ok));
}
function validePartieLot130(d){
    const candidats=cell=>Array.isArray(cell)&&cell.every(c=>c&&Number.isInteger(c.n)&&c.n>=1&&c.n<=9&&typeof c.c==='string');
    const couleurs=cell=>Array.isArray(cell)&&cell.every(c=>typeof c==='string');
    const chiffres=n=>Number.isInteger(n)&&n>=0&&n<=9;
    const cellule=(c)=>c===null||c===undefined||(Number.isInteger(c.l)&&Number.isInteger(c.c)&&c.l>=0&&c.l<9&&c.c>=0&&c.c<9);
    return valideSauvegarde130(d)&&!d.partieGagnee&&
        typeof d.partieId==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(d.partieId)&&!['__proto__','constructor','prototype'].includes(d.partieId)&&
        (d.nom==null||typeof d.nom==='string')&&
        matriceLot130(d.grilleFixe,c=>typeof c==='boolean')&&matriceLot130(d.grilleCand,candidats)&&matriceLot130(d.grilleCouleur,couleurs)&&
        (d.pileUndo==null||(Array.isArray(d.pileUndo)&&d.pileUndo.every(e=>e&&matriceLot130(e.grille,chiffres)&&
            matriceLot130(e.grilleCand,candidats)&&(e.grilleCouleur==null||matriceLot130(e.grilleCouleur,couleurs))&&cellule(e.caseSel)&&
            (e.selectedCells==null||(Array.isArray(e.selectedCells)&&e.selectedCells.every(k=>typeof k==='string'&&/^[0-8]_[0-8]$/.test(k)))))))&&
        (d.statsJeu==null||(typeof d.statsJeu==='object'&&!Array.isArray(d.statsJeu)))&&
        (d.tempsJeuMs==null||(Number.isFinite(d.tempsJeuMs)&&d.tempsJeuMs>=0))&&
        (d.tempsEcoule==null||(Number.isFinite(d.tempsEcoule)&&d.tempsEcoule>=0))&&
        (d.tempsTotal==null||(Number.isFinite(d.tempsTotal)&&d.tempsTotal>=0))&&
        (d.debutTotal==null||Number.isFinite(d.debutTotal));
}
function empreintePartieLot130(d){
    // Le temps total continue de courir ; il ne distingue pas deux instantanés identiques.
    // Ignorer un suffixe de tentative ajouté par l'import lui-même.
    return JSON.stringify([String(d.nom||'Sudoku').replace(/ \(\d+\)$/,''),d.grille,d.grilleFixe,d.grilleCand,d.grilleCouleur,
        d.mode,!!d.modeCandidat,!!d.candidatsMasques,d.couleurCandidat??'grey',d.couleurSelection??'#d43c35',d.couleurCellule??'#ffcccc',
        tempsJeu130(d),d.debutTotal??null,{...creerStatsJeuParDefaut(),...(d.statsJeu??{})},d.pileUndo??[]]);
}
function importerToutesParties130(paquet){
    if(paquet?.format!==FORMAT_LOT130||paquet.version!==1||!Array.isArray(paquet.parties)||!paquet.parties.length||
        !paquet.parties.every(validePartieLot130))throw Error('Archive de parties en cours invalide. Aucune partie importée.');
    // Ne jamais écraser une partie existante : une différence devient une tentative indépendante.
    if(!partie130.hidden)enregistrer130();
    const o=Object.assign(Object.create(null),lire130());
    const empreintes=new Set(Object.values(o).map(e=>empreintePartieLot130(e.data)));
    const noms=new Set(Object.values(o).map(e=>e.data.nom||'Sudoku'));
    const codes=new Set(Object.values(o).map(e=>code130(e.data)).filter(Boolean));
    const bilan={ajoutees:0,identiques:0,tentatives:0};
    for(const d of paquet.parties){
        const {partieId,savedAt,...data}=d;
        const empreinte=empreintePartieLot130(data);
        if(empreintes.has(empreinte)){bilan.identiques++;continue;}
        const code=code130(data);
        const collision=Object.hasOwn(o,partieId),memeGrille=!!code&&codes.has(code);
        let id=collision?id130():partieId;
        while(Object.hasOwn(o,id))id=id130();
        if(collision||memeGrille){
            bilan.tentatives++;
            const base=(data.nom||'Sudoku').replace(/ \(\d+\)$/,'');
            if(noms.has(data.nom||'Sudoku')){
                let n=2;while(noms.has(base+' ('+n+')'))n++;
                data.nom=base+' ('+n+')';
            }
        }
        o[id]={data,date:Number.isFinite(savedAt)&&savedAt>=0?savedAt:Date.now()};
        empreintes.add(empreinte);noms.add(data.nom||'Sudoku');if(code)codes.add(code);
        bilan.ajoutees++;
    }
    // Une seule écriture : si la capacité est insuffisante, l'ancien ensemble reste intact.
    if(bilan.ajoutees)ecrire130(o);
    if(!partie130.hidden)arreterTimer();
    liste130();
    alert('Import terminé : '+bilan.ajoutees+' partie(s) ajoutée(s).\n'+bilan.identiques+
        ' déjà présente(s).'+(bilan.tentatives?'\n'+bilan.tentatives+' nouvelle(s) tentative(s) indépendante(s).':'')+
        '\nAucune partie existante remplacée.');
    return bilan;
}

function code130(d){try{return d.mode==='jeu'?codeGrilleHistorique(d.grille,d.grilleFixe):null;}catch{return null;}}
function doublonCode130(code){if(!code)return false;const matches=Object.entries(lire130()).filter(([id,e])=>code130(e.data)===code);if(!matches.length)return false;const [id,e]=matches.sort((a,b)=>b[1].date-a[1].date)[0];if(confirm('Cette grille est déjà en cours : '+e.data.nom+'.\nOK : reprendre la partie actuelle.\nAnnuler : autres options.')){reprendre130(id);return true;}return !confirm('Commencer une nouvelle tentative indépendante ?');}
function nomTentative130(nom,code){const base=(nom||'Sudoku').replace(/ \(\d+\)$/,'');const entries=Object.values(lire130()).filter(e=>code130(e.data)===code);if(!entries.length)return nom;const noms=new Set(entries.map(e=>e.data.nom));let n=2;while(noms.has(base+' ('+n+')'))n++;return base+' ('+n+')';}
function tempsJeu130(d){return Number.isFinite(d.tempsJeuMs)?d.tempsJeuMs:(Number(d.tempsEcoule)||0)*1000;}
function importer130(d){if(!valideSauvegarde130(d)||d.partieGagnee)throw Error('Sauvegarde invalide ou terminée');if(!partie130.hidden)sauvegardeLocaleSilencieuse();const o=lire130();const code=code130(d);const matches=Object.entries(o).filter(([id,e])=>code&&code130(e.data)===code);const comparable=x=>JSON.stringify([x.grille,x.grilleCand,x.grilleCouleur,tempsJeu130(x),x.nom,x.mode,x.modeCandidat,x.candidatsMasques,x.couleurCandidat,x.couleurSelection,x.couleurCellule,x.statsJeu]);const exact=matches.find(([id,e])=>comparable(e.data)===comparable(d));if(exact){reprendre130(exact[0]);return;}let id=id130();const match=matches.find(([k])=>k===d.partieId)||(matches.length===1?matches[0]:null);if(match){const [k,e]=match;const a=tempsJeu130(e.data), b=tempsJeu130(d);const details='Temps de jeu actuel : '+formaterTemps(a/1000|0)+' — importé : '+formaterTemps(b/1000|0);if(b>a){if(confirm('Sauvegarde importée avec un temps de jeu supérieur.\n'+details+'\nOK : remplacer ; Annuler : conserver la partie actuelle.'))id=k;else{reprendre130(k);return;}}else{if(confirm((b<a?'Sauvegarde importée avec un temps de jeu inférieur.':'Temps de jeu identiques, contenus différents.')+'\n'+details+'\nOK : conserver la partie actuelle ; Annuler : autres options.')){reprendre130(k);return;}if(confirm('Remplacer la partie '+e.data.nom+' par le fichier importé ?'))id=k;else if(!confirm('Importer comme nouvelle tentative indépendante ?'))return;}}else if(matches.length&&!confirm('Plusieurs tentatives existent. Importer une nouvelle tentative indépendante ?'))return;const {partieId,savedAt,...data}=d;if(!o[id]&&matches.length)data.nom=nomTentative130(data.nom,code);o[id]={data,date:Date.now()};ecrire130(o);reprendre130(id);}

async function nouvelleBibliotheque130(){
    rubrique130('Nouvelle grille');
    const zone=document.createElement('div');zone.style.cssText='display:grid;gap:8px';contenu130.append(zone);
    const courante=()=>!page130.hidden && zone.isConnected && document.getElementById('titre130').textContent==='Nouvelle grille';
    const niveaux=['facile','moyen','difficile','expert'];
    let ouverture=null;
    const entrees=niveaux.map(n=>{
        const nom=n[0].toUpperCase()+n.slice(1);
        const b=bouton130(zone,nom,()=>ouvrir(n));
        b.className='niveauChoix130 niveau-'+n;
        b.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px';
        const info=document.createElement('small');info.style.cssText='font-size:0.75em;font-weight:normal;color:#555';
        info.setAttribute('aria-live','polite');
        b.append(info);
        return {n,b,info,disponible:true,texte:'Chargement…'};
    });
    function afficher(){
        for(const e of entrees){
            const texte=ouverture===e.n?'Ouverture…':e.texte;
            const attente=ouverture===e.n||e.texte==='Chargement…';
            e.info.textContent='';
            if(attente){
                const sablier=document.createElement('span');
                sablier.className='sablierBibliotheque133';
                sablier.setAttribute('aria-hidden','true');
                sablier.textContent='⏳';
                e.info.append(sablier);
            }
            const libelle=document.createElement('span');libelle.textContent=texte;e.info.append(libelle);
            e.b.disabled=ouverture!==null || !e.disponible;
            e.b.setAttribute('aria-busy',String(ouverture===e.n || e.texte==='Chargement…'));
        }
    }
    async function compteur(e){
        try{
            const choix=await chargerBibliotheque130(e.n);
            if(!courante())return;
            if(!choix.length)throw Error('Niveau absent');
            const etat=etatBibliotheque130(e.n,choix);
            e.texte=etat.reset?'(nouveau cycle)':'('+etat.disponibles.length+' disponibles)';
            e.disponible=!!etat.disponibles.length||etat.reset;
        }catch(err){
            if(!courante())return;
            e.texte='Indisponible — réessayer';e.disponible=true;console.error(err);
        }
        afficher();
    }
    async function ouvrir(n){
        if(!courante()||ouverture!==null)return;
        ouverture=n;afficher();
        try{await genererDepuisBouton(n,courante);}
        finally{
            if(courante()){
                ouverture=null;
                afficher();
                await compteur(entrees.find(e=>e.n===n));
            }
        }
    }
    afficher();
    // L'affichage et les actions sont prêts avant de charger les fichiers.
    await Promise.all(entrees.map(compteur));
}

function saisie130(){
 rubrique130('Saisir une grille');
 const g=Array.from({length:9},()=>Array(9).fill(0));let sel=0, undo=[], valide=false;
 const nom=document.createElement('input');nom.placeholder='Nom de la grille (facultatif)';nom.maxLength=100;nom.style.cssText='width:100%;box-sizing:border-box;padding:10px';contenu130.append(nom);
 const plateau=document.createElement('div');plateau.className='saisiePlateau130';contenu130.append(plateau);const cases=[];
 const resultat=document.createElement('div');resultat.setAttribute('role','status');
 function afficher(){cases.forEach((b,i)=>{b.textContent=g[i/9|0][i%9]||'';b.classList.toggle('selection',i===sel);b.setAttribute('aria-pressed',String(i===sel));});}
 function invalider(){valide=false;jouer.hidden=true;resultat.textContent='';}
 function modifier(n){const l=sel/9|0,c=sel%9;if(g[l][c]===n)return;undo.push(g.map(r=>r.slice()));g[l][c]=n;invalider();afficher();}
 for(let i=0;i<81;i++){const b=bouton130(plateau,'',()=>{sel=i;afficher();});b.setAttribute('aria-label','Ligne '+((i/9|0)+1)+', colonne '+(i%9+1));cases.push(b);}
 const clavier=document.createElement('div');clavier.className='saisieClavier130';contenu130.append(clavier);
 for(let n=1;n<=9;n++)bouton130(clavier,String(n),()=>modifier(n));
 bouton130(clavier,'↶',()=>{if(undo.length){const a=undo.pop();a.forEach((r,i)=>g[i]=r);invalider();afficher();}});bouton130(clavier,'⌫',()=>modifier(0));
 bouton130(contenu130,'Effacer la grille',()=>{if(confirm('Effacer toute la saisie ?')){undo.push(g.map(r=>r.slice()));g.forEach(r=>r.fill(0));invalider();afficher();}});
 bouton130(contenu130,'Vérifier la grille',()=>{invalider();try{if(g.some((r,l)=>r.some((n,c)=>n&&!estValidePlacementDansGrille(g,l,c,n))))throw Error('La grille contient des contradictions.');const nb=compterSolutions(g.map(r=>r.slice()),2);if(nb!==1)throw Error(nb===0?'Aucune solution.':'Plusieurs solutions possibles.');const a=resoudreSudokuJS(g.map(r=>r.slice()));const note=noterSudokuJS(a.success?a.stats:null);if(!note)throw Error('Analyse de difficulté indisponible.');resultat.textContent='Solution unique · '+note.classe+' · Note '+note.note+'\nCode : '+SudokuCodec.encode(g.flat().join(''));valide=true;jouer.hidden=false;}catch(e){resultat.textContent=e.message;}});
 contenu130.append(resultat);resultat.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';
 const jouer=bouton130(contenu130,'Jouer',()=>{if(!valide)return;const code=SudokuCodec.encode(g.flat().join(''));if(doublonCode130(code))return;nouvelleGrille();window.solutionCourante=null;grille=g.map(r=>r.slice());nomSauvegarde=nomTentative130(nom.value.trim()||'Sudoku',code);if(validerGrilleDepart()){definirNiveauPartie('classique',grilleBibliotheque?.classe??null);afficherNomPartie();planifierSauvegarde130();}});jouer.hidden=true;
 plateau.addEventListener('keydown',e=>{if(/^[1-9]$/.test(e.key)){e.preventDefault();modifier(Number(e.key));}else if(['Backspace','Delete','0'].includes(e.key)){e.preventDefault();modifier(0);}});afficher();
}

// Réglages globaux du jeu, enregistrés à chaque modification.
function ouvrirParametres130(){
    const depuisJeu=!partie130.hidden;
    if(depuisJeu) {
        annulerGesteSelection130();
        sauvegardeLocaleSilencieuse();
        const menu=document.getElementById('autresJeu130');if(menu)menu.open=false;
    }
    rubrique130('Paramètres');
    const retour=document.getElementById('retourPage130');
    retour.textContent='‹ Retour';
    retour.onclick=depuisJeu?jouer130:accueil130;
    function groupe(titre){
        const section=document.createElement('section');section.className='paramGroupe130';
        const h=document.createElement('h3');h.textContent=titre;section.append(h);contenu130.append(section);
        return section;
    }
    const controles=[];
    const synchroniser=()=>{
        for(const [cle,input] of controles) {
            input.checked=parametres130[cle];
            input.disabled=parametres130.sansAide && CLES_AIDE130.includes(cle);
        }
    };
    function aideOption(parent,cle,texte,explication) {
        const bouton=document.createElement('button');bouton.type='button';bouton.className='paramAide130';
        bouton.textContent='?';bouton.setAttribute('aria-label','Aide : '+texte);
        const info=document.createElement('p');info.className='paramExplication130';
        info.id='aide-param130-'+cle;info.hidden=true;info.textContent=explication;
        bouton.setAttribute('aria-controls',info.id);bouton.setAttribute('aria-expanded','false');
        bouton.onclick=()=>{info.hidden=!info.hidden;bouton.setAttribute('aria-expanded',String(!info.hidden));};
        parent.append(bouton);
        return info;
    }
    function option(parent,cle,texte,explication){
        const ligne=document.createElement('div');ligne.className='paramLigne130';
        const label=document.createElement('label');label.className='paramLibelle130';
        label.htmlFor='param130-'+cle;label.textContent=texte;
        const input=document.createElement('input');input.type='checkbox';input.id=label.htmlFor;input.checked=parametres130[cle];
        input.addEventListener('change',()=>{
            enregistrerParametres130({...parametres130,[cle]:input.checked});
            synchroniser();
        });
        ligne.append(label);
        const explicationLigne=aideOption(ligne,cle,texte,explication);
        ligne.append(input);parent.append(ligne,explicationLigne);
        controles.push([cle,input]);
    }
    const aide=groupe('Aide au jeu');
    option(aide,'sansAide','Supprimer toute aide','Mode réflexion pure : seules les touches 1 à 9 et Annuler restent disponibles. Les aides ci-dessous sont désactivées. Les candidats et couleurs déjà saisis sont masqués sans être supprimés ; l’analyse du solveur est masquée pendant la partie. En désactivant ce mode, tu retrouveras les outils, mais les aides resteront décochées jusqu’à ce que tu les réactives.');
    option(aide,'contradictions','Signaler les contradictions','Signale en rouge la présence du même chiffre dans une ligne, une colonne ou un bloc de 3 × 3. Ne compare pas les chiffres saisis à la solution.');
    option(aide,'effacementAuto','Mise à jour des candidats','Lorsqu’un chiffre est placé, retire automatiquement ce chiffre des candidats des autres cellules de sa ligne, de sa colonne et de son bloc. Ne crée pas de nouveaux candidats.');
    option(aide,'griserCompletes','Masquer les chiffres complétés','Lorsque les neuf occurrences d’un chiffre sont placées sans contradiction, sa touche est grisée, le chiffre masqué et l’ajout désactivé. Un ancien candidat peut encore être retiré.');
    option(aide,'surlignerIdentiques','Repérer un chiffre sur la grille','Un double clic ou double toucher sur un chiffre du clavier sélectionne toutes ses occurrences, y compris les indices de départ. Si les candidats sont affichés, les cellules contenant ce candidat sont aussi sélectionnées. Avec Extension sélection, chaque chiffre repéré reçoit une couleur différente (jaune, bleu, rouge puis autres couleurs). Les cellules communes affichent plusieurs couleurs. Refaire un double clic sur un chiffre retenu le retire. Désactiver Extension sélection termine le repérage multicolore. Ces couleurs sont temporaires et ne modifient pas les annotations.');
    option(aide,'surlignerZone','Repérer la zone','Surligne la ligne, la colonne et le bloc de 3 × 3 de la cellule active.');
    const affichage=groupe('Affichage');
    option(affichage,'chronoJeu','Afficher le temps de jeu','Affiche le temps de jeu effectif. Le chronomètre continue à être enregistré même si son affichage est désactivé ; la pause automatique est conservée.');
    option(affichage,'chronoTotal','Afficher le temps total','Affiche le temps écoulé depuis le début de la partie, pauses comprises. Le temps total reste enregistré même si son affichage est désactivé.');
    const disposition=document.createElement('div');disposition.className='paramLigne130 paramDisposition130';
    const entete=document.createElement('div');entete.className='paramLibelleAide130';
    const nom=document.createElement('label');nom.className='paramLibelle130';nom.htmlFor='param130-presentationCandidats';nom.textContent='Présentation des candidats';
    entete.append(nom);
    const explicationDisposition=aideOption(entete,'presentationCandidats','Présentation des candidats','Affiche les candidats dans leurs neuf positions fixes ou en ligne au centre de la cellule. Ne modifie pas les candidats mémorisés.');
    const select=document.createElement('select');select.id=nom.htmlFor;
    for(const [val,texte] of [['positions','Positions 3 × 3'],['ligne','En ligne au centre']]){
        const opt=document.createElement('option');opt.value=val;opt.textContent=texte;select.append(opt);
    }
    select.value=parametres130.presentationCandidats;
    select.addEventListener('change',()=>{if(!enregistrerParametres130({...parametres130,presentationCandidats:select.value}))select.value=parametres130.presentationCandidats;});
    disposition.append(entete,select,explicationDisposition);affichage.append(disposition);
    synchroniser();
    bouton130(contenu130,'Rétablir les paramètres par défaut',()=>{
        if(!confirm('Rétablir les paramètres par défaut ?')) return;
        if(enregistrerParametres130(PARAMETRES_DEFAUT130)){
            synchroniser();
            select.value=parametres130.presentationCandidats;
        }
    });
}
