{
  // Mobile menu
  const btn = document.getElementById('menuBtn');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('span').textContent = open ? 'close' : 'menu';
  };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  document.getElementById('year').textContent = String(new Date().getFullYear());

  // Open now (Istanbul time)
  const hours = { 1: [480, 1080], 2: [480, 1080], 3: [480, 1080], 4: [480, 1080], 5: [480, 1080], 6: [630, 1020] };
  const kicker = document.getElementById('openNow');
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    const mins = Number(get('hour')) * 60 + Number(get('minute'));
    const h = hours[day];
    const fmt = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const open = h && mins >= h[0] && mins < h[1];
    const text = open ? 'Şu an açık · ' + fmt(h[1]) + "'e kadar" : 'Şu an kapalı · Sincan, Ankara';
    kicker.innerHTML = '<span class="dot' + (open ? ' on' : '') + '"></span> ';
    kicker.appendChild(document.createTextNode(text));
  } catch (e) { /* keep default text */ }

  // Audiogram
  const box = document.getElementById('audio');
  const freqs = ['250', '500', '1k', '2k', '4k', '8k'];
  const right = [20, 25, 35, 50, 65, 70];
  const left = [15, 25, 30, 45, 60, 75];
  const zones = [
    [-10, 25, 'Normal'], [25, 40, 'Hafif'], [40, 55, 'Orta'],
    [55, 70, 'Orta-ileri'], [70, 90, 'İleri'], [90, 120, 'Çok ileri']
  ];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let animated = false;

  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight;
    if (!W || !H) return;
    const narrow = W < 520;
    const m = { l: 40, r: narrow ? 10 : 84, t: 26, b: 8 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const x = (i) => m.l + (iw * i) / (freqs.length - 1);
    const y = (db) => m.t + (ih * (db + 10)) / 130;
    const anim = !animated && !reduce;
    let s = '';

    zones.forEach(([a, b, name], i) => {
      s += '<rect x="' + m.l + '" y="' + y(a) + '" width="' + iw + '" height="' + (y(b) - y(a)) + '" fill="' + (i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,0)') + '"/>';
      if (!narrow) s += '<text class="zone-l" x="' + (W - m.r + 10) + '" y="' + ((y(a) + y(b)) / 2 + 4) + '">' + name + '</text>';
    });
    for (let db = 0; db <= 120; db += 20) {
      s += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(db) + '" y2="' + y(db) + '" stroke="rgba(255,255,255,.12)"/>';
      s += '<text x="' + (m.l - 8) + '" y="' + (y(db) + 4) + '" text-anchor="end">' + db + '</text>';
    }
    freqs.forEach((f, i) => {
      s += '<line x1="' + x(i) + '" x2="' + x(i) + '" y1="' + m.t + '" y2="' + (H - m.b) + '" stroke="rgba(255,255,255,.12)"/>';
      s += '<text x="' + (i ? x(i) : x(i) + 2) + '" y="' + (m.t - 10) + '" text-anchor="' + (i ? 'middle' : 'start') + '">' + f + (i === freqs.length - 1 ? ' Hz' : '') + '</text>';
    });
    s += '<text x="' + (m.l - 8) + '" y="' + (m.t - 10) + '" text-anchor="end">dB</text>';

    const path = (arr) => arr.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
    const len = (arr) => arr.reduce((t, v, i) => i ? t + Math.hypot(x(i) - x(i - 1), y(v) - y(arr[i - 1])) : 0, 0);
    const curve = (arr, color) => '<path class="curve' + (anim ? ' draw' : '') + '" style="--len:' + Math.ceil(len(arr)) + '" stroke="' + color + '" d="' + path(arr) + '"/>';
    s += curve(left, 'var(--ear-l)') + curve(right, 'var(--ear-r)');

    const delay = (i) => (anim ? ' style="animation-delay:' + (0.4 + i * 0.22) + 's"' : '');
    const cls = anim ? ' class="mk"' : '';
    right.forEach((v, i) => {
      s += '<circle' + cls + delay(i) + ' cx="' + x(i) + '" cy="' + y(v) + '" r="6.5" fill="var(--navy-deep)" stroke="var(--ear-r)" stroke-width="2.5"/>';
    });
    left.forEach((v, i) => {
      const cx = x(i), cy = y(v), k = 5.5;
      s += '<path' + cls + delay(i) + ' d="M' + (cx - k) + ' ' + (cy - k) + 'L' + (cx + k) + ' ' + (cy + k) + 'M' + (cx + k) + ' ' + (cy - k) + 'L' + (cx - k) + ' ' + (cy + k) + '" stroke="var(--ear-l)" stroke-width="2.5" stroke-linecap="round"/>';
    });

    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Örnek odyogram">' + s + '</svg>';
    if (anim) setTimeout(() => { animated = true; }, 2200);
  };

  const audioObserver = new ResizeObserver(draw);
  audioObserver.observe(box);
}
