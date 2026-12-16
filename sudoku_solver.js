
// =====================================================
// PARAMETRES
// =====================================================

const NB_TIRAGES_STATS = 20;

// =====================================================
// SOLVEUR PUR JS
// =====================================================

function copieGrilleJS(gr) {
    return gr.map(ligne => ligne.slice());
}

function grilleCompleteJS(gr) {
    return gr.every(ligne => ligne.every(v => v !== 0));
}

function possibleJS(gr, l, c, n) {
    for (let i = 0; i < 9; i++) {
        if (gr[l][i] === n) return false;
    }

    for (let i = 0; i < 9; i++) {
        if (gr[i][c] === n) return false;
    }

    const l0 = Math.floor(l / 3) * 3;
    const c0 = Math.floor(c / 3) * 3;

    for (let i = l0; i < l0 + 3; i++) {
        for (let j = c0; j < c0 + 3; j++) {
            if (gr[i][j] === n) return false;
        }
    }

    return true;
}

function candidatsCaseJS(gr, l, c) {
    if (gr[l][c] !== 0) return "";

    let out = "";
    for (let n = 1; n <= 9; n++) {
        if (possibleJS(gr, l, c, n)) out += String(n);
    }
    return out;
}

function creerCandidatsJS(gr) {
    const cands = Array.from({ length: 9 }, () => Array(9).fill(""));

    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            cands[l][c] = candidatsCaseJS(gr, l, c);
        }
    }

    return cands;
}

function trouverSingleJS(gr, cands) {
    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            if (gr[l][c] === 0 && cands[l][c].length === 1) {
                return { l, c, n: Number(cands[l][c]) };
            }
        }
    }
    return null;
}

function trouverHiddenSingleLigneJS(gr, cands) {
    for (let l = 0; l < 9; l++) {
        for (let n = 1; n <= 9; n++) {
            const pos = [];

            for (let c = 0; c < 9; c++) {
                if (gr[l][c] === 0 && cands[l][c].includes(String(n))) {
                    pos.push({ l, c });
                }
            }

            if (pos.length === 1) {
                return { l: pos[0].l, c: pos[0].c, n };
            }
        }
    }
    return null;
}

function trouverHiddenSingleColonneJS(gr, cands) {
    for (let c = 0; c < 9; c++) {
        for (let n = 1; n <= 9; n++) {
            const pos = [];

            for (let l = 0; l < 9; l++) {
                if (gr[l][c] === 0 && cands[l][c].includes(String(n))) {
                    pos.push({ l, c });
                }
            }

            if (pos.length === 1) {
                return { l: pos[0].l, c: pos[0].c, n };
            }
        }
    }
    return null;
}

function trouverHiddenSingleBlocJS(gr, cands) {
    for (let blocL = 0; blocL < 9; blocL += 3) {
        for (let blocC = 0; blocC < 9; blocC += 3) {
            for (let n = 1; n <= 9; n++) {
                const pos = [];

                for (let l = blocL; l < blocL + 3; l++) {
                    for (let c = blocC; c < blocC + 3; c++) {
                        if (gr[l][c] === 0 && cands[l][c].includes(String(n))) {
                            pos.push({ l, c });
                        }
                    }
                }

                if (pos.length === 1) {
                    return { l: pos[0].l, c: pos[0].c, n };
                }
            }
        }
    }

    return null;
}

function trouverHiddenSingleJS(gr, cands) {
    return (
        trouverHiddenSingleLigneJS(gr, cands) ||
        trouverHiddenSingleColonneJS(gr, cands) ||
        trouverHiddenSingleBlocJS(gr, cands)
    );
}

function retirerChiffresJS(chaine, chiffres) {
    let out = "";
    for (const ch of chaine) {
        if (!chiffres.includes(ch)) out += ch;
    }
    return out;
}

function garderSeulementJS(chaine, chiffres) {
    let out = "";
    for (const ch of chaine) {
        if (chiffres.includes(ch)) out += ch;
    }
    return out;
}

function appliquerLockedCandidatesBlocJS(gr, cands) {
    for (let blocL = 0; blocL < 9; blocL += 3) {
        for (let blocC = 0; blocC < 9; blocC += 3) {
            for (let n = 1; n <= 9; n++) {
                const s = String(n);
                const positions = [];

                for (let l = blocL; l < blocL + 3; l++) {
                    for (let c = blocC; c < blocC + 3; c++) {
                        if (gr[l][c] === 0 && cands[l][c].includes(s)) {
                            positions.push({ l, c });
                        }
                    }
                }

                if (positions.length < 2) continue;

                const lignes = [...new Set(positions.map(p => p.l))];
                if (lignes.length === 1) {
                    const l = lignes[0];
                    let modif = false;

                    for (let c = 0; c < 9; c++) {
                        if (c >= blocC && c < blocC + 3) continue;
                        if (gr[l][c] !== 0) continue;

                        const avant = cands[l][c];
                        const apres = retirerChiffresJS(avant, s);
                        if (apres !== avant) {
                            cands[l][c] = apres;
                            modif = true;
                        }
                    }

                    if (modif) return true;
                }

                const colonnes = [...new Set(positions.map(p => p.c))];
                if (colonnes.length === 1) {
                    const c = colonnes[0];
                    let modif = false;

                    for (let l = 0; l < 9; l++) {
                        if (l >= blocL && l < blocL + 3) continue;
                        if (gr[l][c] !== 0) continue;

                        const avant = cands[l][c];
                        const apres = retirerChiffresJS(avant, s);
                        if (apres !== avant) {
                            cands[l][c] = apres;
                            modif = true;
                        }
                    }

                    if (modif) return true;
                }
            }
        }
    }

    return false;
}

