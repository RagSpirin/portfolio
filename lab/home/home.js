// lab/home: 펼치는 역량 줄, 고른 표지 크게, 구역 머리의 진행 막대
(() => {
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  // 주요 역량: 카드를 고르면 그 근거가 아래에 펼쳐진다
  const sks = $$('.skc .sk'), sps = $$('.skd .skp');
  // 고른 것을 양옆 장면에 알린다(시트의 그 줄, 캐릭터의 그 부분만 반응한다)
  const PK = window.__pk = {}, emit = d => { PK[d.sec] = d; dispatchEvent(new CustomEvent('pf:pick', {detail: d})); if (d.user) flash(d); };
  const tone = im => { try { const c = document.createElement('canvas'); c.width = c.height = 12; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 12, 12); const d = x.getImageData(0, 0, 12, 12).data; let r = 0, g = 0, b = 0, w = 0;
      for (let i = 0; i < d.length; i += 4) { const s = (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255 + .05; r += d[i] * s; g += d[i + 1] * s; b += d[i + 2] * s; w += s; }
      const k = 235 / (Math.max(r, g, b) / w || 1); return `rgb(${r / w * k | 0},${g / w * k | 0},${b / w * k | 0})`; } catch (e) { return ''; } };
  const picked = new Set([0]);
  const pick = (i, user) => { sks.forEach((c, k) => c.setAttribute('aria-pressed', k === i)); sps.forEach((p, k) => p.hidden = k !== i); picked.add(i); emit({sec: 'skills', i, el: sks[i], user}); };
  sks.forEach((c, i) => { c.onclick = () => pick(i, true); c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i, true); } }; });
  $$('.shelf').forEach(sh => {
    const pk = document.createElement('div'), im = document.createElement('img'), w = document.createElement('div');
    pk.className = 'pk'; im.className = 'bigc'; im.alt = ''; pk.append(im, w);
    $$('.note', sh).forEach(n => w.append(n)); sh.append(pk);
    const bs = $$('[data-i]', sh);
    const sid = sh.closest('.sec').id;
    const set = user => { const b = bs.find(x => x.getAttribute('aria-pressed') === 'true') || bs[0], bi = b.querySelector('img'); im.src = bi.src;
      const fire = () => { const color = tone(bi); if (sid === 'play' && color) document.documentElement.style.setProperty('--pc', color); emit({sec: sid, i: bs.indexOf(b), el: b, src: bi.currentSrc || bi.src, color, user}); };
      bi.complete && bi.naturalWidth ? fire() : bi.addEventListener('load', fire, {once: true}); };
    bs.forEach(b => b.addEventListener('click', () => setTimeout(() => set(true))));
    set(false);
  });
  // 캐릭터 시트: 읽은 항목이 능력치, 장비, 스킬, 지식으로 쌓인다
  const tx = q => $$(q).map(x => x.textContent.trim().split('(')[0]);
  const GR = [['skills', '능력치', 'bar', tx('#skills .sk h3')], ['career', '장비', 'slot', tx('#career .cr h3')], ['play', '스킬', 'chip', tx('#play .note .kd')], ['media', '지식', 'dot', tx('#media .note h3')]];
  const sheet = document.createElement('aside'); sheet.className = 'sheet'; sheet.setAttribute('aria-hidden', 'true');
  const recs = $$('#play .rec li'), mrec = $$('#media .rec li'), g = (el, q) => el && el.querySelector(q) ? el.querySelector(q).textContent.trim() : '';
  const SV = [['플레이 타임', g(recs[0], 'strong')], ['라이브러리', g(recs[0], 'span').replace('라이브러리 게임 ', '')], ['영화', g(mrec[0], 'strong')], ['시리즈', g(mrec[1], 'strong')]].filter(r => r[1]);
  sheet.innerHTML = '<p class="sn"><span>세이브 파일</span><b>???</b></p><dl class="sv">' + SV.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('') + '</dl>' + GR.map(([id, nm, ty, ls]) => `<section data-g="${id}"><h4>${nm}<em></em></h4><ul class="${ty}">` + ls.map(l => ty === 'bar' ? `<li><span>${l}</span><i><u></u></i></li>` : ty === 'dot' ? '<li></li>' : `<li>${l}</li>`).join('') + '</ul></section>').join('');
  document.body.append(sheet); const row = new Map(), sname = sheet.querySelector('.sn b');
  const SG = GR.map(([id]) => { const sec = document.getElementById(id), g = sheet.querySelector(`[data-g="${id}"]`), lis = $$('li', g), its = $$('.it', sec); return {sec, g, lis, em: g.querySelector('em'), its: () => $$('.it', sec)}; });
  const on0 = el => !!el && el.classList.contains('used');
  const sheetUp = () => { SG.forEach(G => { const its = G.its(); let k = 0; its.forEach((el, i) => { const on = el.classList.contains('used'); if (on) k++; if (G.lis[i]) { G.lis[i].classList.toggle('on', on); row.set(el, G.lis[i]); } });
      const gone = G.sec.classList.contains('gone'), id = G.sec.id, cur = PK[id] ? PK[id].i : -1;
      G.lis.forEach((li, i) => { li.classList.toggle('full', id === 'skills' && on0(its[i]) && (gone || picked.has(i))); li.classList.toggle('sel', id !== 'skills' && id !== 'career' && i === cur && on0(its[i])); }); G.g.classList.toggle('done', gone); G.g.classList.toggle('cur', !gone && k > 0); G.em.textContent = gone ? '완성' : k + ' / ' + its.length; });
    const end = !!document.querySelector('.fin.done'); if (sheet.classList.contains('end') !== end) { sheet.classList.toggle('end', end); sname.textContent = end ? document.querySelector('.hero h1').textContent : '???'; } };
  // 읽는 선을 지난 항목에서 양옆 장면으로 선이 한 번 뻗는다
  let armed = false; setTimeout(() => armed = true, 900);
  const wire = (ax, ay, el) => { const r = el.getBoundingClientRect(); if (!r.width) return; const bx = r.left + r.width / 2, by = r.top + r.height * .45, d = Math.hypot(bx - ax, by - ay), w = document.createElement('i');
    w.className = 'wire'; w.style.width = d + 'px'; const tf = `translate(${ax}px,${ay}px) rotate(${Math.atan2(by - ay, bx - ax)}rad)`; document.body.append(w);
    w.animate([{transform: tf + ' scaleX(0)', opacity: 1}, {transform: tf + ' scaleX(1)', opacity: 1, offset: .45}, {transform: tf + ' scaleX(1)', opacity: 0}], {duration: 850, easing: 'cubic-bezier(.3,.7,.2,1)'}).onfinish = () => w.remove(); };
  const flash = d => { if (!armed || !d.el) return; const li = row.get(d.el); if (!li || !document.documentElement.classList.contains('in')) return; const r = d.el.getBoundingClientRect(); wire(r.left + 4, r.top + r.height / 2, li);
    li.animate([{filter: 'brightness(2.2)'}, {filter: 'brightness(1)'}], {duration: 700}); };
  // 가리킨 자리로 빛이 따라온다
  $$('.sk,.cr>div,.cd').forEach(el => el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) / r.width * 100 + '%'); el.style.setProperty('--my', (e.clientY - r.top) / r.height * 100 + '%'); }, {passive: true}));
  const inn = () => document.documentElement.classList.toggle('in', scrollY > innerHeight * .4);
  // 사라진 구역의 빈 자리에 완성 문구
  const dn = document.createElement('p'); dn.className = 'dn'; document.body.append(dn); const gts = $$('.gate');
  const note = () => { let hit = null; gts.forEach(g => { const t = g.getBoundingClientRect().top; if (t > innerHeight * .14 && t < innerHeight * .5 && g.previousElementSibling.classList.contains('gone')) hit = [g, t]; });
    if (hit) { dn.textContent = hit[0].querySelector('b').textContent; dn.style.top = (52 + (hit[1] - 52) / 2) + 'px'; } dn.classList.toggle('on', !!hit); };
  const pgs = $$('.pg').map(p => ({sec: p.closest('.sec'), u: p.querySelector('u'), n: p.querySelector('span'), v: -1}));
  const up = () => pgs.forEach(g => {
    const its = $$('.it', g.sec), k = its.filter(x => x.classList.contains('used')).length;
    if (k !== g.v) { g.v = k; g.u.style.width = (its.length ? k / its.length * 100 : 0) + '%'; g.n.textContent = k + ' / ' + its.length; }
  });
  let t = 0;
  addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; up(); sheetUp(); inn(); note(); }); }, {passive: true});
  inn(); setTimeout(() => { up(); sheetUp(); }, 300); setInterval(() => { up(); sheetUp(); }, 600);
})();
