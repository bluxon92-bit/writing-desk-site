/* Home page interactive product demos (Plot, Write, Edit, Track, Format, Mobile).
   Plain JavaScript, no dependencies. Only runs where a .hd demo exists on the page. */
(function () {
  if (!document.querySelector('.hd')) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* plotter */
(function(){
  const chs=[['CH 1','The Churchyard','A child alone among the graves is seized by an escaped convict.'],['CH 2','The Forge','Pip steals food and a file from the forge.'],['CH 3','The Marshes','Pip brings the convict his stolen supplies.'],['CH 8','Satis House','Pip is taken to the strange house where the clocks have stopped.'],['CH 9','The Lie','Pip invents wild tales about his visit.']];
  const threads=[['Main storyline','open'],['Satis House','open'],['The stolen pie','done']];
  let cards=[{id:1,t:'Pip meets the convict',x:'A child alone in the churchyard is seized by an escaped convict.',tg:'Seed',r:0,c:0,k:'t1'},{id:2,t:'Pip lies about Satis House',x:'He invents black velvet coaches and dogs eating veal cutlets.',tg:'Develop',r:0,c:4,k:'t1'},{id:3,t:"Summoned to Miss Havisham's",x:'Pip is taken to the strange house where the clocks have stopped.',tg:'Seed',r:1,c:3,k:'t2'},{id:4,t:'Estella mocks Pip',x:'She calls him a common labouring boy.',tg:'Develop',r:1,c:4,k:'t2'},{id:5,t:'The file and the pie',x:'Pip steals food and a file for the convict.',tg:'Seed',r:2,c:1,k:'t3'}];
  let view='timeline',drag=null;const mount=$('#plotMount');
  const cardHTML=c=>`<div class="card ${c.k}" draggable="true" data-id="${c.id}"><b>${c.t}</b><span class="x">${c.x}</span><span class="tg ${c.tg==='Develop'?'dv':''}">${c.tg}</span></div>`;
  function render(){
    let h='';
    if(view==='timeline'){
      h+='<div class="view"><div class="plot-head"><span>ALL THREADS</span><span>Drag cards between cells</span></div><div class="tl"><div></div>'+chs.map(c=>`<div class="chcard"><span class="c">${c[0]}</span><b>${c[1]}</b><span class="x">${c[2]}</span></div>`).join('');
      threads.forEach((t,r)=>{h+=`<div class="thread">${t[0]}<span class="st ${t[1]}">${t[1]==='open'?'OPEN':'RESOLVED'}</span></div>`;
        for(let c=0;c<5;c++){const k=cards.find(x=>x.r===r&&x.c===c);h+=`<div class="cell ${k?'has':''}" data-r="${r}" data-c="${c}">${k?cardHTML(k):''}</div>`}});
      h+='</div></div>';
    }else if(view==='board'){
      const acts=['ACT ONE','ACT TWO','ACT THREE'];const a=c=>c<2?0:c<4?1:2;
      h+='<div class="view"><div class="plot-head"><span>THREE-ACT STRUCTURE</span><span>Cards follow their chapter</span></div><div class="board">'+acts.map((n,i)=>`<div class="col"><h6>${n}</h6>${cards.filter(c=>a(c.c)===i).sort((p,q)=>p.c-q.c).map(c=>cardHTML(c)).join('')}</div>`).join('')+'</div></div>';
    }else{
      h+='<div class="view"><div class="plot-head"><span>OUTLINE</span><span></span></div><div class="outline">'+chs.map((c,i)=>`<div><b>${c[0]} · ${c[1]}</b>${cards.filter(k=>k.c===i).map(k=>`<span>• ${k.t}: ${k.x}</span>`).join('')||'<span style="opacity:.5">No scenes yet</span>'}</div>`).join('')+'</div></div>';
    }
    mount.innerHTML=h;
    $$('.card',mount).forEach(el=>{el.ondragstart=e=>{drag=+el.dataset.id;el.classList.add('dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',drag)};el.ondragend=()=>el.classList.remove('dragging')});
    $$('.cell',mount).forEach(el=>{el.ondragover=e=>{e.preventDefault();el.classList.add('over')};el.ondragleave=()=>el.classList.remove('over');
      el.ondrop=e=>{e.preventDefault();const k=cards.find(c=>c.id===drag);if(!k)return;const r=+el.dataset.r,c=+el.dataset.c;const o=cards.find(x=>x.r===r&&x.c===c&&x!==k);if(o){o.r=k.r;o.c=k.c}k.r=r;k.c=c;k.k='t'+(r+1);render()}});
  }
  $$('#plotSeg button').forEach(b=>b.onclick=()=>{view=b.dataset.v;$$('#plotSeg button').forEach(x=>x.classList.toggle('on',x===b));render()});
  render();
})();

/* write: sidebar tabs, pad cards, focus mode */
(function(){
  const w=$('#writeWin'),flow=$('#wFlow'),paper=$('#wPaper');
  $$('#sideTabs button').forEach(b=>b.onclick=()=>{$$('#sideTabs button').forEach(x=>x.classList.toggle('on',x===b));
    const pad=b.dataset.p==='pad';$('#side-ms').hidden=pad;$('#side-pad').hidden=!pad;const v=pad?$('#side-pad'):$('#side-ms');v.classList.remove('view');void v.offsetWidth;v.classList.add('view')});
  const pool=[{id:1,th:'Main storyline',t:'Pip meets the convict',tg:'Seed',k:'t1'},{id:2,th:'Main storyline',t:'Pip lies about Satis House',tg:'Develop',k:'t1'},{id:3,th:'Satis House',t:"Summoned to Miss Havisham's",tg:'Seed',k:'t2'},{id:4,th:'Satis House',t:'Estella mocks Pip',tg:'Develop',k:'t2'},{id:5,th:'The stolen pie',t:'The file and the pie',tg:'Seed',k:'t3'}];
  let pulled=[1],fresh=null;
  const pc=$('#padCards'),pm=$('#pullMenu');
  function renderPad(){
    pc.innerHTML=pulled.map(id=>{const c=pool.find(x=>x.id===id);return `<div class="pcard ${c.k} ${fresh===id?'new':''}"><small>${c.th}</small><b>${c.t}</b><span class="tg ${c.tg==='Develop'?'dv':''}">${c.tg}</span><button data-r="${id}" aria-label="Remove card">✕</button></div>`}).join('')||'<div class="pempty">No cards yet. Pull a scene from your Plotter.</div>';
    const rest=pool.filter(c=>!pulled.includes(c.id));
    pm.innerHTML=rest.length?'<h6>TIMELINE · THREADS</h6>'+rest.map(c=>`<button class="pm ${c.k}" data-a="${c.id}"><small>${c.th}</small>${c.t}</button>`).join(''):'<h6>All scenes pulled</h6>';
    $('#padCount').textContent=pulled.length;
    $$('[data-r]',pc).forEach(b=>b.onclick=()=>{pulled=pulled.filter(x=>x!==+b.dataset.r);fresh=null;renderPad()});
    $$('[data-a]',pm).forEach(b=>b.onclick=()=>{pulled.push(+b.dataset.a);fresh=+b.dataset.a;pm.classList.remove('open');renderPad()});
  }
  $('#pullBtn').onclick=()=>pm.classList.toggle('open');renderPad();
  // paragraph focus on hover
  $$('#wFlow p').forEach(p=>p.addEventListener('pointerenter',()=>{if(w.classList.contains('focus'))return;$$('#wFlow p').forEach(x=>x.classList.toggle('cur',x===p))}));
  // focus mode with typewriter scrolling
  const lines=["The shape of the letters on my father's, gave me an odd idea that he was a square, stout, dark man, with curly black hair.","From the character and turn of the inscription, “Also Georgiana Wife of the Above,” I drew a childish conclusion that my mother was freckled and sickly."];
  let timers=[],added=[];
  const T=(f,ms)=>timers.push(setTimeout(f,ms));
  function centre(){const a=flow.querySelector('p.cur');if(!a)return;const y=paper.clientHeight/2-(a.offsetTop+a.offsetHeight/2);flow.style.transform='translateY('+Math.min(0,y)+'px)'}
  function typeLine(i){
    if(i>=lines.length){T(reset,4200);return}
    const p=document.createElement('p');p.innerHTML='<span></span><i class="caret"></i>';flow.appendChild(p);added.push(p);
    $$('#wFlow p').forEach(x=>x.classList.toggle('cur',x===p));
    const sp=p.firstChild,tx=lines[i];let n=0;
    (function step(){if(n<=tx.length){sp.textContent=tx.slice(0,n++);centre();T(step,38+Math.random()*50)}else{p.querySelector('.caret').remove();T(()=>typeLine(i+1),1100)}})();
  }
  function reset(){stopFocus(true);startFocus()}
  function startFocus(){$$('#wFlow p').forEach(x=>x.classList.remove('cur'));T(()=>{typeLine(0)},900)}
  function stopFocus(keepMode){timers.forEach(clearTimeout);timers=[];added.forEach(p=>p.remove());added=[];flow.style.transform='';$$('#wFlow p').forEach((x,i)=>x.classList.toggle('cur',i===0))}
  function setFocus(on){w.classList.toggle('focus',on);$('[data-t=focus]').classList.toggle('on',on);on?startFocus():stopFocus()}
  $$('[data-t]').forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(t==='focus')return setFocus(!w.classList.contains('focus'));b.classList.toggle('on',w.classList.toggle(t))});
  $('#exitF').onclick=()=>setFocus(false);
})();