function appliquerLockedCandidatesLigneColonneJS(gr, cands) {
    for (let l = 0; l < 9; l++) {
        for (let n = 1; n <= 9; n++) {
            const s = String(n);
            const positions = [];

            for (let c = 0; c < 9; c++) {
                if (gr[l][c] === 0 && cands[l][c].includes(s)) {
                    positions.push({ l, c });
                }
            }

            if (positions.length < 2) continue;

            const blocs = [...new Set(positions.map(p => `${Math.floor(p.l / 3)}_${Math.floor(p.c / 3)}`))];

            if (blocs.length === 1) {
                const [blocL, blocC] = blocs[0].split("_").map(Number);
                let modif = false;

                for (let i = blocL * 3; i < blocL * 3 + 3; i++) {
                    for (let j = blocC * 3; j < blocC * 3 + 3; j++) {
                        if (i === l) continue;
                        if (gr[i][j] !== 0) continue;

                        const avant = cands[i][j];
                        const apres = retirerChiffresJS(avant, s);

                        if (apres !== avant) {
                            cands[i][j] = apres;
                            modif = true;
                        }
                    }
                }

                if (modif) return true;
            }
        }
    }

    for (let c = 0; c < 9; c++) {
        for (let n = 1; n <= 9; n++) {
            const s = String(n);
            const positions = [];

            for (let l = 0; l < 9; l++) {
                if (gr[l][c] === 0 && cands[l][c].includes(s)) {
                    positions.push({ l, c });
                }
            }

            if (positions.length < 2) continue;

            const blocs = [...new Set(positions.map(p => `${Math.floor(p.l / 3)}_${Math.floor(p.c / 3)}`))];

            if (blocs.length === 1) {
                const [blocL, blocC] = blocs[0].split("_").map(Number);
                let modif = false;

                for (let i = blocL * 3; i < blocL * 3 + 3; i++) {
                    for (let j = blocC * 3; j < blocC * 3 + 3; j++) {
                        if (j === c) continue;
                        if (gr[i][j] !== 0) continue;

                        const avant = cands[i][j];
                        const apres = retirerChiffresJS(avant, s);

                        if (apres !== avant) {
                            cands[i][j] = apres;
                            modif = true;
                        }
                    }
                }

                if (modif) return true;
            }
        }
    }

    return false;
}

function appliquerNakedPairJS(gr, cands) {
    for (let l = 0; l < 9; l++) {
        const paires = {};

        for (let c = 0; c < 9; c++) {
            if (gr[l][c] === 0 && cands[l][c].length === 2) {
                const pair = cands[l][c];
                if (!paires[pair]) paires[pair] = [];
                paires[pair].push(c);
            }
        }

        for (const pair in paires) {
            if (paires[pair].length === 2) {
                let modif = false;

                for (let c = 0; c < 9; c++) {
                    if (paires[pair].includes(c) || gr[l][c] !== 0) continue;

                    const avant = cands[l][c];
                    const apres = retirerChiffresJS(avant, pair);
                    if (apres !== avant) {
                        cands[l][c] = apres;
                        modif = true;
                    }
                }

                if (modif) return true;
            }
        }
    }

    for (let c = 0; c < 9; c++) {
        const paires = {};

        for (let l = 0; l < 9; l++) {
            if (gr[l][c] === 0 && cands[l][c].length === 2) {
                const pair = cands[l][c];
                if (!paires[pair]) paires[pair] = [];
                paires[pair].push(l);
            }
        }

        for (const pair in paires) {
            if (paires[pair].length === 2) {
                let modif = false;

                for (let l = 0; l < 9; l++) {
                    if (paires[pair].includes(l) || gr[l][c] !== 0) continue;

                    const avant = cands[l][c];
                    const apres = retirerChiffresJS(avant, pair);
                    if (apres !== avant) {
                        cands[l][c] = apres;
                        modif = true;
                    }
                }

                if (modif) return true;
            }
        }
    }

    return false;
}

function hiddenPairLigneJS(gr, cands) {
    for (let l = 0; l < 9; l++) {
        const positionsParChiffre = {};

        for (let n = 1; n <= 9; n++) {
            const s = String(n);
            const positions = [];

            for (let c = 0; c < 9; c++) {
                if (gr[l][c] === 0 && cands[l][c].includes(s)) {
                    positions.push(c);
                }
            }

            if (positions.length === 2) {
                positionsParChiffre[s] = positions.slice();
            }
        }

        const chiffres = Object.keys(positionsParChiffre);

        for (let i = 0; i < chiffres.length; i++) {
            for (let j = i + 1; j < chiffres.length; j++) {
                const a = chiffres[i];
                const b = chiffres[j];

                const posA = positionsParChiffre[a];
                const posB = positionsParChiffre[b];

                if (posA[0] === posB[0] && posA[1] === posB[1]) {
                    const paire = a + b;
                    const c1 = posA[0];
                    const c2 = posA[1];
                    let modif = false;

                    const avant1 = cands[l][c1];
                    const apres1 = garderSeulementJS(avant1, paire);
                    if (apres1 !== avant1) {
                        cands[l][c1] = apres1;
                        modif = true;
                    }

                    const avant2 = cands[l][c2];
                    const apres2 = garderSeulementJS(avant2, paire);
                    if (apres2 !== avant2) {
                        cands[l][c2] = apres2;
                        modif = true;
                    }

                    if (modif) return true;
                }
            }
        }
    }

    return false;
}

