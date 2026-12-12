const progress=document.getElementById('progress');
window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+'%';},{passive:true});
document.getElementById('year').textContent=new Date().getFullYear();
const toggle=document.getElementById('menuToggle'),links=document.getElementById('navLinks');
toggle.addEventListener('click',()=>links.classList.toggle('open'));
links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>links.classList.remove('open')));
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.section-kicker,.section-title,.about-copy,.project-feature,.project-row,.skill-card,.timeline-item,.certs,.interest-cloud').forEach(el=>{el.classList.add('reveal');observer.observe(el)});
// cinematic scroll: the photo drifts and project frames widen as they arrive
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const bg=document.querySelector('.hero-bg'),scenes=[...document.querySelectorAll('.project-feature,.project-row')];
  const frame=()=>{
    bg.style.translate='0 '+Math.min(scrollY,innerHeight)*.3+'px';
    scenes.forEach(s=>{const p=Math.min(1,Math.max(0,(innerHeight-s.getBoundingClientRect().top)/(innerHeight*.6)));s.style.scale=0.9+0.1*p;});
  };
  addEventListener('scroll',frame,{passive:true});addEventListener('resize',frame);frame();
}

// theme switcher
const swatches=[...document.querySelectorAll('.themes button')],root=document.documentElement;
const paint=name=>{root.dataset.look=name;swatches.forEach(b=>b.setAttribute('aria-pressed',b.dataset.set===name));};
paint('daylight'); // every visit starts in Daylight
swatches.forEach(b=>b.addEventListener('click',()=>{
  if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches)return paint(b.dataset.set);
  const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,end=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  document.startViewTransition(()=>paint(b.dataset.set)).ready.then(()=>root.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${end}px at ${x}px ${y}px)`]},{duration:700,easing:'ease-in-out',pseudoElement:'::view-transition-new(root)'}));
}));

// split the big headings into letters so the animated themes can move them
document.querySelectorAll('.hero h1,.section-title').forEach(title=>{
  title.setAttribute('aria-label',title.textContent.replace(/\s+/g,' ').trim());
  let i=0;
  const walker=document.createTreeWalker(title,NodeFilter.SHOW_TEXT),nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(node=>{
    const parts=node.textContent.split(/(\s+)/).filter(Boolean).map(part=>{
      if(!part.trim())return document.createTextNode(part);
      const word=document.createElement('span');word.className='word';word.setAttribute('aria-hidden','true');
      for(const c of part){const s=document.createElement('span');s.className='ch';s.textContent=c;s.style.setProperty('--i',i++);word.append(s);}
      return word;
    });
    node.replaceWith(...parts);
  });
});
// on first load, wait for the cinema bars to open
document.documentElement.style.setProperty('--wait','1.1s');
setTimeout(()=>document.documentElement.style.removeProperty('--wait'),4000);

// monsoon theme: rain and lightning, drawn only while it is selected and on screen
(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const canvas=document.querySelector('.rain'),ctx=canvas.getContext('2d'),hero=canvas.parentElement;
  let drops=[],w=0,h=0,running=false,onScreen=true,next=0,flash=0,bolt=[];
  const resize=()=>{w=canvas.width=hero.clientWidth;h=canvas.height=hero.clientHeight;
    drops=Array.from({length:Math.round(w*h/5200)},()=>({x:Math.random()*(w+120),y:Math.random()*h,z:.35+Math.random()*.65}));};
  const strike=()=>{let x=w*(.55+Math.random()*.4),y=0;bolt=[[x,y]];while(y<h*.55){x+=(Math.random()-.5)*50;y+=18+Math.random()*30;bolt.push([x,y]);}flash=1;};
  const draw=t=>{
    if(!(running=onScreen&&document.documentElement.dataset.look==='monsoon'))return;
    if(w!==hero.clientWidth||h!==hero.clientHeight)resize();
    ctx.clearRect(0,0,w,h);
    ctx.lineCap='round';
    for(const d of drops){
      ctx.strokeStyle=`rgba(225,235,225,${d.z*.42})`;ctx.lineWidth=d.z*1.4;
      ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(d.x-d.z*7,d.y+d.z*30);ctx.stroke();
      d.x-=d.z*3.6;d.y+=d.z*16;
      if(d.y>h){d.y=-30;d.x=Math.random()*(w+120);}
    }
    if(!next)next=t+2600;
    if(t>next){strike();next=t+6000+Math.random()*4000;}
    if(flash>.02){
      ctx.fillStyle=`rgba(236,244,232,${flash*.28})`;ctx.fillRect(0,0,w,h);
      ctx.strokeStyle=`rgba(255,255,250,${flash})`;ctx.lineWidth=2;ctx.beginPath();
      bolt.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
      flash*=.88;
    }
    requestAnimationFrame(draw);
  };
  const start=()=>{if(!running){running=true;next=0;requestAnimationFrame(draw);}};
  new MutationObserver(start).observe(document.documentElement,{attributes:true,attributeFilter:['data-look']});
  new IntersectionObserver(([e])=>{onScreen=e.isIntersecting;if(onScreen)start();}).observe(hero);
  start();
})();
