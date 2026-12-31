const C = window.PIROMA || {}, $$ = q => document.querySelectorAll(q), ok = u => /^https:\/\//.test(u || '');
let t; const toast = m => { const e = document.getElementById('toast'); e.textContent = m; e.hidden = false; clearTimeout(t); t = setTimeout(() => e.hidden = true, 4000); };
// Each visitor gets the button for their own computer. Phones get the Windows link, as before.
const ua = navigator.userAgent, os = /Macintosh/.test(ua) && navigator.maxTouchPoints < 2 && ok(C.macUrl) ? 'mac' : /Linux/.test(ua) && !/Android/.test(ua) && ok(C.linuxUrl) ? 'linux' : 'windows', urls = { windows: C.downloadUrl, mac: C.macUrl, linux: C.linuxUrl };
for (const b of $$('[data-os]')) { b.hidden = !ok(urls[b.dataset.os]); const a = b.querySelector('a'); if (!b.hidden) a.href = urls[b.dataset.os]; }
for (const a of $$('[data-download]')) if (ok(urls[os])) { a.href = urls[os]; if (a.dataset.download === 'name') a.textContent = 'Download for ' + { windows: 'Windows', mac: 'Mac', linux: 'Linux' }[os]; } else if (a.closest('#download')) { a.textContent = 'Download coming soon'; a.setAttribute('aria-disabled', 'true'); a.onclick = e => e.preventDefault(); }
for (const b of $$('[data-price]')) b.textContent = C[b.dataset.price + 'Price'] || '';
// Buying: ask for the Roblox username, make an order message, then open the store. Nothing typed here is sent or saved by the site.
const dlg = document.getElementById('buy'), $ = id => document.getElementById(id); let plan;
const oldCopy = () => { getSelection().selectAllChildren($('order')); return document.execCommand('copy'); };
const order = async () => { let done = true; try { await navigator.clipboard.writeText($('order').textContent); } catch { done = oldCopy(); } $('copied').textContent = done ? 'Copied. Paste it in our Discord server.' : 'Select the message above and copy it, then paste it in our Discord server.'; };
for (const a of $$('[data-buy]')) { const u = C[a.dataset.buy + 'Store']; a.onclick = e => { if (!ok(u)) return toast('Message .c6s. on Discord to buy.'); e.preventDefault(); plan = a.dataset.buy === 'pro' ? 'Pro' : 'Ultra'; $('buyTitle').textContent = `Get Piroma ${plan} for ${C[a.dataset.buy + 'Price']}`; $('openStore').href = u; $('askName').hidden = false; $('orderStep').hidden = true; $('nameErr').textContent = ''; dlg.showModal(); $('robloxName').focus(); }; }
$('askName').onsubmit = e => {
  e.preventDefault(); const n = $('robloxName').value.trim().replace(/^@/, '');
  if (!/^[A-Za-z0-9_]{3,20}$/.test(n) || /^_|_$|_.*_/.test(n)) { $('nameErr').textContent = 'That is not a Roblox username. Use the name after the @ on your Roblox profile, not your display name.'; $('robloxName').focus(); return; }
  $('order').textContent = `I want to buy Piroma ${plan}. My Roblox username is ${n}`; $('askName').hidden = true; $('orderStep').hidden = false; $('openStore').focus(); order();
};
$('copyAgain').onclick = order; for (const b of $$('[data-close]')) b.onclick = () => dlg.close();
for (const b of $$('[data-copy]')) b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); toast('Copied. Paste it into Add Friend on Discord.'); } catch { toast('Discord username: ' + b.dataset.copy); } };

const siteName = window.PIROMA?.siteName || 'Piroma AI';
for (const e of document.querySelectorAll('[data-site]')) e.textContent = siteName;
if (siteName !== 'Piroma AI') document.title = siteName + ' | Piroma AI';
const made = document.getElementById('made'), words = made.textContent, from = n => { const w = n === 'octopus'; document.getElementById('source').hidden = w; made.textContent = w ? words : 'Made from this picture'; if (!w) document.getElementById('source').src = `assets/${n}.png`; };
// The 3D model at the top. The still picture stays if the browser cannot show 3D.
const canvas = document.getElementById('stage'), poster = document.getElementById('poster'), source = document.getElementById('source');
try {
  const [THREE, { GLTFLoader }, { RoomEnvironment }] = await Promise.all([import('three'), import('./vendor/loaders/GLTFLoader.js'), import('./vendor/environments/RoomEnvironment.js')]);
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio)); r.toneMapping = THREE.NeutralToneMapping;
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 50), hold = new THREE.Group(), sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(2, 3, 3); s.add(hold, sun); s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .8;
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }, watch = new ResizeObserver(size); watch.observe(canvas); size();
  const cache = {}, still = matchMedia('(prefers-reduced-motion:reduce)').matches; let spin = -.35, drag = null, last = 0, want;
  const show = async n => {
    want = n; from(n); for (const b of $$('[data-m]')) b.setAttribute('aria-pressed', b.dataset.m === n);
    const m = cache[n] ||= (await new GLTFLoader().loadAsync(`assets/${n}.glb`)).scene; if (want !== n) return;
    const box = new THREE.Box3().setFromObject(m), c = box.getCenter(new THREE.Vector3()); m.position.sub(c); hold.clear(); hold.add(m); const R = box.getSize(new THREE.Vector3()).length() / 2; cam.position.set(0, R * .75, R * 3.75); cam.lookAt(0, 0, 0); canvas.classList.add('on'); poster.hidden = true;
  };
  for (const b of $$('[data-m]')) b.onclick = () => show(b.dataset.m);
  canvas.onpointerdown = e => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); }; canvas.onpointermove = e => { if (drag !== null) { spin += (e.clientX - drag) * .01; drag = e.clientX; } }; canvas.onpointerup = canvas.onpointercancel = () => drag = null;
  r.setAnimationLoop(now => { if (!still && drag === null) spin += Math.min(.05, (now - last) / 1000) * .45; last = now; hold.rotation.y = spin; r.render(s, cam); });
  await show('octopus'); window.siteReady = true;
} catch (e) { console.warn('3D preview unavailable', e); for (const b of $$('[data-m]')) b.onclick = () => { poster.src = `assets/${b.dataset.m}-model.png`; from(b.dataset.m); for (const o of $$('[data-m]')) o.setAttribute('aria-pressed', o === b); }; }
