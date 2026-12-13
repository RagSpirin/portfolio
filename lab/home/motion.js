// One interaction drives the light on the control, the glass behind it and the floating objects.
(() => {
  const root = document.documentElement;
  const lead = document.querySelector('#scene-lead');
  if (!root.classList.contains('folio') && !lead) return;
  const enabled = () => root.dataset.motion === 'on' && !document.hidden;
  const control = 'button:enabled, a[href], summary, [role="button"], .skc .sk, .model-ready';
  const choices = '.feature-option,.work-pick,.clip-link,.topic,.sk,.cv button,.pick,.review-step,.sl-steps button';
  const quiet = 'dialog,video[controls],[inert],.sl-motion,.motion-toggle,[aria-disabled="true"]';
  let tint = lead ? getComputedStyle(lead).getPropertyValue('--work-light').trim() : '#ed927d';
  addEventListener('folio:palette', e => { tint = e.detail.color; });

  // Only paint while there are live particles. Leave the 3D renderer on its own slower clock.
  const layer = document.createElement('canvas');
  layer.className = 'gesture-light';
  layer.setAttribute('aria-hidden', 'true');
  const ctx = layer.getContext('2d');
  if (!ctx) return;
  document.body.append(layer);
  let frame = 0, width = 0, height = 0, pending = null;
  const sparks = [], pulses = [];
  function request() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    pending = null;
    sparks.length = pulses.length = 0;
    ctx.clearRect(0, 0, width, height);
    layer.hidden = true;
    last = null;
  }
  function resize() {
    width = root.clientWidth;
    height = root.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.6, Math.sqrt(2800000 / Math.max(1, width * height)));
    layer.width = Math.ceil(width * ratio);
    layer.height = Math.ceil(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineCap = 'round';
  }
  function bloom(x, y, radius, color, opacity) {
    const light = ctx.createRadialGradient(x,y,0,x,y,radius);
    light.addColorStop(0, color);
    light.addColorStop(1, color + '00');
    ctx.globalAlpha = opacity;
    ctx.fillStyle = light;
    ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
  }
  function spark(x, y, angle, length, color, start, trail = false) {
    const size = (.8 + Math.random() * 1.35) * (trail ? .69 : 1);
    sparks.push({x,y,angle,length,size,color,start,
      life: (trail ? 320 : 600) + Math.random() * (trail ? 270 : 440),
      bend: (Math.random() - .5) * .85, trail});
    if (sparks.length > 84) sparks.shift();
  }
  function drawSpark(p, t) {
    const fade = (1-t) * (1-t*t);
    const angle = p.angle + t*p.bend;
    const length = p.length*(1-(1-t)**3);
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const x = p.x+dx*length, y = p.y+dy*length - 25*t*t;
    const r = p.size * (.6 + .4*fade);
    const tail = (p.trail ? 2 : 13) * (1-t)**4;
    bloom(x,y,r*5,p.color,fade*.48);
    ctx.globalAlpha = fade;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = r*1.22;
    ctx.beginPath(); ctx.moveTo(x-dx*tail,y-dy*tail); ctx.lineTo(x,y); ctx.stroke();
    ctx.fillStyle = '#faffff';
    ctx.beginPath(); ctx.arc(x,y,r*.74,0,Math.PI*2); ctx.fill();
    if (p.size > 1.82) {
      const ray = r * (1.2 + Math.sin(Math.PI*t)*2.5);
      ctx.lineWidth = .9;
      ctx.strokeStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(x-ray,y); ctx.lineTo(x+ray,y);
      ctx.moveTo(x,y-ray*1.55); ctx.lineTo(x,y+ray*1.55);
      ctx.stroke();
    }
  }
  function drawPulse(p, t) {
    const fade = (1-t)**2;
    const radius = 5 + p.span*(1-(1-t)**3);
    bloom(p.x,p.y,radius*1.5,p.color,.38*fade);
    ctx.globalAlpha = .72*fade;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1.6-t;
    ctx.beginPath(); ctx.arc(p.x,p.y,radius,0,2*Math.PI); ctx.stroke();
  }
  function paint(now) {
    frame = 0;
    if (!enabled() || document.querySelector('dialog[open]')) return reset();
    if (pending) {
      respond(pending, now);
      pending = null;
    }
    if (width !== root.clientWidth || height !== root.clientHeight) resize();
    layer.hidden = false;
    ctx.clearRect(0,0,width,height);
    ctx.globalCompositeOperation = 'lighter';
    function draw(items, render) {
      for (let i = items.length-1; i >= 0; i--) {
        const item = items[i], t = (now-item.start)/item.life;
        if (t >= 1) items.splice(i,1);
        else if (t >= 0) render(item,t);
      }
    }
    draw(pulses,drawPulse);
    draw(sparks,drawSpark);
    if (sparks.length || pulses.length) request();
    else layer.hidden = true;
  }
  function respond({el,x,y}, now) {
    // Read the new selection after its own click handler, including an arrow forwarding to a cover.
    const shelf = el.closest('.shelf') || el.closest('#media')?.querySelector('.shelf:not([hidden])');
    const hue = el.closest('.lead-work')?.style.getPropertyValue('--accent') ||
      shelf?.style.getPropertyValue('--scene-color') ||
      el.closest('#projects')?.style.getPropertyValue('--project-hue') || tint;
    const color = /^#[0-9a-f]{6}$/i.test(hue) ? hue : '#b8deff';
    dispatchEvent(new CustomEvent('folio:pulse',{detail:{x,y,color}}));
    const selected = el.matches(choices);
    const count = selected ? 22 : 12;
    const span = (selected ? 84 : 55) * (innerWidth < 680 ? .78 : 1);
    pulses.push({x,y,color,span,start:now,life:580});
    if (pulses.length > 3) pulses.shift();
    for (let i=0; i<count; i++) {
      const angle = 2*Math.PI*(i+Math.random()*.8)/count;
      spark(x,y,angle,span*(.4+Math.random()*.95),i%4 ? color : '#caf2ff',now+Math.random()*65);
    }
    if (selected && el.isConnected) {
      el.animate([{scale:'.965'},{scale:'1.025',offset:.42},{scale:'1'}],
        {duration:360,easing:'cubic-bezier(.23,.72,.33,1)'});
    }
  }
  function queue(el, event) {
    if (!enabled() || !el || el.closest(quiet) || (pending && !event.isTrusted)) return;
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height || box.bottom<0 || box.top>innerHeight) return;
    const pointer = event.detail > 0 && event.type === 'click';
    const x = pointer ? event.clientX : box.left + box.width/2;
    const y = pointer ? event.clientY : box.top + box.height/2;
    pending = {el,x,y};
    request();
  }
  // Capture before the section navigator or an arrow can consume / forward the click.
  addEventListener('click', e => queue(e.target.closest('.skc .sk') || e.target.closest(control),e), true);
  addEventListener('change', e => queue(e.target.closest('.compact-nav select'),e), true);
  addEventListener('keydown', e => {
    if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) queue(e.target.closest('.skc .sk'),e);
  }, true);

  // A few motes release from the brightest part of the cursor light as it moves.
  let last = null;
  layer.hidden = true;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.buttons || !enabled() ||
        e.target.closest('dialog,video,.play-reel,.project-screen,.sl-media')) { last=null; return; }
    const x = e.clientX, y = e.clientY, now = performance.now();
    if (last && (now-last.time < 24 || Math.hypot(x-last.x,y-last.y)<17)) return;
    if (last && now-last.time < 170) {
      spark(x,y,Math.random()*Math.PI*2,5+Math.random()*13,'#c8e7ff',now,true);
      request();
    }
    last = {x,y,time:now};
  }, {passive:true});
  root.addEventListener('pointerleave', () => { last=null; });
  document.addEventListener('visibilitychange',reset);
  addEventListener('folio:motion',reset);
  addEventListener('pagehide',reset);
})();
