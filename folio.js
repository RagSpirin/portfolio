(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];
  const html = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const aliases = {
    'work-cc':'project-curtaincall','work-pin':'project-pinball','work-go':'project-golem','work-axe':'analysis',
    'work-qa':'career','work-co':'career', skills:'capabilities', library:'interests', games:'games-title',
    films:'films-title', books:'books-title', 'play-library':'games-title', profile:'about'
  };
  const old = location.hash.slice(1);
  if (Object.hasOwn(aliases,old)) history.replaceState(history.state,'','#' + aliases[old]);

  const menu = $('.menu'), nav = $('#chapters'), toc = all('a',nav);
  function setMenu(active) {
    menu.setAttribute('aria-expanded',String(active));
    menu.setAttribute('aria-label',active?'목차 닫기':'목차 열기');
    nav.classList.toggle('open',active);
  }
  menu.addEventListener('click',() => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click',event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown',event => {
    if (event.key !== 'Escape') return;
    if (nav.classList.contains('open')) {setMenu(false); menu.focus();}
    if (frame.classList.contains('expanded')) toggleSize();
  });
  const targets = toc.map(a => $(a.hash));
  let scheduled = false;
  function markChapter() {
    scheduled = false;
    let index = 0;
    targets.forEach((target,i) => {
      if (target.getBoundingClientRect().top <= Math.min(220,innerHeight*.28)) index = i;
    });
    toc.forEach((a,i) => {
      if (i===index) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  function refresh() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(markChapter);
  }
  window.addEventListener('scroll',refresh,{passive:true});
  window.addEventListener('resize',refresh);
  window.addEventListener('load',refresh);
  new ResizeObserver(refresh).observe($('#main'));

  // Pause an autoplaying reel off screen without undoing a deliberate user pause.
  const frame = $('.footage'), reel = $('video',frame), play = $('.playback'), range = $('input',frame);
  const motion = $('.motion'), expand = $('.fullscreen');
  let onScreen = false, preference = null;
  function syncMotion() {
    const off = html.dataset.cpMotion === 'off';
    motion.title = off?'배경 움직임 켜기':'배경 움직임 끄기';
    motion.setAttribute('aria-label',motion.title);
  }
  function syncReel() {
    const wantsVideo = preference ?? (html.dataset.cpMotion !== 'off' && !navigator.connection?.saveData);
    if (onScreen && !document.hidden && wantsVideo && !$('dialog[open]')) reel.play().catch(() => {});
    else reel.pause();
  }
  syncMotion();
  motion.addEventListener('click',() => {
    html.dataset.cpMotion = html.dataset.cpMotion === 'off' ? 'on' : 'off';
    try {localStorage.setItem('jhr-motion',html.dataset.cpMotion);} catch {}
    syncMotion(); syncReel();
  });
  reduced.addEventListener('change',event => {
    html.dataset.cpMotion = event.matches ? 'off' : 'on';
    syncMotion(); syncReel();
  });
  document.addEventListener('visibilitychange',syncReel);
  new IntersectionObserver(([entry]) => {onScreen = entry.isIntersecting; syncReel();},{threshold:.08}).observe(reel);
  new MutationObserver(syncReel).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  const stamp = seconds => Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
  function elapsed() {
    if (!Number.isFinite(reel.duration) || !reel.duration) return;
    range.disabled = false;
    range.max = reel.duration;
    range.value = reel.currentTime;
    range.style.setProperty('--played', (100*reel.currentTime/reel.duration)+'%');
    $('.elapsed').textContent = stamp(reel.currentTime);
    $('.duration').textContent = stamp(Math.ceil(reel.duration));
    range.setAttribute('aria-valuetext',stamp(reel.currentTime)+' / '+stamp(Math.ceil(reel.duration)));
  }
  ['loadedmetadata','durationchange','timeupdate','seeked'].forEach(name => reel.addEventListener(name,elapsed));
  range.addEventListener('input',() => {reel.currentTime = Number(range.value); elapsed();});
  function showPlayState() {
    frame.classList.toggle('is-playing',!reel.paused);
    play.setAttribute('aria-label',reel.paused?'영상 재생':'영상 일시 정지');
  }
  ['play','pause'].forEach(name => reel.addEventListener(name,showPlayState));
  function togglePlay() {
    preference = reel.paused;
    if (preference) reel.play().catch(() => {reel.controls = true; $('.control-bar').hidden = true;});
    else reel.pause();
  }
  play.addEventListener('click',togglePlay);
  reel.addEventListener('click',() => {if(!reel.controls) togglePlay();});
  function labelSize() {
    expand.setAttribute('aria-label',document.fullscreenElement || frame.classList.contains('expanded')?'전체 화면 닫기':'전체 화면');
  }
  async function toggleSize() {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (frame.classList.contains('expanded')) frame.classList.remove('expanded');
    else {
      try {
        if (frame.requestFullscreen && document.fullscreenEnabled) await frame.requestFullscreen();
        else if (reel.webkitEnterFullscreen) reel.webkitEnterFullscreen();
        else frame.classList.add('expanded');
      } catch {frame.classList.add('expanded');}
    }
    labelSize();
  }
  document.addEventListener('fullscreenchange',labelSize);
  expand.addEventListener('click',toggleSize);
  reel.controls = false;
  $('.control-bar').hidden = false;
  function onError() {$('.clip-recovery').hidden = false; $('.control-bar').hidden = true;}
  reel.addEventListener('error',onError);
  if (reel.error) onError();
  elapsed();

  function openPanel(id) {
    const dialog = document.getElementById(id);
    dialog.showModal();
    const body = $('.panel-scroll',dialog);
    if (body) body.scrollTop = 0;
  }
  all('[data-show]').forEach(b => b.addEventListener('click',() => openPanel(b.dataset.show)));
  $('[data-award]').addEventListener('click',event => {event.preventDefault(); openPanel('award');});
  all('.panel').forEach(dialog => {
    dialog.addEventListener('click',event => {
      if (event.target.closest('a[href^="#"],[data-dismiss]')) dialog.close();
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close();
    });
  });

  // One shared viewer. Only the selected clip is loaded.
  const projects = [
    ['커튼콜','curtaincall',[
      ['외줄타기','m3-tightrope','첫 테스트에서 여섯 번을 시도했지만 한 번도 끝까지 가지 못했습니다. 본 공연 전에 조작을 연습할 리허설을 제안했습니다.','case-tightrope'],
      ['인간 대포','m3-cannon-catch','처음에는 한 명이 날아가는 동안 동료는 기다리기만 했습니다. 이제 지상에 남은 사람도 트램펄린을 옮겨 착지를 돕습니다.','case-cannon'],
      ['탈출로','m3-escape-cannon-conveyor-chase','공연에서 배운 동작을 탈출로에서 다시 쓰게 했습니다. 흩어진 팀원들이 마지막 작업장에서 만나도록 동선을 짰습니다.','case-route']
    ]],
    ['DOLL EYE PINBALL','pinball',[
      ['플레이 영상','gameplay','첫 번째 판에서 곰 인형 보스전까지 이어지는 플레이 영상입니다.','play'],
      ['부품 배치','place-brooch','효과를 발동할 수 있는 위치에 브로치를 장착하는 장면입니다.','parts'],
      ['세 번째 판','wave-three','앞서 익힌 장치에 태엽 대포와 장난감 북을 더했습니다.','boards'],
      ['보스전','teddy-boss','마지막 판에서는 곰 인형을 수리합니다.','boards']
    ]],
    ['G’olem','golem',[
      ['탐험 안내','village-concept','가까운 마을로 가는 길을 물어보는 화면 시안입니다.','interface'],
      ['초반 안내','first-steps-concept','게임을 처음 접한 사람이 다음 행동을 물어볼 수 있는 화면 시안입니다.','interface'],
      ['알림','flow-alert','진행을 방해하지 않도록 알림이 뜨는 위치를 정했습니다.','hints'],
      ['설문 결과','survey-priorities','설문 응답자 53명에게 게임 특화 AI 어시스트를 이용한다면 어떤 부분이 가장 중요한지 물었습니다. 복수 응답 문항입니다.','problem']
    ]]
  ];
  const scenes = $('#scenes'), choices = $('.scene-select',scenes),slot = $('.scene-slot',scenes);
  function clearScene() {
    const video = $('video',slot);
    if (video) {video.pause();video.removeAttribute('src');video.load();}
    slot.replaceChildren();
  }
  scenes.addEventListener('close',clearScene);
  all('[data-scenes]').forEach(opener => opener.addEventListener('click',() => {
    const [title,dir,items] = projects[opener.dataset.scenes];
    $('#scenes-heading').textContent = title;
    choices.replaceChildren();
    const choose = i => {
      clearScene();
      const [name,asset,description,hash] = items[i];
      const isVideo = dir==='curtaincall' || asset==='gameplay';
      const media = document.createElement(isVideo?'video':'img');
      const base = dir + (dir==='curtaincall'?'/assets/':'/');
      if (isVideo) {
        media.playsInline = true;
        media.controls = true;
        media.setAttribute('aria-label',title+' '+name);
        media.poster = base + ({'m3-tightrope':'m3-tightrope-duet','m3-escape-cannon-conveyor-chase':'m3-escape-cannon-wire-swing',gameplay:'wave-one'}[asset]||asset)+'.webp';
      } else media.alt = name+' · '+description;
      media.src = base+asset+(isVideo?'.mp4':'.webp');
      slot.append(media);
      if (isVideo) media.play().catch(()=>{});
      $('p',scenes).textContent = description;
      $('.textlink',scenes).href = dir+'/index.html#'+hash;
      all('button',choices).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    };
    items.forEach(([label],i) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.addEventListener('click',() => choose(i));
      choices.append(b);
    });
    openPanel('scenes');
    choose(0);
  }));
})();
