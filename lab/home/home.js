// lab/home: 펼치는 역량 줄, 고른 표지 크게, 구역 머리의 진행 막대
(() => {
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  // 주요 역량: 카드를 고르면 그 근거가 아래에 펼쳐진다
  const sks = $$('.skc .sk'), sps = $$('.skd .skp');
  const pick = i => { sks.forEach((c, k) => c.setAttribute('aria-pressed', k === i)); sps.forEach((p, k) => p.hidden = k !== i); };
  sks.forEach((c, i) => { c.onclick = () => pick(i); c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); } }; });
  $$('.shelf').forEach(sh => {
    const pk = document.createElement('div'), im = document.createElement('img'), w = document.createElement('div');
    pk.className = 'pk'; im.className = 'bigc'; im.alt = ''; pk.append(im, w);
    $$('.note', sh).forEach(n => w.append(n)); sh.append(pk);
    const bs = $$('[data-i]', sh);
    const set = () => { const b = bs.find(x => x.getAttribute('aria-pressed') === 'true') || bs[0]; im.src = b.querySelector('img').src; };
    bs.forEach(b => b.addEventListener('click', () => setTimeout(set)));
    set();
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
  const sheetUp = () => { SG.forEach(G => { const its = G.its(); let k = 0; its.forEach((el, i) => { const on = el.classList.contains('used'); if (on) k++; if (G.lis[i]) { G.lis[i].classList.toggle('on', on); row.set(el, G.lis[i]); } });
      const gone = G.sec.classList.contains('gone'); G.g.classList.toggle('done', gone); G.g.classList.toggle('cur', !gone && k > 0); G.em.textContent = gone ? '완성' : k + ' / ' + its.length; });
    const end = !!document.querySelector('.fin.done'); if (sheet.classList.contains('end') !== end) { sheet.classList.toggle('end', end); sname.textContent = end ? document.querySelector('.hero h1').textContent : '???'; } };
  // 읽는 선을 지난 항목에서 양옆 장면으로 선이 한 번 뻗는다
  const cr = document.getElementById('cc'); let armed = false; setTimeout(() => armed = true, 900);
  const wire = (ax, ay, el) => { const r = el.getBoundingClientRect(); if (!r.width) return; const bx = r.left + r.width / 2, by = r.top + r.height * .45, d = Math.hypot(bx - ax, by - ay), w = document.createElement('i');
    w.className = 'wire'; w.style.width = d + 'px'; const tf = `translate(${ax}px,${ay}px) rotate(${Math.atan2(by - ay, bx - ax)}rad)`; document.body.append(w);
    w.animate([{transform: tf + ' scaleX(0)', opacity: 1}, {transform: tf + ' scaleX(1)', opacity: 1, offset: .45}, {transform: tf + ' scaleX(1)', opacity: 0}], {duration: 850, easing: 'cubic-bezier(.3,.7,.2,1)'}).onfinish = () => w.remove(); };
  const seen = new WeakSet();
  const wires = () => $$('.it').forEach(el => { const on = el.classList.contains('used'); if (on && !seen.has(el)) { seen.add(el); if (armed) { const r = el.getBoundingClientRect(), y = Math.min(innerHeight * .6, Math.max(80, r.top + 26)); wire(r.left - 6, y, row.get(el) || sheet); wire(r.right + 6, y, cr); } } else if (!on) seen.delete(el); });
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
  addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; up(); sheetUp(); wires(); inn(); note(); }); }, {passive: true});
  inn(); setTimeout(() => { up(); wires(); }, 300); setInterval(() => { up(); sheetUp(); }, 600);
})();