/* edit modes */
(function(){
  const body=$('#modeBody'),sp1=$('#sp1'),sp2=$('#sp2');
  const orig=[sp1.textContent,sp2.textContent],rev=['made him','I unreasonably took'];
  const bars=(a)=>a.map(([n,v])=>`<div class="bar"><span>${n}</span><i style="--w:${v*10}%"></i><span>${v}</span></div>`).join('');
  const views={
    line:()=>`<div class="sug" data-i="0"><small>Filter word</small>“${orig[0]}” → <b style="color:var(--green);font-weight:500">“${rev[0]}”</b><div class="btns"><button class="b-acc">Accept</button><button class="b-rej">Dismiss</button></div><div class="res">✓ Applied to your draft</div></div>
          <div class="sug" data-i="1"><small>Passive voice</small>“${orig[1]}” → <b style="color:var(--green);font-weight:500">“${rev[1]}”</b><div class="btns"><button class="b-acc">Accept</button><button class="b-rej">Dismiss</button></div><div class="res">✓ Applied to your draft</div></div>
          <div style="font-size:10px;color:var(--mute);line-height:1.5">You decide every change. Writing Desk never writes the prose for you.</div>`,
    beta:()=>`<div class="score"><div class="top"><span>Beta Reader</span><big>7<small style="font-size:11px;color:var(--mute)">/10</small></big></div>${bars([['Engagement',7],['Emotional impact',6],['Clarity of story',6],['Wanting to read on',7]])}</div>
          <div class="good"><h6>★ STRENGTHS</h6>✓ A distinct, memorable narrative voice<br>✓ Dry humour from the very first lines<br>✓ Character drawn through small, telling details<br>✓ A hook: a boy who invents his parents</div>`,
    dev:()=>`<div class="score"><div class="top"><span>Developmental</span><big style="font-size:13px">Chapter 1</big></div>${bars([['Pacing',7],['Stakes',8],['Scene purpose',6],['Hook',8]])}</div>
          <div class="sug"><small>Structure</small>The voice lands. Consider hinting at the story's central tension sooner, so the stakes build through the opening.</div>`,
    world:()=>`<div class="flag" style="border-left-color:var(--amber)"><b>Continuity note</b>Five little brothers are mentioned in Chapter 1. Check later references agree on the number.</div><div class="flag" style="border-left-color:var(--green)"><b>Name check</b>“Mrs. Joe Gargery” is Pip's sister. Used consistently so far.</div><div style="font-size:10px;color:var(--mute);line-height:1.5">Checked against your character, world and lore sheets.</div>`
  };
  const done=[false,false];
  function show(m){$$('#modes button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));body.innerHTML=views[m]();body.firstElementChild&&(body.classList.remove('view'),void body.offsetWidth,body.classList.add('view'));
    if(m==='line'){$$('.sug',body).forEach(s=>{const i=+s.dataset.i;if(done[i])s.classList.add('done');
      $('.b-acc',s).onclick=()=>{done[i]=true;[sp1,sp2][i].textContent=rev[i];[sp1,sp2][i].className='ins';s.classList.add('done')};
      $('.b-rej',s).onclick=()=>{s.style.display='none'}})}}
  $$('#modes button').forEach(b=>b.onclick=()=>show(b.dataset.m));show('line');
})();

/* track */
(function(){
  const body=$('#stBody');let goal=1000,tab='ov';const total=120000,done=114134,today=1420;
  const hist=[620,980,1250,0,1100,1500,900,1320,1040,760,1610,1180,1390,1420];
  const fmt=n=>n.toLocaleString('en-GB');
  function fin(){const d=Math.ceil((total-done)/goal),dt=new Date(2026,11,3+d);return dt.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
  function render(){
    if(tab==='ov'){
      const hit=today>=goal;
      body.innerHTML=`<div class="view"><div class="card2 streak"><svg class="flame" viewBox="0 0 24 24" fill="#E8A33D"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z"/></svg><div><div class="n countable" data-v="12">12</div><small>day streak</small></div><div class="r"><div class="n" style="font-size:22px;color:var(--ink-faint)">19</div><small>best streak</small></div></div>
      <div class="card2"><div style="font-size:10px;letter-spacing:.1em;color:var(--purple);font-weight:500">PROGRESS TO GOAL</div><div class="prog-top"><big class="countable" data-v="${done}">${fmt(done)}</big><span>of ${fmt(total)} words</span></div><div class="track"><i style="--w:${done/total*100}%"></i><u style="left:25%"></u><u style="left:50%"></u><u style="left:75%"></u></div><div class="ticks"><span>95% complete</span><span>${fmt(total-done)} words remaining</span></div></div>
      <div class="two"><div class="card2"><div class="lab">Words today</div><big>${fmt(today)} <small>/ ${fmt(goal)}</small></big><div class="ok ${hit?'':'no'}">${hit?'Goal reached ✓':fmt(goal-today)+' to go'}</div></div><div class="card2"><div class="lab">Finish by</div><big style="font-size:19px">${fin()}</big><div class="ok no">at ${fmt(goal)} words a day</div></div></div></div>`;
    }else if(tab==='hi'){
      const max=1800;
      body.innerHTML=`<div class="view"><div class="card2"><div style="font-size:10px;letter-spacing:.1em;color:var(--purple);font-weight:500">LAST 14 DAYS</div><div class="bars">${hist.map((v,i)=>`<div class="${v>=goal?'hit':''}" style="height:${Math.max(v/max*100,3)}%" data-t="${fmt(v)} words"></div>`).join('')}<span class="goalline" style="bottom:${goal/max*100}%"></span></div><div class="days">${hist.map((v,i)=>`<span>${(i+20)%30||30}</span>`).join('')}</div></div>
      <div class="card2" style="display:flex;justify-content:space-between;font-size:13px"><span>Days at goal</span><b style="font-weight:500;color:var(--purple)">${hist.filter(v=>v>=goal).length} of 14</b></div></div>`;
    }else{
      const ms=[['Quarter',.25],['Halfway',.5],['Three quarters',.75],['Done',1]];
      body.innerHTML=`<div class="view"><div class="card2"><div style="font-size:10px;letter-spacing:.1em;color:var(--purple);font-weight:500">DAILY GOAL</div><div style="display:flex;justify-content:space-between;align-items:baseline"><big style="font-family:var(--serif);font-size:30px">${fmt(goal)}</big><span style="font-size:11.5px;color:var(--ink-faint)">words a day</span></div><input class="slider" id="sl" type="range" min="250" max="2500" step="250" value="${goal}"><div class="chips" id="gc">${[500,1000,1500,2000].map(g=>`<button class="${g===goal?'on':''}" data-g="${g}">${fmt(g)}</button>`).join('')}</div></div>
      <div class="card2">${ms.map(([n,p])=>`<div class="ms ${done>=total*p?'done':''}"><div class="dot">${done>=total*p?'✓':''}</div>${n}<span>${fmt(Math.round(total*p))} words</span></div>`).join('')}</div></div>`;
      $('#sl').oninput=e=>{goal=+e.target.value;render()};$$('#gc button').forEach(b=>b.onclick=()=>{goal=+b.dataset.g;render()});
    }
  }
  $$('#stTabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.s;$$('#stTabs button').forEach(x=>x.classList.toggle('on',x===b));render()});render();
})();

/* format */
(function(){const bk=$('#bk');
  $$('#fmSide .fopt').forEach(b=>b.onclick=()=>{$$('#fmSide .fopt').forEach(x=>x.classList.toggle('on',x===b));bk.style.fontFamily=b.dataset.f});
  $$('#hs button').forEach(b=>b.onclick=()=>{$$('#hs button').forEach(x=>x.classList.toggle('on',x===b));bk.style.setProperty('--hs',b.dataset.h)});
  $$('#sbk button').forEach(b=>b.onclick=()=>{$$('#sbk button').forEach(x=>x.classList.toggle('on',x===b));$('#sbg').textContent=b.dataset.g});
  $('#drop').onclick=e=>{e.target.classList.toggle('on');bk.classList.toggle('nodrop',!e.target.classList.contains('on'))};
  $('#docx').onclick=e=>e.target.classList.toggle('on');
  $('#cont').onclick=()=>{const s=$('#stamp');s.textContent='✓ Book exported: '+$$('.exp.on').map(x=>x.textContent).join(' + ');s.classList.add('show');setTimeout(()=>s.classList.remove('show'),2600)};
})();

/* mobile */
(function(){
  const ed=$('#mEdit'),sync=$('#mSync'),cnt=$('#mCnt'),meta=$('#mMeta');let on=true,synced=false;
  function r(){ed.classList.toggle('off',!on);const n=on&&!synced?1:0;
    sync.innerHTML=synced&&on?'✓ Synced':'⇧ Sync'+(n?' <em id="mCnt">1</em>':'');sync.classList.toggle('done',synced&&on);
    meta.textContent=n?'1,432 words · saved on this phone · 1 waiting on your Mac':on?'1,432 words · edit sent to your Mac':'1,432 words · saved on this phone'}
  ed.onclick=()=>{on=!on;synced=false;r()};sync.onclick=()=>{if(on){synced=true;r()}};r();
  // notes
  const notes=[['Moby-Dick','Call me Ishmael. Some years ago, never mind how long precisely, having little or no money in my purse…','21:27'],['Pride and Prejudice','It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.','21:26'],['Jane Eyre','There was no possibility of taking a walk that day.','21:26'],['A Christmas Carol','Marley was dead: to begin with. There is no doubt whatever about that.','21:25'],['Opening lines','It was the best of times, it was the worst of times, it was the age of wisdom…','21:25']];
  const extra=[['Pride and Prejudice','Mr. Bennet replied that he had not.'],['Moby-Dick','Whenever it is a damp, drizzly November in my soul…'],['Emma','Emma Woodhouse, handsome, clever, and rich, with a comfortable home and happy disposition…']];
  let q='',n=0;const nl=$('#nList');
  function nr(){const f=notes.filter(x=>(x[0]+x[1]).toLowerCase().includes(q.toLowerCase()));
    nl.innerHTML=f.map((x,i)=>`<div class="nrow ${x[3]?'new':''}"><b>${x[0]}</b><time>${x[2]}</time><span>${x[1]}</span>${x[3]?'<em class="tg">Syncing…</em>':''}</div>`).join('')||'<div class="nrow"><span>No notes match.</span></div>'}
  $('#nSearch').oninput=e=>{q=e.target.value;nr()};
  $('#fab').onclick=()=>{if(n>=extra.length)return;const e=extra[n++];const row=[e[0],e[1],'Now',1];notes.unshift(row);nr();setTimeout(()=>{row[3]=0;row[2]='09:41';nr()},1400)};nr();
  // books
  const books=[['GREAT<br>EXPECTATIONS','Great Expectations','b1',1,'Charles Dickens'],['PRIDE AND<br>PREJUDICE','Pride and Prejudice','b2',1,'Jane Austen'],['MOBY-DICK','Moby-Dick','b3',1,'Herman Melville'],['JANE<br>EYRE','Jane Eyre','b4',0,'Charlotte Brontë'],['EMMA','Emma','b2',0,'Jane Austen'],['DRACULA','Dracula','b4',0,'Bram Stoker']];
  const g=$('#bGrid');
  function br(){g.innerHTML=books.map((b,i)=>`<div class="bk"><div class="cv ${b[2]}"><i>${b[0]}</i><small>${b[4].toUpperCase()}</small><span class="dots">⋮</span><button class="ck ${b[3]?'on':''}" data-i="${i}" aria-label="Toggle sync">${b[3]?'✓':''}</button></div><b>${b[1]}</b><span>${b[4]}</span></div>`).join('');
    $('#bCount').textContent=books.filter(b=>b[3]).length+' synced';$$('.ck',g).forEach(c=>c.onclick=()=>{books[+c.dataset.i][3]^=1;br()})}
  br();
})();


})();