function hiddenPairColonneJS(gr, cands) {
    for (let c = 0; c < 9; c++) {
        const positionsParChiffre = {};

        for (let n = 1; n <= 9; n++) {
            const s = String(n);
            const positions = [];

            for (let l = 0; l < 9; l++) {
                if (gr[l][c] === 0 && cands[l][c].includes(s)) {
                    positions.push(l);
                }
            }

            if (positions.length === 2) {
                positionsParChiffre[s] = positions.slice();
            }
        }

        const chiffres = Object.keys(positionsParChiffre);

        for (let i = 0; i < chiffres.length; i++) {
            for (let j = i + 1; j < chiffres.length; j++) {
                const a = chiffres[i];
                const b = chiffres[j];

                const posA = positionsParChiffre[a];
                const posB = positionsParChiffre[b];

                if (posA[0] === posB[0] && posA[1] === posB[1]) {
                    const paire = a + b;
                    const l1 = posA[0];
                    const l2 = posA[1];
                    let modif = false;

                    const avant1 = cands[l1][c];
                    const apres1 = garderSeulementJS(avant1, paire);
                    if (apres1 !== avant1) {
                        cands[l1][c] = apres1;
                        modif = true;
                    }

                    const avant2 = cands[l2][c];
                    const apres2 = garderSeulementJS(avant2, paire);
                    if (apres2 !== avant2) {
                        cands[l2][c] = apres2;
                        modif = true;
                    }

                    if (modif) return true;
                }
            }
        }
    }

    return false;
}

function hiddenPairBlocJS(gr, cands) {
    for (let blocL = 0; blocL < 9; blocL += 3) {
        for (let blocC = 0; blocC < 9; blocC += 3) {
            const positionsParChiffre = {};

            for (let n = 1; n <= 9; n++) {
                const s = String(n);
                const positions = [];

                for (let l = blocL; l < blocL + 3; l++) {
                    for (let c = blocC; c < blocC + 3; c++) {
                        if (gr[l][c] === 0 && cands[l][c].includes(s)) {
                            positions.push(`${l}_${c}`);
                        }
                    }
                }

                if (positions.length === 2) {
                    positionsParChiffre[s] = positions.slice();
                }
            }

            const chiffres = Object.keys(positionsParChiffre);

            for (let i = 0; i < chiffres.length; i++) {
                for (let j = i + 1; j < chiffres.length; j++) {
                    const a = chiffres[i];
                    const b = chiffres[j];

                    const posA = positionsParChiffre[a];
                    const posB = positionsParChiffre[b];

                    if (posA[0] === posB[0] && posA[1] === posB[1]) {
                        const paire = a + b;
                        const [l1, c1] = posA[0].split("_").map(Number);
                        const [l2, c2] = posA[1].split("_").map(Number);
                        let modif = false;

                        const avant1 = cands[l1][c1];
                        const apres1 = garderSeulementJS(avant1, paire);
                        if (apres1 !== avant1) {
                            cands[l1][c1] = apres1;
                            modif = true;
                        }

                        const avant2 = cands[l2][c2];
                        const apres2 = garderSeulementJS(avant2, paire);
                        if (apres2 !== avant2) {
                            cands[l2][c2] = apres2;
                            modif = true;
                        }

                        if (modif) return true;
                    }
                }
            }
        }
    }

    return false;
}

function appliquerHiddenPairJS(gr, cands) {
    if (hiddenPairLigneJS(gr, cands)) return true;
    if (hiddenPairColonneJS(gr, cands)) return true;
    if (hiddenPairBlocJS(gr, cands)) return true;
    return false;
}

function melangerTableauJS(tab) {
    const copie = [...tab];

    for (let i = copie.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copie[i], copie[j]] = [copie[j], copie[i]];
    }

    return copie;
}

function trouverCaseMinJS(gr, aleatoire = false, cands = creerCandidatsJS(gr)) {

    let minLen = 10;
    let meilleures = [];

    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            if (gr[l][c] !== 0) continue;

            const chaine = cands[l][c];
            const nb = chaine.length;

            if (nb <= 1) continue;

            if (nb < minLen) {
                minLen = nb;
                meilleures = [{ l, c, cands: chaine }];
            } else if (nb === minLen) {
                meilleures.push({ l, c, cands: chaine });
            }
        }
    }

    if (meilleures.length === 0) return null;

    if (!aleatoire || meilleures.length === 1) {
        return meilleures[0];
    }

    const index = Math.floor(Math.random() * meilleures.length);
    return meilleures[index];
}

