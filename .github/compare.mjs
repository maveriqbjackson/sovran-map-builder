/* Compares a full-download build of one state (in ./sovran) with the copy on the live map (in /tmp/old). */
import fs from 'node:fs';
const code = process.argv[2], O = '/tmp/old', N = 'sovran/mapdata';
const rd = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const rings = rd('sovran/outlines/' + code + '.json') || [];
const inside = (lat, lon) => { let k = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) k = !k; } return k; };
function stats(dir) {
  const base = rd(dir + '/' + code + '.json'); if (!base) return null;
  let roads = (base.roads || []).length, named = 0, mb = 0, tiles = 0;
  for (const f of fs.readdirSync(dir)) {
    if (!f.startsWith(code + '-') && f !== code + '.json') continue;
    mb += fs.statSync(dir + '/' + f).size / 1048576;
    if (/-r\d+\.json$/.test(f)) roads += (rd(dir + '/' + f).roads || []).length;
    if (/-t\d+\.json$/.test(f)) { tiles++; roads += (rd(dir + '/' + f).roads || []).length; }
    if (/-s-[a-z0]\.json$/.test(f)) named += (rd(dir + '/' + f) || []).length;
  }
  const pts = base.pts || [], inPts = pts.filter((p) => inside(p[0], p[1]));
  return { built: base.built, source: base.source || 'overpass', devices: pts.length, devicesInsideState: inPts.length, plateReaders: inPts.filter((p) => p[2] === 0).length, cameras: inPts.filter((p) => p[2] === 1).length, roadSegments: roads, streetsInSearch: named, tiles, mb: +mb.toFixed(1) };
}
const r = { state: code, live: stats(O), fullDownload: stats(N) };
fs.writeFileSync('sovran/pbf-report-' + code + '.json', JSON.stringify(r, null, 2));
const rows = Object.keys(r.fullDownload || {}).map((k) => `| ${k} | ${(r.live || {})[k] ?? ''} | ${r.fullDownload[k]} |`).join('\n');
const md = `## ${code}: the live map vs a full-download build\n\n| | live map | full download |\n|---|---|---|\n${rows}\n`;
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
console.log(md);
