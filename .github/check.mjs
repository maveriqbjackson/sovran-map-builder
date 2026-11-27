/* Is there map work to do? (Cheap: two small files from the site's repo, no download of the map itself.)
   Mirrors the builder's own choice: a state in Mav's line that hasn't been built since he asked, or a built state
   older than 60 days. Prints "work" or "none". Skips while another build is running (started under 6 hours ago). */
const T = process.env.SOVRAN_TOKEN;
if (!T) { console.log('none'); console.error('No SOVRAN_TOKEN secret yet.'); process.exit(0); }
const get = async (p) => { const r = await fetch('https://api.github.com/repos/maveriqbjackson/sovran/contents/' + p + '?ref=main', { headers: { authorization: 'Bearer ' + T, accept: 'application/vnd.github.raw+json', 'user-agent': 'sovran-map-builder' } }); return r.ok ? r.json() : null; };
const [req, st] = await Promise.all([get('mapdata/requests.json'), get('mapdata/status.json')]);
const s = st || {}, t = (v) => Date.parse(v || '') || 0;
if (s.current && Date.now() - t(s.current.started) < 6 * 3600e3) { console.log('none'); console.error('A build is already running: ' + s.current.code); process.exit(0); }
const done = (c) => Math.max(t((s.builtAt || {})[c]), t((s.failedAt || {})[c]));
const pending = ((req && req.requests) || []).filter((r) => t(r.at) > done(r.code));
const stale = Object.entries(s.built || {}).filter(([, d]) => (Date.now() - t(d)) / 864e5 > 60);
console.log(pending.length || stale.length ? 'work' : 'none');
console.error(pending.length ? 'Waiting: ' + pending.map((r) => r.code).join(', ') : stale.length ? 'Old: ' + stale.map(([c]) => c).join(', ') : 'Nothing to build.');
