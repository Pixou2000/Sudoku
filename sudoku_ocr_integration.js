function scannerGrille(){
 const modal=document.getElementById('ocrModal');
 document.getElementById('ocrFrame').src='sudoku-ocr-test-1.6.html?v=111prod';
 modal.hidden=false;modal.style.display='flex';
}
function fermerScanner(){
 const modal=document.getElementById('ocrModal');modal.hidden=true;modal.style.display='none';
 document.getElementById('ocrFrame').removeAttribute('src');
}
window.addEventListener('message',e=>{
 const frame=document.getElementById('ocrFrame');
 if(e.origin!==location.origin||e.source!==frame.contentWindow||document.getElementById('ocrModal').hidden||e.data?.type!=='sudoku-ocr-grid')return;
 const g=e.data.grid;
 if(!Array.isArray(g)||g.length!==9||!g.every(r=>Array.isArray(r)&&r.length===9&&r.every(n=>Number.isInteger(n)&&n>=0&&n<=9)))return;
 for(let i=0;i<9;i++){
 const units=[g[i],g.map(r=>r[i]),Array.from({length:9},(_,j)=>g[3*Math.floor(i/3)+Math.floor(j/3)][3*(i%3)+j%3])];
 if(units.some(u=>{const a=u.filter(Boolean);return new Set(a).size!==a.length})){alert('Grille invalide.');return;}
 }
 if(compterSolutions(g.map(r=>r.slice()),2)!==1){alert('La grille doit avoir une solution unique.');return;}
 if(grille.some(r=>r.some(Boolean))&&!confirm('Remplacer la grille actuelle ? Sauvegardez-la avant si nécessaire.'))return;
 nouvelleGrille();
 for(let l=0;l<9;l++)for(let c=0;c<9;c++)grille[l][c]=g[l][c];
 const d=new Date();
 const pad=n=>String(n).padStart(2,"0");
 nomSauvegarde=`${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-OCR-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
 afficherNomPartie();
 fermerScanner();validerGrilleDepart();
});
