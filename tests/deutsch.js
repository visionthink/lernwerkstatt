// Deutsch-Probe 9.12.: Verbtabelle, alle Generatoren, Lösungen, Eingabe-Prüfung, Papierprobe. Aufruf: LW_DATE=2026-12-06 node deutsch.js check.js
const els={};const mk=()=>({innerHTML:'',textContent:'',dataset:{},setAttribute(){},removeAttribute(){},value:''});
global.document={getElementById:id=>els[id]||(els[id]=mk()),querySelectorAll:()=>[],addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.window={scrollTo(){}};
eval(require('fs').readFileSync(process.argv[2],'utf8')+`
;let bad=0;const A=(c,m)=>{if(!c){bad++;if(bad<40)console.log('FEHLER',m)}};
// 1) Verbtabelle in sich stimmig
const D=SETS.deutsch.blocks;
// Stichproben gegen das Heft (Liste unregelmäßige Verben) und gegen bekannte Formen
const HEFT={beißen:['biss','hat','gebissen'],essen:['aß','hat','gegessen'],fahren:['fuhr','ist','gefahren'],fallen:['fiel','ist','gefallen'],finden:['fand','hat','gefunden'],fliegen:['flog','ist','geflogen'],gehen:['ging','ist','gegangen'],gießen:['goss','hat','gegossen'],schließen:['schloss','hat','geschlossen'],schreiben:['schrieb','hat','geschrieben'],schwimmen:['schwamm','ist','geschwommen'],sehen:['sah','hat','gesehen'],springen:['sprang','ist','gesprungen'],trinken:['trank','hat','getrunken'],vergessen:['vergaß','hat','vergessen'],werfen:['warf','hat','geworfen'],wissen:['wusste','hat','gewusst'],kommen:['kam','ist','gekommen'],lassen:['ließ','hat','gelassen'],laufen:['lief','ist','gelaufen'],lesen:['las','hat','gelesen'],lügen:['log','hat','gelogen'],messen:['maß','hat','gemessen'],nehmen:['nahm','hat','genommen'],reißen:['riss','hat','gerissen'],schießen:['schoss','hat','geschossen'],brennen:['brannte','hat','gebrannt']};
const VV=(()=>{const seen=[];for(let i=0;i<4000;i++){const t=Object.assign({},T.dt1.t,T.dt1.t.gen());seen.push(t)}return seen})();
// Formen über den Generator abgreifen: Tabelle enthält alle vier Zeitformen einer Person
const FORMS={};VV.forEach(t=>{const g=t.q.match(/Gegeben ist „([^“]+)“ in der (.+)\\.$/);const rows=[{label:g[2],show:g[1]}].concat(t.rows);const key=rows.map(r=>r.show).join(' | ');FORMS[key]=rows});
let nForms=0;for(const key in FORMS){const r=FORMS[key],by={};r.forEach(x=>by[x.label]=x.show);nForms++;
 const g=by['Gegenwart'].split(' '),v1=by['1. Vergangenheit'].split(' '),v2=by['2. Vergangenheit'].split(' '),z=by['Zukunft'].split(' ');
 A(g[0]===v1[0]&&g[0]===v2[0]&&g[0]===z[0],'Pronomen gleich '+key);
 const W={ich:'werde',du:'wirst',er:'wird',sie:'wird',es:'wird',wir:'werden',ihr:'werdet'};if(g[0]!=='sie')A(z[1]===W[g[0]],'werden-Form '+key);
 const H={ich:['habe','bin'],du:['hast','bist'],er:['hat','ist'],es:['hat','ist'],wir:['haben','sind'],ihr:['habt','seid']};if(H[g[0]])A(H[g[0]].includes(v2[1]),'Hilfsverb-Form '+key);
 const inf=z[2],h=HEFT[inf];if(h){const st=v2[2];A(st===h[2],'Partizip laut Heft '+key);if(['er','es'].includes(g[0])){A(v1[1]===h[0],'1. Verg. laut Heft '+key);A(v2[1]===h[1],'Hilfsverb laut Heft '+key)}}
 if(g[0]==='wir'||(g[0]==='sie'&&z[1]==='werden'))A(g[1]===inf,'wir/sie Gegenwart = Grundform '+key);
 if(g[0]==='du')A(/st$/.test(g[1])||/(ß|ss|s)t$/.test(g[1]),'du-Endung '+key);
 if(g[0]==='ihr')A(/t$/.test(g[1])&&/t$/.test(v1[1]),'ihr-Endung '+key)}
console.log('Tabellenzeilen geprüft:',nForms);
// 2) alle Generatoren vielfach: Felder, Eindeutigkeit, Lösung wird akzeptiert
useSet('deutsch');let n=0;const typ={};
for(let r=0;r<400;r++)D.forEach((b,bi)=>b.tasks.forEach((bt,ti)=>{cur=Object.assign({b:bi,i:ti},fresh());const t=curT();n++;typ[t.type]=(typ[t.type]||0)+1;
 A(t.tips&&t.tips.length===3&&t.explain&&t.lob&&t.q,'Felder '+t.id);A(!/NaN|undefined|null/.test(JSON.stringify(Object.assign({},t,{gen:0,near:0}))),'null/undefined '+t.id+' '+JSON.stringify(t).slice(0,300));
 if(t.type==='choice'){A(new Set(t.opts).size===t.opts.length,'doppelte Antwort '+t.id+' '+t.opts);A(t.a>=0&&t.a<t.opts.length,'a '+t.id)}
 if(t.type==='words'){A(new Set(t.words).size===t.words.length,'doppelte Wörter '+t.id);A(t.a.length===3,'3 richtige '+t.id)}
 if(t.type==='write'){t.rows.forEach(rw=>{A(rw.a.length&&rw.a.every(Boolean)&&inW(rw.a,rw.show),'Musterlösung akzeptiert '+t.id+' '+rw.show)});
  A(wBad(t,t.rows.map(rw=>rw.show)).length===0,'isOk Muster '+t.id);A(wBad(t,t.rows.map(rw=>rw.show.toUpperCase().charAt(0)+rw.show.slice(1)+'.')).length===0,'groß und Punkt egal '+t.id);
  A(wBad(t,t.rows.map(()=>'quatsch')).length===t.rows.length,'falsche Antwort abgelehnt '+t.id);
  t.rows.forEach((rw,k)=>{if(/ss|ß/.test(rw.show)){const sel=t.rows.map(x=>x.show);sel[k]=swapSs(rw.show);if(!inW(rw.a,sel[k])){A(wBad(t,sel).length===1,'ss/ß-Fehler wird erkannt '+t.id);const m=t.near(sel);A(m&&/ss oder ß/.test(m),'Hinweis ss/ß '+t.id+' '+m)}}})}
 if(r<3){view='ueben';render();if(t.type==='choice')cur.sel=t.a;else if(t.type==='words')cur.sel=t.a.slice();else if(t.type==='write')cur.sel=t.rows.map(x=>x.show);else if(t.type==='order')cur.sel=t.a.slice();if(t.type==='recall'){cur.revealed=true;cur.sel=t.items.map((_,k)=>k);selfcheck()}else check('s');A(cur.status==='right','lösbar '+t.id);render();A(!/undefined|NaN/.test(els.main.innerHTML),'render '+t.id)}}));
function swapSs(s){return s.replace(/ss/g,'\\u0001').replace(/ß/g,'ss').replace(/\\u0001/g,'ß')}
console.log('Deutsch-Varianten',n,JSON.stringify(typ));
// 3) Hinweise bei typischen Fehlern
{let t;for(let g=0;g<200;g++){t=Object.assign({},T.dw1.t,T.dw1.t.gen());if(t.rows[0].show.split(' ').length===2)break}const bare=t.rows[0].show.split(' ')[1];
 cur=Object.assign({b:T.dw1.bi,i:T.dw1.ti,inst:t},fresh());cur.sel=[bare];check('s');A(cur.status==='open'&&/Pronomen/.test(cur.msg),'ohne Pronomen: '+cur.msg)}
{let t,u;for(let g=0;g<500;g++){t=Object.assign({},T.ds2.t,T.ds2.t.gen());const m=t.q.match(/„(.+)“$/);if(m&&!/^(Letzte|Nächste|Im) /.test(m[1])&&!/^(Letzte|Nächste|Im) /.test(t.rows[0].show)){u=m[1];break}}
 const model=t.rows[0].show,first=model.split(' ')[0],old=u.split(' ')[0];const wrong=model.replace(first,old);
 cur=Object.assign({b:T.ds2.bi,i:T.ds2.ti,inst:t},fresh());cur.sel=[wrong];check('s');A(cur.status==='open'&&/Zeitangabe/.test(cur.msg),'alte Zeitangabe: '+wrong+' → '+cur.msg);
 cur=Object.assign({b:T.ds2.bi,i:T.ds2.ti,inst:t},fresh());cur.sel=[model.charAt(0).toLowerCase()+model.slice(1).replace(/\\.$/,'')];check('s');A(cur.status==='right','klein ohne Punkt ok')}
{const t=Object.assign({},T.dt1.t,T.dt1.t.gen());cur=Object.assign({b:T.dt1.bi,i:T.dt1.ti,inst:t},fresh());cur.sel=t.rows.map(r=>r.show);cur.sel[1]='falsch';check('s');A(cur.status==='open'&&cur.badRows.join()==='1'&&/Zeile/.test(cur.msg),'eine Zeile falsch')}
// Freie Satzumformung: andere Zeitangaben und Wortstellungen zählen, falsche Stellung nicht
{const capF=s=>s.charAt(0).toUpperCase()+s.slice(1);let t;for(let g=0;g<3000;g++){t=Object.assign({},T.ds2.t,T.ds2.t.gen());if(/in die Zukunft/.test(t.q)&&/^Morgen (werde|wirst|wird|werden|werdet) /.test(t.rows[0].show))break}
 const m=t.rows[0].show.replace(/\.$/,'').split(' ');const fin=m[1],sub=m[2]==='die'?'die Kinder':m[2],rest=m.slice(sub==='die Kinder'?4:3);const ok=x=>wBad(t,[x]).length===0;
 const S1=capF(sub)+' '+fin+' morgen '+rest.join(' ')+'.';A(ok(S1),'Zeitangabe hinter dem Verb: '+S1);
 A(ok('Nachher '+fin+' '+sub+' '+rest.join(' ')),'andere Zeitangabe nachher');A(ok('Heute Abend '+fin+' '+sub+' '+rest.join(' ')),'heute Abend');
 A(!ok(capF(sub)+' morgen '+fin+' '+rest.join(' ')),'Zeitangabe vor dem Verb abgelehnt');A(!ok('Gestern '+fin+' '+sub+' '+rest.join(' ')),'falsche Zeitstufe abgelehnt');
 A(!ok(capF(sub)+' '+fin+' '+rest.join(' ')+' morgen'),'Zeitangabe ganz hinten abgelehnt');}
{let t;for(let g=0;g<5000;g++){t=Object.assign({},T.ds2.t,T.ds2.t.gen());if(/in die Gegenwart/.test(t.q))break}const m=t.rows[0].show.replace(/[.]$/,'').split(' ');A(wBad(t,['Jeden Morgen '+m.slice(1).join(' ')]).length===0,'jeden Morgen akzeptiert: '+m.join(' '))}
{const t=Object.assign({},T.dt1.t,T.dt1.t.gen());const g=t.q.match(/„([^ ]+) /)[1];t.rows.forEach(r=>A(r.a.every(x=>x.split(' ')[0]===g),'Tabelle nur mit gegebenem Pronomen '+r.a))}
// Arbeitsblatt: genau die Fehler, die passiert sind, werden abgelehnt
const acc=(v,z,k)=>{for(let g=0;g<40000;g++){const t=Object.assign({},T.dm2.t,T.dm2.t.gen());if(t.q.includes('von „'+v+'“')&&t.q.includes(z)&&t.q.includes(k))return t}};
{const t=acc('beißen','1. Vergangenheit','1. Person Mehrzahl');A(t&&!inW(t.rows[0].a,'wir beißten')&&inW(t.rows[0].a,'wir bissen'),'wir bissen statt beißten')}
{const t=acc('sehen','1. Vergangenheit','1. Person Einzahl');A(t&&!inW(t.rows[0].a,'ich sahe')&&inW(t.rows[0].a,'ich sah'),'ich sah statt sahe')}
{const t=acc('finden','Gegenwart','1. Person Einzahl');A(t&&!inW(t.rows[0].a,'ich find')&&inW(t.rows[0].a,'ich finde'),'ich finde')}
{const t=acc('behalten','1. Vergangenheit','2. Person Einzahl');A(t&&inW(t.rows[0].a,'du behieltst')&&inW(t.rows[0].a,'du behieltest')&&!inW(t.rows[0].a,'du behielst'),'du behieltst')}
{const t=acc('laufen','1. Vergangenheit','3. Person Mehrzahl');A(t&&inW(t.rows[0].a,'sie liefen'),'sie liefen')}
{const t=acc('lügen','2. Vergangenheit','3. Person Mehrzahl');A(t&&inW(t.rows[0].a,'sie haben gelogen'),'sie haben gelogen')}
{const t=acc('brennen','Gegenwart','3. Person Einzahl');A(t&&inW(t.rows[0].a,'es brennt')&&!inW(t.rows[0].a,'es brannt'),'es brennt')}
{const t=acc('brennen','1. Vergangenheit','3. Person Einzahl');A(t&&inW(t.rows[0].a,'er brannte')&&inW(t.rows[0].a,'sie brannte')&&inW(t.rows[0].a,'es brannte'),'brennen er/sie/es')}
// 4) ss/ß-Wörter: Regel stimmt mit Laut überein
const SS=[];for(let i=0;i<3000;i++){const t=Object.assign({},T.dss3.t,T.dss3.t.gen());SS.push(t.explain)}
A(SS.every(e=>/kurz\\. Ein scharfes s nach einem kurzen Selbstlaut schreibst du ss|scharf, und (das .{1,2} davor ist lang|davor steht „(au|äu|ei|eu|ie)“)\\. Ein scharfes s nach einem langen|summt( das s)?\\. Dann schreibst du nur ein s/.test(e)),'Erklärungen ss/ß');
A(SS.every(e=>{const w=e.match(/heißt „([^“]+)“/)[1];return /ss/.test(w)?/kurz/.test(e):/ß/.test(w)?/lang|davor steht/.test(e):/summt/.test(e)}),'Regel passt zum Wort');
// 5) Generalprobe und Papier
const spec=GP_SPEC.deutsch;A(spec.every(g=>g.every(id=>T[id]&&T[id].set==='deutsch')),'GP-IDs');gpStart('deutsch');A(gp.slots.length===spec.length,'GP Slots');
gp.slots.forEach(sl=>{const t=sl.twin;sl.sel=t.type==='choice'?t.a:t.type==='words'||t.type==='order'?t.a.slice():t.type==='write'?t.rows.map(r=>r.show):null});gpSubmit();A(gp.end.pct===100,'GP alles richtig '+gp.end.pct);
for(let i=0;i<200;i++){const P=DEUTSCH.paper();A(P.tab.length===6&&P.sch.length===4&&P.erk.length===6&&P.umfs.length===3&&P.sw.length===16&&P.vw.length===6,'Papier vollständig '+JSON.stringify([P.tab.length,P.sch.length,P.erk.length,P.umfs.length,P.sw.length,P.vw.length]));A(new Set(P.erk.map(e=>e.z)).size===4,'alle 4 Zeitformen in Aufgabe 3');A(new Set(P.tab.map(r=>r.g)).size===4,'jede Spalte einmal gegeben');paperDD=P;paperSet='deutsch';const h=paperHTMLD();A(!/undefined|NaN|null/.test(h),'Papier-HTML')}
for(let i=0;i<30;i++){const P=DEUTSCH.paper();for(const m of ['probe','loes']){const b=pdfDeutsch(P,m),s=Buffer.from(b).toString('latin1');A(s.startsWith('%PDF-1.4')&&s.endsWith('%%EOF'),'PDF gültig');A(s.split('/Type /Page ').length-1===(m==='probe'?3:1),'PDF Seitenzahl '+m);A(!s.includes('undefined')&&!s.includes('NaN'),'PDF ohne undefined')}const txt=JSON.stringify(P);const bad=[...txt].filter(ch=>{const c=ch.charCodeAt(0);return c>126&&!PDFC[ch]});A(!bad.length,'PDF: alle Zeichen druckbar '+bad.join(''))}
// 6) Startseite und Merkzettel
view='heute';render();A(/Deutsch-Probe/.test(els.main.innerHTML),'Startseite zeigt Deutsch-Probe');view='probe';render();A(/Deutsch-Probe am Mittwoch, 9.12./.test(els.main.innerHTML)&&/data-act="paper" data-s="deutsch"/.test(els.main.innerHTML),'Proben-Trainer');
D.forEach(b=>A(merkOf(b.tasks[0].id),'Merkzettel-Karte für '+b.id));merkSet='deutsch';view='merk';render();A(/Merkzettel Deutsch/.test(els.main.innerHTML),'Merkzettel');
console.log(bad?'DEUTSCH FEHLER ('+bad+')':'DEUTSCH OK');if(bad)process.exit(1)`);
