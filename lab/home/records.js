// Keep the live cover controls and comparison sliders. The published page supplies every review.
window.restoreRecords=({src,read,button,el,choose,$,all})=>{
  const shelves=all('.shelf'),media=$('#media .sh');
  const sources=['games','films','books'].map(type=>$('.medium-'+type,src));
  const titles=sources.map(s=>$('.medium-title',s).textContent);
  const stash=el('div','record-archive');
  stash.hidden=true;document.body.append(stash);
  const histories=sources.map(()=>el('div','record-history'));
  stash.append(...histories);
  const openRecord=i=>read(titles[i],[histories[i]],'history-page');
  $('#play .sh').append(button('플레이 이력',()=>openRecord(0)));
  const types=['play','film','book'];
  const locationFor=(i,k)=>types[i]+'-'+(k+1);
  function rememberRecord(i,k){
    const hash='#'+locationFor(i,k);
    if(location.hash!==hash)history.replaceState(history.state,'',hash);
  }
  const tabs=['영화','책'].map((title,k)=>{
    const shelf=shelves[k+1],count=all('.cv button',shelf).length;
    const tab=button(title+' '+count,()=>{selectShelf(k+1);rememberRecord(k+1,all('.cv button',shelf).findIndex(b=>b.getAttribute('aria-pressed')==='true'));},'pick');
    shelf.id=shelf.id||'record-shelf-'+k;
    tab.setAttribute('aria-controls',shelf.id);
    return tab;
  });
  const switcher=el('div','switcher');
  switcher.setAttribute('role','group');switcher.setAttribute('aria-label','감상 기록 종류');
  const record=button('영화 기록',()=>openRecord(shelves[1].hidden?2:1));
  switcher.append(...tabs);media.append(switcher,record);
  function selectShelf(i){
    if(i===0)return;
    choose(tabs,i-1);
    shelves[1].hidden=i!==1;shelves[2].hidden=i!==2;
    record.textContent=i===1?'영화 기록':'독서 기록';
  }

  // Put profile and library actions next to the figures even before the reader opens.
  function summary(i,source){
    const line=el('div','record-stats');
    if(i===0){
      const steam=$('.steam-profile',source).cloneNode(false);
      steam.append('Steam ',el('strong','',$('.steam-stats .record-total',source).textContent),
        ' · '+$('.steam-games strong',source).textContent);
      steam.setAttribute('aria-label',steam.textContent+' · 스팀 프로필 열기');
      line.append(steam);
      for(const device of all('.device-summary',source)){
        const wrap=el('span','device-summary');
        const b=$('[data-library]',device).cloneNode(false);
        const total=el('span','record-total');
        total.append(...$('.record-total',device).cloneNode(true).childNodes);
        b.append($('h3',device).textContent+' ',total);
        total.id='total-'+b.dataset.library;
        b.setAttribute('aria-describedby',total.id);
        wrap.append(b);line.append(wrap);
      }
    }else if(i===1){
      const watcha=$('.cinema-profile',source).cloneNode(false);
      watcha.append('왓챠피디아　'+all('.cinema-stats div',source).map(d=>
        $('dt',d).textContent+' '+$('dd',d).textContent).join(' · '));
      line.append(watcha);
    }
    return line;
  }

  function mountIntro(i,shelf,source,picks,covers){
    const history=histories[i],head=$('.medium-head',source);
    const name=$('h4',head).textContent,lead=$('.medium-lead',head).textContent;
    const section=shelf.closest('.sec'),idx=i===2?1:0;
    all('.mh',section)[idx].textContent=name;
    all('.lead',section)[idx].textContent=lead;
    const hint=el('div','hint');
    hint.append(el('strong','',name));
    const intro=el('div','record-intro');
    const opening=el('p','record-opening',lead.split(/(?<=\.)\s/)[0]);
    const more=button('이어 읽기',()=>openRecord(i),'record-more');
    more.setAttribute('aria-label',name+' 이어 읽기');
    more.setAttribute('aria-haspopup','dialog');
    opening.append(' ',more);intro.append(hint,opening);
    if(i!==2)intro.append(summary(i,source));
    shelf.prepend(intro);
    history.append(head);
    if(i===0){
      const scene=$('.steam-scene',source),img=$('img',scene);
      const enlarge=el('a','zm');enlarge.href=img.getAttribute('src');
      img.before(enlarge);enlarge.append(img);
      history.append($('.record-spread',source));
      document.body.append($('#play-library',source));
    }else if(i===1){
      const capture=$('.cinema-capture',source),popup=$('#watcha-profile-view',source);
      capture.removeAttribute('command');capture.removeAttribute('commandfor');
      capture.onclick=()=>popup.showModal();
      popup.onclick=e=>{if(e.target===popup)popup.close();};
      document.body.append(popup);
      history.append($('.cinema-record-body',source));
    }
    const list=el('div','record-index');
    picks.forEach((pick,k)=>{
      const b=button('',()=>{
        const dialog=list.closest('dialog');
        dialog.addEventListener('close',()=>{covers[k].click();covers[k].focus({preventScroll:true});},{once:true});
        dialog.close();
      },'index-entry');
      b.append($('.pick-cover img',pick).cloneNode(),el('span','',$('h5',pick).textContent),
        el('small','',$('.pick-by',pick)?.textContent||pick.dataset.aspect));
      list.append(b);
    });
    history.append($('.picks-head h4',source),list);
  }

  // Break a long reflection once, at a sentence boundary. Keep all original words.
  function reviewText(copy){
    const body=el('p','pick-note');
    const ends=copy.length>210?[...copy.matchAll(/(?<=다\.)\s+/g)].map(m=>m.index)
      .filter(n=>n>copy.length*.23&&n<copy.length*.77):[];
    const split=ends.sort((a,b)=>Math.abs(copy.length/2-a)-Math.abs(copy.length/2-b))[0];
    if(split)body.append(copy.slice(0,split),el('span','thought',copy.slice(split)));
    else body.textContent=copy;
    return body;
  }

  function restoreNote(note,pick){
    const {about,keys,aspect,shot,shotAlt}=pick.dataset;
    const old=all('.compare,a.proof-link',note);
    const title=$('h5',pick).textContent,by=$('.pick-by',pick);
    const keyline=el('p','ky');
    keyline.append(...keys.split('|').map(k=>el('span','',k)));
    const copy=$('.pick-note',pick).textContent;
    const body=el('p','nt');
    // The model viewer reads .take. Share an intact first sentence from the original.
    const opening=copy.split(/(?<=\.)\s/)[0];
    body.append(el('span','take',opening),copy.slice(opening.length));
    note.replaceChildren(el('p','kd',aspect),el('h3','',title));
    if(by)note.append(by.cloneNode(true));
    note.append(keyline,el('p','ab',about),body);
    const external=$('a.pick-top',pick);
    if(external){
      const link=external.cloneNode(false);link.className='record-source';
      link.textContent='작품 공식 사이트 ↗';note.append(link);
    }
    const skill=$('.pick-to',pick),example=$('.pick-case',pick);
    if(skill)note.append(skill.cloneNode(true));
    if(example)note.append(example.cloneNode(true));
    if(shot){
      const proof=el('a','zm record-shot'),frame=el('span',''),img=el('img','');
      proof.href=img.src=shot;img.alt=shotAlt;img.loading='lazy';
      frame.append(img);proof.append(frame,el('small','',shotAlt));note.append(proof);
    }
    note.append(...old);
    return {title,by,aspect,copy};
  }

  // Keep the small covers for navigation. The larger scene has its own
  // focal point, expressed as a percentage of the source photograph.
  const scenes={
    'cover-zelda-botw-full':{file:'zelda',color:'#83e6c9',x:50,y:50},
    'cover-undertale':{file:'undertale',color:'#ff727d',x:62,y:50},
    'cover-god-of-war-ragnarok':{file:'ragnarok',color:'#90d5ff',x:62,y:50},
    'cover-baldurs-gate-3':{file:'baldurs-gate',color:'#ffbd8a',x:20,y:50},
    'cover-borderlands-2':{file:'borderlands',color:'#ffc649',x:50,y:50},
    'cover-super-mario-galaxy':{file:'galaxy',color:'#87aaff',x:66,y:69,scale:164},
    'star-wars':{file:'star-wars',color:'#c1d4fc',x:55,y:50,scale:135},
    'breaking-bad':{file:'breaking-bad',color:'#e7cf83',x:49,y:50},
    'john-wick':{file:'john-wick',color:'#6ce0eb',x:50,y:35,scale:146},
    'the-brutalist':{file:'brutalist',color:'#ffba7b',x:51,y:46,scale:114},
    'game-of-thrones':{file:'thrones',color:'#c3cede',x:71,y:50,scale:110},
    'the-odyssey':{file:'odyssey',color:'#ffd5a0',x:72,y:50,scale:113}
  };
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const sceneOf=img=>scenes[new URL(img.src).pathname.split('/').pop().replace(/\.webp$/,'')];
  const sceneURL=scene=>'stills/'+scene.file+'.webp';

  function backdrop(shelf,review,pk,covers){
    // Preload on intent, including arrow navigation, without loading the whole
    // library on the first screen. A failed request still has a legible cover.
    const previews=covers.map(b=>{
      const cover=$('img',b),scene=sceneOf(cover);
      if(!scene)return null;
      const img=new Image();
      img.alt='';img.decoding='async';
      const load=()=>{if(!img.src)img.src=sceneURL(scene);return img;};
      b.addEventListener('pointerenter',load,{once:true});
      b.addEventListener('focus',load,{once:true});
      return {scene,cover,load};
    });
    let request=0;
    async function show(k){
      const id=++request,entry=previews[k];
      if(!entry){
        all('.review-art',review).forEach(node=>node.remove());
        shelf.style.removeProperty('--scene-color');
        delete review.dataset.scene;
        delete pk.dataset.scene;
        return;
      }
      const {scene,cover,load}=entry;
      shelf.style.setProperty('--scene-color',scene.color);
      review.dataset.scene=pk.dataset.scene=scene.file;
      const art=el('div','review-art');
      art.setAttribute('aria-hidden','true');
      art.dataset.scene=scene.file;
      for(const node of [art,pk]){
        node.style.setProperty('--scene-x',scene.x+'%');
        node.style.setProperty('--scene-y',scene.y+'%');
      }
      art.style.setProperty('--frame',(scene.scale||100)+'%');
      pk.style.setProperty('--scene-color',scene.color);
      pk.style.setProperty('--scene-image','url("'+sceneURL(scene)+'")');
      const img=load();
      try{
        await img.decode();
        art.append(img.cloneNode());
      }catch{
        art.classList.add('cover-fallback');
        art.append(cover.cloneNode());
      }
      // A slow download must never paint over a later selection.
      if(id!==request)return;
      const previous=$('.review-art:not(.leaving)',review);
      previous?.classList.add('leaving');
      review.insertBefore(art,$('.review-nav',review));
      // The ambient playback switch is independent of user-driven changes.
      // Even with reduced motion, a short dissolve avoids a flash between stills.
      if(previous){
        const duration=reduced.matches?200:440;
        const opacity=Number(getComputedStyle(previous).opacity);
        art.animate({opacity:[0,1]},{duration,easing:'ease-out'});
        const fade=previous.animate({opacity:[opacity,0]},{duration,easing:'ease-in-out',fill:'forwards'});
        fade.onfinish=()=>previous.remove();
      }
    }
    show.warm=k=>previews[k]?.load();
    return show;
  }

  shelves.forEach((s,i)=>{
    const source=sources[i],picks=all('.picks .pick',source);
    const pk=$('.pk',s),notes=all('.note',s),covers=all('.cv button',s);
    mountIntro(i,s,source,picks,covers);
    const entries=notes.map((n,k)=>restoreNote(n,picks[k]));
    const review=el('div','review');review.id='review-'+i;
    review.setAttribute('role','region');
    review.setAttribute('aria-label',['게임별 감상','영화와 시리즈 감상','독서 노트'][i]);
    const text=el('div','review-copy'),heading=el('div','review-title'),body=el('div','review-body');
    heading.setAttribute('aria-live','polite');heading.setAttribute('aria-atomic','true');

    // Leave both switches in place while the text changes. The covers are the single
    // selection path for the arrows, the swipe gesture and the 3D objects.
    const nav=el('div','review-nav'),position=el('span','review-position');
    const count=covers.length,kind=['게임','작품','책'][i];
    const scene=i===2?null:backdrop(s,review,pk,covers);
    let current,resize;
    const adjacent=delta=>(current+delta+count)%count;
    function step(delta){
      const b=button('',()=>covers[adjacent(delta)].click(),'review-step');
      if(scene)for(const event of ['pointerenter','focus'])b.addEventListener(event,()=>scene.warm(adjacent(delta)));
      b.setAttribute('aria-controls',review.id);
      b.setAttribute('aria-label',(delta<0?'이전 ':'다음 ')+kind);
      return b;
    }
    const prev=step(-1),next=step(1);
    nav.append(prev,position,next);
    nav.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
      const dest={ArrowLeft:adjacent(-1),ArrowRight:adjacent(1),Home:0,End:count-1}[e.key];
      if(!Number.isInteger(dest))return;
      e.preventDefault();covers[dest].click();
    });
    text.append(heading,body);review.append(nav,text);pk.before(review);
    function render(k){
      const note=notes[k],{title,by,aspect,copy}=entries[k];
      choose(covers,k);notes.forEach((n,j)=>n.hidden=j!==k);
      if(k===current)return;
      const changing=current!==undefined;
      const before=changing&&!reduced.matches?review.offsetHeight:0;
      resize?.cancel();
      const back=k===adjacent(-1)||(k<current&&k!==adjacent(1));
      review.style.setProperty('--slide',back?'-11px':'11px');
      current=k;
      prev.title=entries[adjacent(-1)].title;next.title=entries[adjacent(1)].title;
      position.replaceChildren(el('strong','',String(k+1)), ' / '+count);
      const column=cols=>((k%cols+.5)/cols*100)+'%';
      review.style.setProperty('--cover-x',column(count));
      review.style.setProperty('--cover-x-small',column(count/2));
      const original=$('img',covers[k]);
      scene?.(k);
      if(i===2)s.style.setProperty('--scene-color',['#f5c18c','#a5dbda','#fcc3a3','#c2b7fe','#f0d6a2','#a4b5ed','#fab7ba','#e8d2ac'][k]);
      const enlarged=$('.bigc',pk);
      enlarged.src=original.src;enlarged.alt=title+' 표지';
      heading.replaceChildren(el('h3','',title),el('b','overline',aspect));
      if(by)heading.append(el('span','review-author',by.textContent));
      const links=el('div','inline-actions');
      const meta=$('.compare',note)?'장면 비교 보기':i===2?'책 정보와 독서 노트':'작품 정보와 감상';
      const openNote=()=>read(title,[pk],'full-note');
      links.append(button(meta,openNote,'read-more open-meta'));
      if(i===2&&k===4)links.append(button('제가 쓴 QA 손노트',()=>all('#career .bio-link')[1].click()));
      const proof=$('a.proof-link',note);
      if(proof){
        const jump=proof.cloneNode(true),url=new URL(proof.href);
        const section=[
          {0:'case-route',2:'camera-timeline',5:'boards'},
          {3:'case-route'},
          {0:'rope-compare',5:'rope-findings'}
        ][i][k];
        if(section)url.hash=section;
        url.searchParams.set('from','island');
        url.searchParams.set('return',locationFor(i,k));
        jump.href=url.href;
        links.append(jump);
      }
      // Keep the live heading attached so only the new selection is announced.
      body.replaceChildren(reviewText(copy),links);
      if(changing&&reduced.matches)text.animate({opacity:[.32,1]},{duration:190,easing:'ease-out'});
      // Only animate between measured heights. Leave no inline height behind
      // when fonts, breakpoints, the reader or the active title change.
      if(before){
        const after=review.offsetHeight;
        if(before!==after)resize=review.animate(
          {height:[before+'px',after+'px'],overflow:['clip','clip']},
          {duration:340,easing:'cubic-bezier(.2,.72,.23,1)'}
        );
      }
    }
    covers.forEach((b,k)=>{
      b.dataset.record=locationFor(i,k);
      b.title=entries[k].title;b.setAttribute('aria-label',b.title);
      b.setAttribute('aria-controls',review.id);
      b.addEventListener('click',()=>{selectShelf(i);render(k);rememberRecord(i,k);});
    });
    render([2,3,0][i]);
  });
  selectShelf(1);
  // The library binds its controls at execution time, after both sets of buttons exist.
  const script=document.createElement('script');script.src='../../play-library.js';
  document.head.append(script);
  return hash=>{
    const match=/^#(play|film|book)-([1-8])$/.exec(hash);
    if(!match)return;
    const s=shelves[types.indexOf(match[1])],cover=all('.cv button',s)[match[2]-1];
    if(!cover)return;
    cover.click();
    return s.closest('.sec');
  };
};
