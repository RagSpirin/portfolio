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
  const tabs=['영화 6','책 8'].map((title,k)=>button(title,()=>selectShelf(k+1),'pick'));
  const switcher=el('div','switcher');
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

  shelves.forEach((s,i)=>{
    const source=sources[i],picks=all('.picks .pick',source);
    const pk=$('.pk',s),notes=all('.note',s),covers=all('.cv button',s);
    mountIntro(i,s,source,picks,covers);
    const entries=notes.map((n,k)=>restoreNote(n,picks[k]));
    const review=el('div','review');review.id='review-'+i;
    review.setAttribute('aria-live','polite');pk.before(review);
    function render(k){
      const note=notes[k],{title,by,aspect,copy}=entries[k];
      choose(covers,k);notes.forEach((n,j)=>n.hidden=j!==k);
      const original=$('img',covers[k]);
      const enlarged=$('.bigc',pk);
      enlarged.src=original.src;enlarged.alt=title+' 표지';
      const text=el('div','review-copy'),heading=el('div','review-title');
      heading.append(el('h3','',title),el('b','overline',aspect));
      if(by)heading.append(el('span','review-author',by.textContent));
      text.append(heading,reviewText(copy));
      const links=el('div','inline-actions');
      const meta=$('.compare',note)?'장면 비교 보기':i===2?'책 정보와 독서 노트':'작품 정보와 감상';
      const openNote=()=>read(title,[pk],'full-note');
      links.append(button(meta,openNote,'read-more open-meta'));
      if(i===2&&k===4)links.append(button('제가 쓴 QA 손노트',()=>all('#career .bio-link')[1].click()));
      const proof=$('a.proof-link',note);if(proof)links.append(proof.cloneNode(true));
      text.append(links);review.replaceChildren(text);
    }
    covers.forEach((b,k)=>{
      b.title=entries[k].title;b.setAttribute('aria-label',b.title);
      b.setAttribute('aria-controls',review.id);
      b.addEventListener('click',()=>{selectShelf(i);render(k);});
    });
    render([2,3,0][i]);
  });
  selectShelf(1);
  // The library binds its controls at execution time, after both sets of buttons exist.
  const script=document.createElement('script');script.src='../../play-library.js';
  document.head.append(script);
};