// X-Wing classique : deux lignes ou deux colonnes, exactement deux positions communes.
function appliquerXWingJS(gr, cands) {
    for (const transpose of [false, true]) {
        const cell = (a,b) => transpose ? [b,a] : [a,b];
        for (let n=1; n<=9; n++) {
            const digit = String(n);
            const positions = Array.from({length:9}, (_,a) => {
                const pos=[];
                for(let b=0;b<9;b++) {
                    const [l,c]=cell(a,b);
                    if(gr[l][c]===0 && cands[l][c].includes(digit)) pos.push(b);
                }
                return pos;
            });
            for(let a=0;a<8;a++) for(let b=a+1;b<9;b++) {
                const x=positions[a], y=positions[b];
                if(x.length!==2 || y.length!==2 || x[0]!==y[0] || x[1]!==y[1]) continue;
                let changed=false;
                for(let k=0;k<9;k++) {
                    if(k===a || k===b) continue;
                    for(const j of x) {
                        const [l,c]=cell(k,j);
                        if(gr[l][c]===0 && cands[l][c].includes(digit)) {
                            cands[l][c]=retirerChiffresJS(cands[l][c],digit);
                            changed=true;
                        }
                    }
                }
                if(changed) return true;
            }
        }
    }
    return false;
}

// XY-Wing : pivot XY, ailes XZ et YZ ; éliminer Z des cases voyant les deux ailes.
function appliquerXYWingJS(gr, cands) {
    const cells = [];
    for (let l=0;l<9;l++) for(let c=0;c<9;c++)
        if (!gr[l][c] && cands[l][c].length===2) cells.push({l,c,v:cands[l][c]});
    const voit = (a,b) => a!==b && (a.l!==b.l || a.c!==b.c) && (a.l===b.l || a.c===b.c || (Math.floor(a.l/3)===Math.floor(b.l/3) && Math.floor(a.c/3)===Math.floor(b.c/3)));
    for (const p of cells) {
        const [x,y]=p.v;
        const ailes=cells.filter(a=>voit(p,a));
        for (const a of ailes) {
            if (!a.v.includes(x) || a.v.includes(y)) continue;
            const z=a.v.replace(x,'');
            for (const b of ailes) {
                if (!b.v.includes(y) || !b.v.includes(z)) continue;
                let modif=false;
                for(let l=0;l<9;l++) for(let c=0;c<9;c++) {
                    if(gr[l][c] || !cands[l][c].includes(z)) continue;
                    const t={l,c};
                    if(voit(t,a) && voit(t,b)) { cands[l][c]=retirerChiffresJS(cands[l][c],z); modif=true; }
                }
                if(modif) return true;
            }
        }
    }
    return false;
}

// Swordfish classique : trois unités de base, trois unités de couverture.
function appliquerSwordfishJS(gr, cands) {
    for (const transpose of [false, true]) {
        const cell = (a,b) => transpose ? [b,a] : [a,b];
        for (let n=1;n<=9;n++) {
            const digit=String(n);
            const pos=Array.from({length:9},(_,a)=>Array.from({length:9},(_,b)=>b).filter(b=>{const [l,c]=cell(a,b);return !gr[l][c] && cands[l][c].includes(digit);}));
            for(let a=0;a<7;a++) for(let b=a+1;b<8;b++) for(let d=b+1;d<9;d++) {
                const base=[a,b,d];
                if(base.some(i=>pos[i].length<2 || pos[i].length>3)) continue;
                const cover=[...new Set(base.flatMap(i=>pos[i]))];
                if(cover.length!==3) continue;
                let changed=false;
                for(let k=0;k<9;k++) if(!base.includes(k)) for(const j of cover) {
                    const [l,c]=cell(k,j);
                    if(!gr[l][c] && cands[l][c].includes(digit)) {
                        cands[l][c]=retirerChiffresJS(cands[l][c],digit); changed=true;
                    }
                }
                if(changed) return true;
            }
        }
    }
    return false;
}

// XYZ-Wing : la cible doit voir le pivot et les deux ailes.
function appliquerXYZWingJS(gr, cands) {
    const cells=[];
    for(let l=0;l<9;l++) for(let c=0;c<9;c++)
        if(!gr[l][c] && [2,3].includes(cands[l][c].length)) cells.push({l,c,v:cands[l][c]});
    const voit=(a,b)=>(a.l!==b.l || a.c!==b.c) && (a.l===b.l || a.c===b.c || (Math.floor(a.l/3)===Math.floor(b.l/3) && Math.floor(a.c/3)===Math.floor(b.c/3)));
    for(const p of cells.filter(a=>a.v.length===3)) {
        const ailes=cells.filter(a=>a.v.length===2 && voit(p,a) && [...a.v].every(n=>p.v.includes(n)));
        for(let i=0;i<ailes.length;i++) for(let j=i+1;j<ailes.length;j++) {
            const a=ailes[i], b=ailes[j];
            if(a.v===b.v) continue;
            const z=[...a.v].find(n=>b.v.includes(n));
            let modif=false;
            for(let l=0;l<9;l++) for(let c=0;c<9;c++) {
                const t={l,c};
                if(!gr[l][c] && cands[l][c].includes(z) && voit(t,p) && voit(t,a) && voit(t,b)) {
                    cands[l][c]=retirerChiffresJS(cands[l][c],z); modif=true;
                }
            }
            if(modif) return true;
        }
    }
    return false;
}

