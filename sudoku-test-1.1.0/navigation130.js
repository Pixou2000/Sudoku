'use strict';
const nav130=document.getElementById('navigation130'), page130=document.getElementById('page130'), partie130=document.getElementById('partie130'), contenu130=document.getElementById('contenu130');
let partiePresente130=false;
const cle130='sudoku_autosaves_v130_test21';
let actif130=null, restauration130=false, attente130=false;
function valideSauvegarde130(d){return d && ['jeu','preparation'].includes(d.mode) && Array.isArray(d.grille) && d.grille.length===9 && d.grille.every(r=>Array.isArray(r)&&r.length===9&&r.every(n=>Number.isInteger(n)&&n>=0&&n<=9));}
function lire130(){const b=localStorage.getItem(cle130);return b===null?{}:JSON.parse(b);}
function ecrire130(o){localStorage.setItem(cle130,JSON.stringify(o));}
function id130(){return crypto.randomUUID();}
function migrer130(){if(localStorage.getItem(cle130)!==null)return;const b=localStorage.getItem('sudoku_autosave');const o={};if(b){const d=JSON.parse(b);if(!valideSauvegarde130(d))throw Error('Ancienne sauvegarde invalide');if(!d.partieGagnee)o[id130()]={data:d,date:Date.now()};}ecrire130(o);}
function enregistrer130(){if(restauration130||!actif130)return;try{const o=lire130();if(partieGagnee){delete o[actif130];}else{const data=construireDonneesSauvegarde();data.pileUndo=pileUndo;o[actif130]={data,date:Date.now()};}ecrire130(o);}catch(e){console.error(e);alert('Sauvegarde locale impossible. Exportez votre partie avant de continuer.');throw e;}}
function nouvelleIdentite130(){if(actif130&&!partie130.hidden)enregistrer130();actif130=id130();}
function planifierSauvegarde130(){if(attente130||restauration130||!actif130||partie130.hidden)return;attente130=true;queueMicrotask(()=>{attente130=false;if(!partie130.hidden)enregistrer130();});}
function reprendre130(id){const d=lire130()[id]?.data;if(!d)return;restauration130=true;try{actif130=id;chargerAutosaveLocale(d);jouer130();}finally{restauration130=false;}enregistrer130();}
function liste130(){rubrique130('Grilles en cours');const lignes=Object.entries(lire130()).sort((a,b)=>b[1].date-a[1].date);if(!lignes.length){contenu130.textContent='Aucune grille en cours.';return;}const t=document.createElement('table');t.className='liste130';const h=t.insertRow();for(const x of ['Grille','Note','Temps','Avanc.']){const c=document.createElement('th');c.textContent=x;h.append(c);}for(const [id,{data:d}] of lignes){const r=t.insertRow();const fixe=d.grilleFixe?.flat()||[];const g=d.grille.flat();const n=81-fixe.filter(Boolean).length;const a=g.filter((v,i)=>v&&!fixe[i]).length;const b=document.createElement('button');b.textContent=d.nom||'Sudoku';b.className='niveau-'+(d.grilleBibliotheque?.classe||'').toLowerCase();b.onclick=()=>reprendre130(id);r.insertCell().append(b);r.insertCell().textContent=d.grilleBibliotheque?.note??'—';r.insertCell().textContent=formaterTemps(d.tempsEcoule||0);r.insertCell().textContent=d.mode==='jeu'&&n?Math.round(a/n*100)+' %':'—';}contenu130.append(t);}
sauvegardeLocaleSilencieuse=function(){arreterTimer();enregistrer130();};

function bouton130(parent,label,action){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;parent.append(b);return b;}
function jouer130(){nav130.hidden=page130.hidden=true;partie130.hidden=false;partiePresente130=true;if(!actif130)actif130=id130();ajusterCanvas();dessinerTout();demarrerTimer();planifierSauvegarde130();}
function accueil130(){if(!partie130.hidden){sauvegardeLocaleSilencieuse();partiePresente130=true;}partie130.hidden=page130.hidden=true;nav130.hidden=false;menu130();}
function rubrique130(titre,actions=[],message=''){nav130.hidden=partie130.hidden=true;page130.hidden=false;document.getElementById('titre130').textContent=titre;contenu130.replaceChildren();if(message){const p=document.createElement('p');p.textContent=message;contenu130.append(p);}for(const [label,action] of actions)bouton130(contenu130,label,action);}
function menu130(){const m=document.getElementById('menu130');m.replaceChildren();const entries=[['Grilles en cours ('+Object.keys(lire130()).length+')',liste130],['Nouvelle grille',()=>rubrique130('Nouvelle grille',['facile','moyen','difficile','expert'].map(n=>[n[0].toUpperCase()+n.slice(1),()=>genererDepuisBouton(n)]))],['Saisir une grille',()=>{if(confirmerNouvelleGrille()){nouvelleGrille();jouer130();}}],['Scanner une grille',scannerGrille],['Charger une grille',()=>rubrique130('Charger une grille',[['Charger un code',chargerCodeGrille],['Choisir un fichier',()=>document.getElementById('fileLoader').click()]])],['Historique',()=>rubrique130('Historique',[['Afficher historique',ouvrirHistoriqueModal],['Import historique',ouvrirImportHistorique],['Export CSV',exporterHistoriqueCSV],['Effacer historique',effacerHistoriqueParties]])],['Statistiques',()=>rubrique130('Statistiques',[],'À développer dans un prochain test.')],['Paramètres',()=>rubrique130('Paramètres',[],'À développer dans un prochain test.')],['Aide',ouvrirAide]];for(const [label,action] of entries){const b=bouton130(m,label,action);const a=document.createElement('span');a.textContent='›';b.append(a);}}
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
