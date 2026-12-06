// Feste Uhrzeit für die Tests: LW_DATE=2026-11-22 sh run.sh
// Node: ersetzt Date. Playwright: jede neue Seite bekommt dieselbe feste Zeit.
const D = process.env.LW_DATE;
if (D) {
  const fix = new Date(D + 'T15:00:00').getTime();
  const R = Date;
  const off = fix - R.now();
  class F extends R {
    constructor(...a) { if (a.length) super(...a); else super(R.now() + off); }
    static now() { return R.now() + off; }
  }
  global.Date = F;
  const init = 'const __R=Date,__o=' + fix + '-__R.now();class __F extends __R{constructor(...a){if(a.length)super(...a);else super(__R.now()+__o)}static now(){return __R.now()+__o}};Date=__F;';
  try {
    const pw = require(require.resolve('playwright', { paths: [__dirname, process.cwd()] }));
    const launch = pw.chromium.launch.bind(pw.chromium);
    pw.chromium.launch = async (...a) => {
      const b = await launch(...a);
      const np = b.newPage.bind(b);
      b.newPage = async (...o) => { const p = await np(...o); await p.addInitScript(init); return p; };
      return b;
    };
  } catch (e) { /* ohne Playwright nur Node-Zeit */ }
}