// Simple Coloring : liens forts pour un seul chiffre, composantes bicolores.
function appliquerSimpleColoringJS(gr, cands) {
    const units=[];
    for(let i=0;i<9;i++) {
        units.push(Array.from({length:9},(_,j)=>9*i+j));
        units.push(Array.from({length:9},(_,j)=>9*j+i));
        units.push(Array.from({length:9},(_,j)=>9*(3*Math.floor(i/3)+Math.floor(j/3))+3*(i%3)+j%3));
    }
    const sees=(a,b)=>a!==b && (Math.floor(a/9)===Math.floor(b/9) || a%9===b%9 || (Math.floor(a/27)===Math.floor(b/27) && Math.floor((a%9)/3)===Math.floor((b%9)/3)));
    for(const n of '123456789') {
        const has=i=>!gr[Math.floor(i/9)][i%9] && cands[Math.floor(i/9)][i%9].includes(n);
        const edges=Array.from({length:81},()=>new Set());
        for(const u of units) {
            const p=u.filter(has);
            if(p.length===2) { edges[p[0]].add(p[1]); edges[p[1]].add(p[0]); }
        }
        const color=Array(81).fill(-1);
        for(let i=0;i<81;i++) {
            if(!edges[i].size || color[i]!==-1) continue;
            const q=[i]; color[i]=0; let inconsistent=false;
            for(let k=0;k<q.length;k++) for(const j of edges[q[k]]) {
                if(color[j]===-1) { color[j]=1-color[q[k]]; q.push(j); }
                else if(color[j]===color[q[k]]) inconsistent=true;
            }
            if(inconsistent) continue;
            const groups=[q.filter(j=>color[j]===0),q.filter(j=>color[j]===1)];
            const bad=groups.map(g=>g.some((a,k)=>g.slice(k+1).some(b=>sees(a,b))));
            if(bad[0] && bad[1]) continue;
            const remove=bad.some(Boolean) ? groups[bad[0]?0:1] : Array.from({length:81},(_,j)=>j).filter(j=>has(j)&&!q.includes(j)&&groups.every(g=>g.some(a=>sees(a,j))));
            if(remove.length) {
                for(const j of remove) cands[Math.floor(j/9)][j%9]=retirerChiffresJS(cands[Math.floor(j/9)][j%9],n);
                return true;
            }
        }
    }
    return false;
}

// Triplets nus et cachés, dans les lignes, colonnes et blocs.
function appliquerTripletJS(gr, cands, cache) {
    const units = [];
    for (let i=0;i<9;i++) {
        units.push(Array.from({length:9},(_,j)=>[i,j]));
        units.push(Array.from({length:9},(_,j)=>[j,i]));
        units.push(Array.from({length:9},(_,j)=>[3*Math.floor(i/3)+Math.floor(j/3),3*(i%3)+j%3]));
    }
    for (const unit of units) {
        const cells=unit.filter(([l,c])=>gr[l][c]===0);
        const items=cache ? [...'123456789'].filter(n=>cells.some(([l,c])=>cands[l][c].includes(n))) : cells.filter(([l,c])=>cands[l][c].length>=2 && cands[l][c].length<=3);
        for(let a=0;a<items.length;a++) for(let b=a+1;b<items.length;b++) for(let d=b+1;d<items.length;d++) {
            const trio=[items[a],items[b],items[d]];
            const digits=cache ? trio.join('') : [...new Set(trio.flatMap(([l,c])=>[...cands[l][c]]))].join('');
            if(digits.length!==3) continue;
            const selected=cache ? cells.filter(([l,c])=>[...digits].some(n=>cands[l][c].includes(n))) : trio;
            if(selected.length!==3) continue;
            let changed=false;
            for(const cell of cells) {
                const [l,c]=cell;
                if(cache !== selected.includes(cell)) continue;
                const next=cache ? garderSeulementJS(cands[l][c],digits) : retirerChiffresJS(cands[l][c],digits);
                if(next!==cands[l][c]) {cands[l][c]=next;changed=true;}
            }
            if(changed) return true;
        }
    }
    return false;
}

function appliquerQuadrupletJS(gr, cands, cache) {
    const units = [];
    for (let i=0;i<9;i++) {
        units.push(Array.from({length:9},(_,j)=>[i,j]));
        units.push(Array.from({length:9},(_,j)=>[j,i]));
        units.push(Array.from({length:9},(_,j)=>[3*Math.floor(i/3)+Math.floor(j/3),3*(i%3)+j%3]));
    }
    for (const unit of units) {
        const cells=unit.filter(([l,c])=>gr[l][c]===0);
        const items=cache ? [...'123456789'].filter(n=>cells.some(([l,c])=>cands[l][c].includes(n))) : cells.filter(([l,c])=>cands[l][c].length>=2 && cands[l][c].length<=4);
        for(let a=0;a<items.length;a++) for(let b=a+1;b<items.length;b++) for(let d=b+1;d<items.length;d++) for(let e=d+1;e<items.length;e++) {
            const trio=[items[a],items[b],items[d],items[e]];
            const digits=cache ? trio.join('') : [...new Set(trio.flatMap(([l,c])=>[...cands[l][c]]))].join('');
            if(digits.length!==4) continue;
            const selected=cache ? cells.filter(([l,c])=>[...digits].some(n=>cands[l][c].includes(n))) : trio;
            if(selected.length!==4) continue;
            let changed=false;
            for(const cell of cells) {
                const [l,c]=cell;
                if(cache !== selected.includes(cell)) continue;
                const next=cache ? garderSeulementJS(cands[l][c],digits) : retirerChiffresJS(cands[l][c],digits);
                if(next!==cands[l][c]) {cands[l][c]=next;changed=true;}
            }
            if(changed) return true;
        }
    }
    return false;
}

