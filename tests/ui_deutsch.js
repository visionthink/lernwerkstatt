// Deutsch-Probe 9.12. in der Oberfläche: Startseite, Selbst schreiben, Generalprobe, Übungsprobe auf Papier. Aufruf: LW_DATE=2026-12-06 node ui_deutsch.js ../index.html
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:820,height:1180}});const ok=(c,m)=>console.log((c?'OK   ':'FEHLER ')+m);const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').resolve(process.argv[2]||(__dirname+'/../index.html')));
ok(await p.evaluate(()=>S.set==='deutsch'),'Beim Start ist das Deutsch-Paket aktiv');
let t=await p.locator('#main').innerText();ok(/Deutsch-Probe/.test(t)&&!/Matheprobe/.test(t),'Startseite zeigt die Deutsch-Probe, die Matheprobe ist vorbei');
// Selbst schreiben: erst ohne Pronomen, dann mit ss/ß-Fehler, dann richtig
await p.evaluate(()=>{const bi=BLOCKS.findIndex(x=>x.id==='d05');cur=Object.assign({b:bi,i:0},fresh());view='ueben';render()});
if(await p.locator('text=Verstanden').count())await p.click('text=Verstanden');
let inp=p.locator('input.txt');ok(await inp.count()===1,'Ein Eingabefeld zum Schreiben');
const show=await p.evaluate(()=>curT().rows[0].show);const bare=show.split(' ').slice(1).join(' ');
ok(await p.locator('#confrow button').isDisabled(),'Prüfen gesperrt, solange nichts drinsteht');
await inp.fill(bare);ok(!(await p.locator('#confrow button').isDisabled()),'Prüfen geht nach dem Tippen');
await p.click('#confrow button');t=await p.locator('#main').innerText();ok(/Pronomen/.test(t),'Hinweis auf das fehlende Pronomen');
await p.locator('input.txt').fill(show.charAt(0).toUpperCase()+show.slice(1)+'.');await p.click('#confrow button');
ok(await p.evaluate(()=>cur.status==='right'),'Mit Pronomen, groß und mit Punkt: richtig');
// Tabelle: drei Felder, eine falsche Zeile wird rot
await p.evaluate(()=>{const bi=BLOCKS.findIndex(x=>x.id==='d08');S.blocks.push('d07');cur=Object.assign({b:bi,i:0},fresh());view='ueben';render()});
if(await p.locator('text=Verstanden').count())await p.click('text=Verstanden');
inp=p.locator('input.txt');ok(await inp.count()===3,'Tabelle hat drei Felder');
const rows=await p.evaluate(()=>curT().rows.map(r=>r.show));for(let k=0;k<3;k++)await inp.nth(k).fill(k===1?'falsch':rows[k]);await p.click('#confrow button');
ok(await p.locator('input.txt.bad').count()===1,'Nur die falsche Zeile ist rot');
const box=await inp.nth(0).boundingBox();ok(box&&box.width>150,'Feld ist breit genug ('+Math.round(box.width)+' px)');
await p.screenshot({path:'/tmp/ui_deutsch_tabelle.png',fullPage:true});
// Generalprobe
await p.evaluate(()=>{view='probe';cur=null;render()});ok(await p.locator('button[data-act="gpstart"][data-s="deutsch"]').count()===1,'Generalprobe-Knopf im Proben-Trainer');
await p.click('button[data-act="gpstart"][data-s="deutsch"]');
const wi=await p.evaluate(()=>gp.slots.findIndex(s=>s.twin.type==='write'));await p.evaluate(k=>{gp.i=k;render()},wi);
const ans=await p.evaluate(()=>gp.slots[gp.i].twin.rows.map(r=>r.show));const gi=p.locator('input.txt');for(let k=0;k<ans.length;k++)await gi.nth(k).fill(ans[k]);
await p.click('text=Weiter');await p.evaluate(k=>{gp.i=k;render()},wi);ok(await p.locator('input.txt').first().inputValue()===ans[0],'Antwort bleibt in der Generalprobe stehen');
ok(await p.evaluate(()=>isOk(gp.slots[gp.i].twin,gp.slots[gp.i].sel)),'Generalprobe wertet geschriebene Antwort als richtig');
await p.evaluate(()=>{gpSubmit();render()});ok(/geschätzte Note/.test(await p.locator('#main').innerText()),'Generalprobe auswertbar');
// Übungsprobe auf Papier
await p.evaluate(()=>{gp=null;view='probe';cur=null;render()});await p.click('button[data-act="paper"][data-s="deutsch"]');ok(await p.evaluate(()=>view==='paper'&&paperSet==='deutsch'),'Deutsch-Übungsprobe öffnet sich');
const q1=await p.locator('.ppage').first().innerText();await p.click('text=Neue Aufgaben');ok((await p.locator('.ppage').first().innerText())!==q1,'Neue Aufgaben erzeugt eine neue Probe');
await p.emulateMedia({media:'print'});
const pages=async m=>{let n=0;for(let i=0;i<6;i++){await p.evaluate(()=>{paperDD=DEUTSCH.paper();render()});await p.evaluate(m=>document.querySelector('.paper').setAttribute('data-print',m),m);const buf=await p.pdf({format:'A4',margin:{top:'12mm',bottom:'12mm',left:'14mm',right:'14mm'},printBackground:true});n=Math.max(n,(buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length)}return n};
ok(await pages('probe')===3,'PDF Probe hat genau 3 Seiten (6 Varianten)');ok(await pages('loes')===1,'PDF Lösungen hat genau 1 Seite');
await p.evaluate(()=>document.querySelector('.paper').setAttribute('data-print','probe'));
ok(await p.evaluate(()=>[...document.querySelectorAll('.ppage:not(.lpage) .pbl')].every(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>30&&parseFloat(c.borderBottomWidth)>0})),'Alle Antwortlinien sichtbar');
await p.emulateMedia({media:'screen'});await p.evaluate(()=>{paperPrint='probe';render()});await p.screenshot({path:'/tmp/ui_deutsch_papier.png',fullPage:true});
{await p.evaluate(()=>{view='paper';paperSet='deutsch';render()});const [dl]=await Promise.all([p.waitForEvent('download'),p.click('button[data-act="pdfsave"][data-m="probe"]')]);const fp=await dl.path();const buf=require('fs').readFileSync(fp).toString('latin1');ok(dl.suggestedFilename()==='Uebungsprobe Deutsch.pdf'&&buf.startsWith('%PDF')&&(buf.match(/\/Type \/Page /g)||[]).length===3,'PDF-Knopf lädt die Probe als PDF herunter (3 Seiten)');ok(/Downloads/.test(await p.locator('#main').innerText()),'Hinweis nach dem Speichern')}
// Merkzettel und Elternbereich
await p.evaluate(()=>{view='merk';merkSet='deutsch';render()});t=await p.locator('#main').innerText();ok(/ss oder ß/.test(t)&&/Präteritum/.test(t),'Merkzettel Deutsch');await p.screenshot({path:'/tmp/ui_deutsch_merk.png',fullPage:true});
await p.evaluate(()=>{pinOk=true;view='eltern';render()});ok(await p.locator('button[data-act="paper"][data-s="deutsch"]').count()===1&&await p.locator('button[data-act="merk"][data-s="deutsch"]').count()>=1,'Elternbereich: Übungsprobe und Merkzettel Deutsch');
{const av=await p.evaluate(()=>APP_VERSION);ok(/^v[0-9]+$/.test(av)&&(await p.locator('#main').innerText()).includes(av),'App-Version angezeigt ('+av+')')}
console.log('errors',errs);await b.close()})();
