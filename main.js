(()=>{
const D=window.DATA,C=window.CONFIG||{},H=document.documentElement;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const inl=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<em>$1</em>');
const AR=/[\u0600-\u06FF]/;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const LAB={inicio:'inicio',sobre:'sobre mí',aleyas:'aleyas',resenas:'reseñas',musica:'música',cine:'cine y series',galeria:'galería',biblioteca:'biblioteca',capturas:'capturas',codigo:'código'};
const box=(t,h)=>`<section class="box">${t?`<h3 class="t">★ ${t}</h3>`:''}${h}</section>`;
const img=(f,t,c='')=>`<div class="card ${c}"><img class="z" src="${f}" alt="${esc(t)}" data-t="${esc(t)}" loading="lazy" data-want="${f}"><b>${esc(t)}</b></div>`;

// ---------- páginas ----------
const P={
inicio:()=>box('¿qué es «Aufhebung»?',`<img class="g pix fr" src="img/gifs/cat-pixel.gif" alt="gato pixelado sacando la lengua" width="120" height="120"><p class="lead">/ˈaʊfˌheːbʊŋ/ · sustantivo alemán · de <i>aufheben</i></p>
 <p>Una sola palabra que dice tres cosas a la vez, y que en español no cabe en una:</p>
 <div class="tri"><div><b>1 · anular</b>algo se cancela, se deroga: lo viejo ya no puede seguir como estaba.</div><div><b>2 · conservar</b>algo se guarda, se levanta del suelo para que no se pierda.</div><div><b>3 · elevar</b>algo sube a otro nivel: lo superado vive dentro de lo nuevo.</div></div>
 <p>Hegel la convirtió en el motor de la dialéctica: negar sin tirar a la basura, superar sin olvidar. Marx la heredó y la bajó a tierra, a las relaciones materiales. Yo la uso como excusa para este cuaderno: un lugar donde guardo lo que voy leyendo, escuchando, mirando y pensando… y lo voy superando cada tanto.</p><hr><p class="small">↖ el menú está a la izquierda. Las pelis y series viven ahí, en <a href="#/cine">cine y series</a>.</p>`),
sobre:()=>`<h2 class="pg">sobre mí</h2>`+box('',`<p>Me llamo <b>Owens</b>, soy colombiano y estudio geología en Yachay Tech (Ecuador). Por fuera de las clases investigo por mi cuenta economía política marxista, desde el materialismo dialéctico, y escribo sobre eso. También llevo <b>Loop</b>, un pequeño negocio de ropa de segunda mano.</p>
 <p>Me interesan las montañas como libros abiertos, la dialéctica, el western, la fe y la justicia, las cosas que envejecen bien y las que se rompen con estilo. Este cuaderno es la suma de todo eso.</p><img class="g fr" src="img/gifs/handshake-cat.gif" alt="gato negro con las manos arriba" width="150" loading="lazy"><p class="small">(texto provisional: edítalo en <code>main.js</code>, función <code>sobre</code>)</p>`),
aleyas:()=>`<h2 class="pg">10 aleyas del Corán</h2><p class="lead">las que me acompañan, con mi reseña de cada una</p>`+box('★ aleya del día',`<p class="ar" lang="ar" dir="rtl">﴿ ${AD.ar} ﴾</p><p class="ref">${esc(AD.ref)}</p>`)+D.ayat.map(a=>box(a.n+' · '+esc(a.t),`<p class="ar nm" lang="ar" dir="rtl">${a.ar_name} · ${a.ar_v}</p><p class="ar" lang="ar" dir="rtl">﴿ ${a.ar} ﴾</p><p class="ref">${esc(a.ref)}</p><p class="es">${esc(a.es)}</p><details class="rev"><summary>mi reseña</summary>${a.rev.map(r=>`<p>${inl(r)}</p>`).join('')}</details>`)).join(''),
resenas:()=>`<h2 class="pg">reseñas</h2><p class="lead">libros que leí, con cinco fragmentos subrayados y mi contraste</p>`+D.reviews.map(r=>box(esc(r.book),`<p><span class="tag">${esc(r.tag)}</span> ${esc(r.author)}</p>${r.head?`<p class="lead">${esc(r.head)}</p>`:''}<details class="rev"><summary>leer reseña</summary>${md(r.body)}</details>`)).join(''),
musica:()=>`<h2 class="pg">música</h2><p class="lead">mis playlists en YouTube</p>`+box('',D.playlists.map(p=>`<a class="pl" href="${esc(p.u)}" target="_blank" rel="noopener">▶ ${esc(p.n)}</a>`).join(''))+`<img class="g" src="img/gifs/miku-paint.gif" alt="Miku dibujada en Paint" width="300" loading="lazy">`,
cine:()=>{const f=x=>`<div class="film"><img class="z" src="${x.img}" alt="${esc(x.t)}" data-t="${esc(x.t)}"><div><h3>${esc(x.t)}</h3><p>${esc(x.d||FB[x.img]||'')}</p></div></div>`;return `<h2 class="pg">cine y series</h2>`+box('mis 5 películas',D.films.map(f).join(''))+box('mis 5 series',D.series.map(f).join(''))},
galeria:()=>`<h2 class="pg">galería</h2>`+box('pinturas',`<div class="grid">${D.paintings.map(p=>img(p.f,p.t,'land')).join('')}</div>`)+box('portadas clásicas',`<div class="grid">${D.posters.map(p=>img(p.f,p.t+' ('+p.y+')')).join('')}</div>`),
biblioteca:()=>{const cats=[...new Set(D.library.map(x=>x.c))];return `<h2 class="pg">biblioteca</h2>`+box('',`<p>Mi biblioteca vive en Google Drive.</p>${C.drive?`<a class="btn" href="${esc(C.drive)}" target="_blank" rel="noopener">abrir la biblioteca →</a>`:'<p class="small">(enlace pendiente: ponlo en <code>config.js</code> → <code>drive</code>)</p>'}`)+box('catálogo',`<input type="search" id="q" placeholder="buscar por autor o título…"><p id="chips"><button class="on" data-c="">todo (${D.library.length})</button> ${cats.map(c=>`<button data-c="${c}">${CAT[c]||c} (${D.library.filter(x=>x.c==c).length})</button>`).join(' ')}</p><ul class="lib" id="ll"></ul>`)},
capturas:()=>`<h2 class="pg">capturas</h2><p class="lead">pantallazos de Twitter/X que quiero conservar</p><img class="g" src="img/gifs/bubbles.gif" alt="globos de texto flotando" width="300" loading="lazy">`+box('',C.tweets&&C.tweets.length?`<div class="grid">${C.tweets.map(t=>img(t.f,t.t||'captura','land')).join('')}</div>`:`<p>Aún no hay capturas. Pon las imágenes en <code>img/tweets/</code> y añádelas a <code>config.js</code> → <code>tweets</code>.</p>`),
codigo:()=>`<h2 class="pg">código</h2><p class="lead">lo que subo a GitHub</p>`+box('',`<div id="repos">${(C.repos||[]).map(repo).join('')||'<p>Sin repos todavía: usa <code>config.js</code> → <code>gh</code> (tu usuario) o <code>repos</code>.</p>'}</div>`)
};
const CAT={Arts:'arte','Economy-politic':'economía política',Geology:'geología',Classics:'clásicos',Italian:'italiano',Islam:'islam',Hegel:'hegel',VA:'varios'};
const FB={'img/cine/in-the-mood-for-love.jpg':'Wong Kar-wai, Hong Kong 1962: dos vecinos, el deseo contenido, los pasillos estrechos y el rojo. Todo lo que no se dice.','img/cine/better-call-saul.jpg':'Ley, culpa y ambición en Albuquerque: la lenta caída de Jimmy McGill hasta volverse Saul Goodman.'};
const repo=r=>`<p><a href="${esc(r.u||r.html_url)}" target="_blank" rel="noopener"><b>${esc(r.n||r.name)}</b></a> <span class="tag">${esc(r.l||r.language||'código')}</span><br>${esc(r.d||r.description||'')}</p>`;
function md(lines){return lines.map(l=>l.replace(/\s+[\w\-.]+\.(txt|pdf)\s*$/,'')).map(l=>{
 if(/^-{3,}$/.test(l))return'';const t=l.replace(/^#+\s*/,'');
 if(/^Cinco fragmentos/i.test(t))return`<h4>${inl(t)}</h4>`;
 if(/^\**\d\.\s*[«"“]/.test(t))return`<h5>${inl(t.replace(/\*\*/g,''))}</h5>`;
 if(/^\*[^*].*\*$/.test(t)||(t.length<70&&/\b(p\.|pp\.|Chapter|Preface|Introduction|Section)|[§¶]/.test(t)))return`<p class="cite">${inl(t.replace(/^\*|\*$/g,''))}</p>`;
 if(/^\*\*.+\*\*$/.test(t))return`<p class="pull">${inl(t.replace(/\*\*/g,''))}</p>`;
 if(/^Mi contraste:/.test(t))return`<p class="c">${inl(t)}</p>`;
 return AR.test(t)?`<div lang="ar" dir="rtl">${esc(t)}</div>`:`<p>${inl(t)}</p>`}).join('')}

// ---------- después de pintar ----------
function after(k){
 if(k=='inicio')$$('.drag').forEach(el=>{let x,y,ox=0,oy=0;el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY;el.style.zIndex=9;el.dataset.m=0};
  el.onpointermove=e=>{if(!el.hasPointerCapture(e.pointerId))return;ox+=e.clientX-x;oy+=e.clientY-y;x=e.clientX;y=e.clientY;el.style.left=ox+'px';el.style.top=oy+'px';el.dataset.m=1};el.onpointerup=()=>{};});
 if(k=='biblioteca'){let c='',n=60;const L=D.library,q=$('#q');const draw=()=>{const s=q.value.toLowerCase(),r=L.filter(x=>(!c||x.c==c)&&x.n.toLowerCase().includes(s));
  $('#ll').innerHTML=r.slice(0,n).map(x=>`<li><em>${CAT[x.c]||x.c}</em><span>${esc(x.n.replace(/\.(pdf|epub|mobi|djvu)$/i,'').replace(/\s*\[(Author|Autor)[^\]]*\]/i,''))}</span></li>`).join('')+(r.length>n?`<li><button id="mas">+ ${r.length-n} más</button></li>`:'')+(r.length?'':'<li>nada por aquí…</li>');
  const m=$('#mas');if(m)m.onclick=()=>{n+=80;draw()}};
  q.oninput=()=>{n=60;draw()};$$('#chips button').forEach(b=>b.onclick=()=>{c=b.dataset.c;n=60;$$('#chips button').forEach(x=>x.classList.toggle('on',x==b));draw()});draw()}
 if(k=='codigo'&&C.gh)fetch('https://api.github.com/users/'+encodeURIComponent(C.gh)+'/repos?sort=updated&per_page=30').then(r=>r.json()).then(a=>{if(Array.isArray(a)&&a.length)$('#repos').innerHTML=a.filter(r=>!r.fork).map(repo).join('')}).catch(()=>{});
}
function go(){const k=(location.hash.replace(/^#\/?/,'')||'inicio'),p=P[k]?k:'inicio';$('#v').innerHTML=P[p]();$$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.k==p));after(p);scrollTo(0,0)}

// ---------- shell ----------
$('#nav').insertAdjacentHTML('beforeend',Object.keys(LAB).map(k=>`<a href="#/${k}" data-k="${k}">${LAB[k]}</a>`).join(''));
const day=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0))/864e5),AD=D.ayat[day%D.ayat.length];
// menú: las pelis y series viven en el menú
$('#nav a[data-k=cine]').insertAdjacentHTML('afterend',`<div class="sub">${[...D.films,...D.series].map(f=>`<a href="#/cine"><img src="${f.img}" alt="${esc(f.t)}" title="${esc(f.t)}"></a>`).join('')}</div>`);
const S=store.get('aufS',{});
const apply=()=>{['scan','static','marq','anim','bot'].forEach(k=>H.classList.toggle('no-'+k,S[k]===false));H.classList.toggle('chaos',S.chaos!==false)};
$$('input[data-k]').forEach(i=>{i.checked=S[i.dataset.k]!==false;i.onchange=()=>{S[i.dataset.k]=i.checked;store.set('aufS',S);apply()}});apply();
const v=store.get('aufV',0)+1;store.set('aufV',v);$('#vis').textContent=String(v).padStart(6,'0');$('#upd').textContent=C.actualizado||'';
// estática CRT
const cv=$('#st'),cx=cv.getContext('2d');cv.width=200;cv.height=120;
setInterval(()=>{if(H.classList.contains('no-static')||H.classList.contains('no-anim')||document.hidden)return;const m=cx.createImageData(200,120),d=m.data;for(let i=0;i<d.length;i+=4){d[i]=d[i+1]=d[i+2]=Math.random()*255;d[i+3]=255}cx.putImageData(m,0,0)},110);
// lightbox + imágenes que faltan
const lb=$('#lb');
document.addEventListener('click',e=>{const i=e.target.closest('img.z');if(i&&i.dataset.m!=='1'){lb.querySelector('img').src=i.src;lb.querySelector('p').textContent=i.dataset.t||'';lb.hidden=false}else if(e.target.closest('#lb'))lb.hidden=true});
document.addEventListener('keydown',e=>{if(e.key=='Escape')lb.hidden=true});
document.addEventListener('error',e=>{const i=e.target;if(i.tagName=='IMG'&&i.dataset.want){const d=document.createElement('div');d.className='ph';d.innerHTML='falta la imagen<br>'+esc(i.dataset.want);i.replaceWith(d)}},true);
// nextbot: persigue tu cursor, lentamente
const bot=$('#bot');let mx=innerWidth/2,my=innerHeight/2,bx=-120,by=innerHeight;
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY});
(function lp(){const on=H.classList.contains('chaos')&&!H.classList.contains('no-bot')&&!H.classList.contains('no-anim');bot.hidden=!on;
 if(on){const dx=mx-bx-42,dy=my-by-42,d=Math.hypot(dx,dy);if(d>50){bx+=dx/d*1.15;by+=dy/d*1.15}bot.style.transform=`translate(${bx}px,${by}px) scaleX(${dx<0?1:-1})`}requestAnimationFrame(lp)})();
// secreto: clic en el planeta
$('#earth').onclick=()=>{lb.querySelector('img').src='img/gifs/secret.gif';lb.querySelector('p').textContent='secretgifs for messenger 67 ✦ lo encontraste';lb.hidden=false};
addEventListener('hashchange',go);go();
})();