// Intersect previous deductions with candidates allowed by current placements.
function actualiserCandidatsJS(gr, cands) {
    for (let l=0;l<9;l++) for(let c=0;c<9;c++)
        cands[l][c] = garderSeulementJS(cands[l][c], candidatsCaseJS(gr,l,c));
    return cands;
}
function contradictionJS(gr,cands) {
    for(let l=0;l<9;l++) for(let c=0;c<9;c++) {
        const n=gr[l][c];
        if(!n) { if(!cands[l][c]) return true; }
        else { gr[l][c]=0; const ok=possibleJS(gr,l,c,n); gr[l][c]=n; if(!ok) return true; }
    }
    return false;
}
function appliquerLogiqueJS(gr, stats, xWing = true, xyWing = xWing, swordfish = xyWing, xyzWing = swordfish, coloring = xyzWing, triples = coloring, quads = triples, persist = xWing, cands = creerCandidatsJS(gr)) {
    let progression = true;

    while (progression) {
        progression = false;
        stats.logic_loops += 1;
        stats.iterations_total += 1;

        if (persist && contradictionJS(gr,cands)) return gr;
        const single = trouverSingleJS(gr, cands);
        if (single) {
            gr[single.l][single.c] = single.n;
            stats.single += 1;
            cands = persist ? actualiserCandidatsJS(gr,cands) : creerCandidatsJS(gr);
            progression = true;
            continue;
        }

        const hs = trouverHiddenSingleJS(gr, cands);
        if (hs) {
            gr[hs.l][hs.c] = hs.n;
            stats.hidden_single += 1;
            cands = persist ? actualiserCandidatsJS(gr,cands) : creerCandidatsJS(gr);
            progression = true;
            continue;
        }

        if (appliquerLockedCandidatesBlocJS(gr, cands)) {
            stats.locked += 1;
            progression = true;
            continue;
        }

        if (appliquerLockedCandidatesLigneColonneJS(gr, cands)) {
            stats.locked += 1;
            progression = true;
            continue;
        }

        if (appliquerNakedPairJS(gr, cands)) {
            stats.pair += 1;
            progression = true;
            continue;
        }

        if (appliquerHiddenPairJS(gr, cands)) {
            stats.hidden_pair += 1;
            progression = true;
            continue;
        }

        if (triples && appliquerTripletJS(gr, cands, false)) {
            stats.naked_triple++; progression = true; continue;
        }
        if (triples && appliquerTripletJS(gr, cands, true)) {
            stats.hidden_triple++; progression = true; continue;
        }
        if (quads && appliquerQuadrupletJS(gr, cands, false)) {
            stats.naked_quad++; progression = true; continue;
        }
        if (quads && appliquerQuadrupletJS(gr, cands, true)) {
            stats.hidden_quad++; progression = true; continue;
        }
        if (xWing && appliquerXWingJS(gr, cands)) {
            stats.x_wing += 1;
            progression = true;
            continue;
        }
        if (xyWing && appliquerXYWingJS(gr, cands)) {
            stats.xy_wing += 1;
            progression = true;
            continue;
        }
        if (xyzWing && appliquerXYZWingJS(gr, cands)) {
            stats.xyz_wing += 1;
            progression = true;
            continue;
        }
        if (swordfish && appliquerSwordfishJS(gr, cands)) {
            stats.swordfish += 1;
            progression = true;
            continue;
        }
        if (coloring && appliquerSimpleColoringJS(gr, cands)) {
            stats.simple_coloring += 1;
            progression = true;
            continue;
        }
    }

    return gr;
}

function evaluerDifficulteDepuisStatsJS(stats) {
    const techniquesAvancees =
        stats.locked + stats.pair + stats.hidden_pair;

    if (stats.guess > 2) return "expert";
    if (stats.guess > 0) return "difficile";
    if (techniquesAvancees > 0) return "moyen";
    if (stats.logic_loops <= 35) return "facile";
    return "moyen";
}

const TECHNIQUES_ANALYSE_JS = [['single','Naked Single'],['hidden_single','Hidden Single'],['locked','Locked Candidates'],['pair','Naked Pair'],['hidden_pair','Hidden Pair'],['naked_triple','Naked Triple'],['hidden_triple','Hidden Triple'],['naked_quad','Naked Quad'],['hidden_quad','Hidden Quad'],['x_wing','X-Wing'],['xy_wing','XY-Wing'],['xyz_wing','XYZ-Wing'],['swordfish','Swordfish'],['simple_coloring','Simple Coloring']];
function analyseInitialeJS(gr,stats){
    const restantes=gr.flat().filter(v=>!v).length;
    const techniques=Object.fromEntries(TECHNIQUES_ANALYSE_JS.map(([k])=>[k,stats[k]]));
    const utilisees=TECHNIQUES_ANALYSE_JS.filter(([k])=>techniques[k]>0);
    return {restantes, resolues:stats.single+stats.hidden_single, rang_max:utilisees.length?TECHNIQUES_ANALYSE_JS.indexOf(utilisees[utilisees.length-1])+1:0, technique_max:utilisees.length?utilisees[utilisees.length-1][1]:'Aucune', techniques};
}
function texteAnalyseLogiqueJS(stats){
    const a=stats?.analyse_logique;if(!a)return '';
    return '\n\nPhase logique initiale :\nCases résolues : '+a.resolues+'\nCases restantes : '+a.restantes+'\nTechnique maximale (ordre actuel) : '+a.technique_max+'\n\nTechnique : logique / backtracking\n'+TECHNIQUES_ANALYSE_JS.map(([k,label])=>label+' : '+a.techniques[k]+' / '+a.backtracking[k]).join('\n');
}

function solveRecursiveJS(gr, stats, aleatoire = false, xWing = true, xyWing = xWing, swordfish = xyWing, xyzWing = swordfish, coloring = xyzWing, triples = coloring, quads = triples, persist = xWing, cands = creerCandidatsJS(gr)) {
    stats.backtrack_calls += 1;
    stats.iterations_total += 1;

    gr = appliquerLogiqueJS(gr, stats, xWing, xyWing, swordfish, xyzWing, coloring, triples, quads, persist, cands);

    if (xWing && stats.backtrack_calls === 1) stats.analyse_logique = analyseInitialeJS(gr,stats);
    if (persist && contradictionJS(gr,cands)) return {success:false,solution:gr};
    if (grilleCompleteJS(gr)) {
        return { success: true, solution: gr };
    }

    const caseMin = trouverCaseMinJS(gr, aleatoire, persist ? cands : creerCandidatsJS(gr));

    if (!caseMin) {
        return { success: false, solution: gr };
    }

    stats.guess += 1;

    let candidats = caseMin.cands.split("");

    if (aleatoire) {
        candidats = melangerTableauJS(candidats);
    }

    for (const ch of candidats) {
        stats.branches_tested += 1;

        const copie = copieGrilleJS(gr);
        copie[caseMin.l][caseMin.c] = Number(ch);

        const next = persist ? actualiserCandidatsJS(copie,copieGrilleJS(cands)) : creerCandidatsJS(copie);
        const res = solveRecursiveJS(copie, stats, aleatoire, xWing, xyWing, swordfish, xyzWing, coloring, triples, quads, persist, next);

        if (res.success) {
            return res;
        }
    }

    return { success: false, solution: gr };
}

function resoudreSudokuJS(grilleDepart, _ancienArgument, xWing = true, xyWing = xWing, swordfish = xyWing, xyzWing = swordfish, coloring = xyzWing, triples = coloring, quads = triples) {
    const stats = {
        niveau: "inconnu",
        single: 0,
        hidden_single: 0,
        pair: 0,
        hidden_pair: 0,
        x_wing: 0,
        xy_wing: 0,
        swordfish: 0,
        xyz_wing: 0,
        simple_coloring: 0,
        naked_triple: 0,
        hidden_triple: 0,
        naked_quad: 0,
        hidden_quad: 0,
        locked: 0,
        guess: 0,
        logic_loops: 0,
        backtrack_calls: 0,
        branches_tested: 0,
        iterations_total: 0
    };

    const grilleTravail = copieGrilleJS(grilleDepart);
    const res = solveRecursiveJS(grilleTravail, stats, false, xWing, xyWing, swordfish, xyzWing, coloring, triples, quads);

    if (stats.analyse_logique) stats.analyse_logique.backtracking = Object.fromEntries(TECHNIQUES_ANALYSE_JS.map(([k])=>[k,stats[k]-stats.analyse_logique.techniques[k]]));
    if (res.success) {
        stats.niveau = evaluerDifficulteDepuisStatsJS(stats);
    }

    return {
        success: res.success,
        solution: res.solution,
        stats
    };
}

function resoudreSudokuMoyenneJS(grilleDepart, essais = NB_TIRAGES_STATS) {
    const total = {
        single: 0,
        hidden_single: 0,
        pair: 0,
        hidden_pair: 0,
        x_wing: 0,
        xy_wing: 0,
        swordfish: 0,
        xyz_wing: 0,
        simple_coloring: 0,
        naked_triple: 0,
        hidden_triple: 0,
        naked_quad: 0,
        hidden_quad: 0,
        locked: 0,
        guess: 0,
        logic_loops: 0,
        backtrack_calls: 0,
        branches_tested: 0,
        iterations_total: 0
    };

    let succes = 0;
    let solution = null;

    for (let i = 0; i < essais; i++) {
        const resultat = resoudreSudokuJS(grilleDepart, true);

        if (!resultat.success) continue;

        succes += 1;
        solution = resultat.solution;

        total.single += resultat.stats.single;
        total.hidden_single += resultat.stats.hidden_single;
        total.pair += resultat.stats.pair;
        total.hidden_pair += resultat.stats.hidden_pair;
        total.x_wing += resultat.stats.x_wing;
        total.xy_wing += resultat.stats.xy_wing;
        total.swordfish += resultat.stats.swordfish;
        total.xyz_wing += resultat.stats.xyz_wing;
        total.simple_coloring += resultat.stats.simple_coloring;
        total.naked_triple += resultat.stats.naked_triple;
        total.hidden_triple += resultat.stats.hidden_triple;
        total.naked_quad += resultat.stats.naked_quad;
        total.hidden_quad += resultat.stats.hidden_quad;
        total.locked += resultat.stats.locked;
        total.guess += resultat.stats.guess;
        total.logic_loops += resultat.stats.logic_loops;
        total.backtrack_calls += resultat.stats.backtrack_calls;
        total.branches_tested += resultat.stats.branches_tested;
        total.iterations_total += resultat.stats.iterations_total;
    }

    if (succes === 0) {
        return {
            success: false,
            solution: null,
            stats: null
        };
    }

    const stats = {
        single: total.single / succes,
        hidden_single: total.hidden_single / succes,
        pair: total.pair / succes,
        hidden_pair: total.hidden_pair / succes,
        x_wing: total.x_wing / succes,
        xy_wing: total.xy_wing / succes,
        swordfish: total.swordfish / succes,
        xyz_wing: total.xyz_wing / succes,
        simple_coloring: total.simple_coloring / succes,
        naked_triple: total.naked_triple / succes,
        hidden_triple: total.hidden_triple / succes,
        naked_quad: total.naked_quad / succes,
        hidden_quad: total.hidden_quad / succes,
        locked: total.locked / succes,
        guess: total.guess / succes,
        logic_loops: total.logic_loops / succes,
        backtrack_calls: total.backtrack_calls / succes,
        branches_tested: total.branches_tested / succes,
        iterations_total: total.iterations_total / succes
    };

    for (const cle of Object.keys(stats)) {
        stats[cle] = Math.round(stats[cle] * 10) / 10;
    }

    stats.niveau = evaluerDifficulteDepuisStatsJS(stats);

    return {
        success: true,
        solution,
        stats
    };
}

// =====================================================
// COMPTAGE DE SOLUTIONS
// =====================================================
function trouverCaseMinPourComptageJS(gr) {
    const cands = creerCandidatsJS(gr);
    let best = null;
    let minLen = 10;

    for (let l = 0; l < 9; l++) {
        for (let c = 0; c < 9; c++) {
            if (gr[l][c] !== 0) continue;

            const chaine = cands[l][c];
            const nb = chaine.length;

            if (nb === 0) {
                return { l, c, cands: "" };
            }

            if (nb < minLen) {
                minLen = nb;
                best = { l, c, cands: chaine };
                if (nb === 1) return best;
            }
        }
    }

    return best;
}

function compterSolutionsRecJS(gr, limite, compteur) {
    if (compteur.count >= limite) return;

    const caseMin = trouverCaseMinPourComptageJS(gr);

    if (!caseMin) {
        compteur.count += 1;
        return;
    }

    if (caseMin.cands.length === 0) {
        return;
    }

    for (const ch of caseMin.cands) {
        gr[caseMin.l][caseMin.c] = Number(ch);
        compterSolutionsRecJS(gr, limite, compteur);
        gr[caseMin.l][caseMin.c] = 0;

        if (compteur.count >= limite) return;
    }
}

function compterSolutionsSudokuJS(grilleDepart, limite = 2) {
    const grilleTravail = copieGrilleJS(grilleDepart);
    const compteur = { count: 0 };

    compterSolutionsRecJS(grilleTravail, limite, compteur);

    return compteur.count;
}

function evaluerDifficulteSudokuJS(grilleDepart) {
    // Conserver le classement du générateur pendant les essais.
    const resultat = resoudreSudokuJS(grilleDepart, false, false);

    return {
        success: resultat.success,
        niveau: resultat.stats.niveau,
        stats: resultat.stats,
        solution: resultat.solution
    };
}

// Barème TEST 11.9, commun au scanner et au jeu.
function noterSudokuJS(stats) {
 const t=stats?.analyse_logique?.techniques;
 if(!t || !Number.isFinite(stats.guess)) return null;
 const weights={single:1,hidden_single:2,locked:5,pair:30,hidden_pair:40,naked_triple:50,hidden_triple:60,naked_quad:70,x_wing:70,xy_wing:90,hidden_quad:90,xyz_wing:110,swordfish:120,simple_coloring:120};
 const g=stats.guess,b=stats.analyse_logique.restantes;
 const score=(Object.entries(weights).reduce((s,[k,w])=>s+(t[k]||0)*w,0)+200*g)/10;
 const clamp=x=>Math.max(0,Math.min(1,x));
 let n;
 if(g===0){
  const min=t.hidden_single>5||t.locked?1:0;
  const advanced=['pair','hidden_pair','naked_triple','hidden_triple','naked_quad','x_wing','xy_wing'].some(k=>t[k]);
  const high=['hidden_quad','xyz_wing','swordfish','simple_coloring'].some(k=>t[k]);
  const level=Math.max(min,advanced||high?2:0,score>=60?3:score>=12?2:score>=7?1:0);
  n=level===0?2.4*clamp(score/7):level===1?2.5+2.4*clamp((score-5)/7):level===2?5+2.4*Math.pow(clamp((score-9)/51),.65):7.4;
 }else if(g===1){n=6.5+1.4*clamp(b/60);}
 else {const [lo,hi]=({2:[7.5,8],3:[8.1,8.5],4:[8.6,8.8],5:[8.9,9]}[g]||(g<10?[9.1,9.4]:[9.5,10]));n=lo+(hi-lo)*Math.min(1,(b/60+clamp((score-20*g)/60))/2);}
 const note=Math.round(n*10)/10;
 return {note,classe:note>=7.5?'Expert':note>=5?'Difficile':note>=2.5?'Moyen':'Facile',score};
}
function texteNoteSudokuJS(info){return info?info.classe+' — '+info.note.toFixed(1).replace('.',',')+'/10':'Non évalué';}
