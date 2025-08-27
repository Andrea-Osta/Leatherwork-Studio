
(function(){
  const saved = localStorage.getItem('theme');
  if(saved) document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('themeToggle');
  if(btn){
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    btn.textContent = cur === 'dark' ? 'Светлая тема' : 'Тёмная тема';
    btn.addEventListener('click', ()=>{
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      btn.textContent = next === 'dark' ? 'Светлая тема' : 'Тёмная тема';
    });
  }
})();

// Lang
let CURRENT_LANG = localStorage.getItem('lang') || 'ru';
async function loadSiteLang(){
  const path = CURRENT_LANG==='en' ? 'site_en.json' : 'site_ru.json';
  try{ return await (await fetch(path,{cache:'no-store'})).json(); }catch{ return await (await fetch('site.json',{cache:'no-store'})).json(); }
}
document.addEventListener('click', (e)=>{
  if(e.target && e.target.id==='toggleLang'){
    CURRENT_LANG = CURRENT_LANG==='en' ? 'ru' : 'en';
    localStorage.setItem('lang', CURRENT_LANG);
    location.reload();
  }
});

function setMeta(name, content){ let m=document.querySelector(`meta[name="${name}"]`); if(!m){m=document.createElement('meta'); m.setAttribute('name',name); document.head.appendChild(m);} m.setAttribute('content',content); }
function setOG(p, c){ let m=document.querySelector(`meta[property="${p}"]`); if(!m){m=document.createElement('meta'); m.setAttribute('property',p); document.head.appendChild(m);} m.setAttribute('content',c); }
function addJSONLD(obj){ const s=document.createElement('script'); s.type='application/ld+json'; s.textContent=JSON.stringify(obj); document.head.appendChild(s); }

async function loadJSON(p){ const r = await fetch(p,{cache:'no-store'}); return await r.json(); }
function normalize(d){ if(Array.isArray(d))return d; if(d.items)return d.items; if(d.products)return d.products; return []; }

async function applySiteTexts(){
  try{
    const site = await loadSiteLang();
    const hero = document.querySelector('header.hero');
    if(hero && site.heroImage) hero.style.backgroundImage = `url('${site.heroImage}')`;
    const h1 = document.getElementById('heroTitle'); if(h1) h1.textContent = site.heroTitle || 'LEATHERWORK';
    const h2 = document.getElementById('heroSubtitle'); if(h2) h2.textContent = site.heroSubtitle || '';
    const about = document.getElementById('aboutText'); if(about) about.textContent = site.aboutText || '';
    const contacts = document.getElementById('contactsLinks');
    if(contacts) contacts.innerHTML = [
      site.contacts?.whatsapp ? `<a href="${site.contacts.whatsapp}">WhatsApp</a>` : '',
      site.contacts?.telegram ? `<a href="${site.contacts.telegram}">Telegram</a>` : '',
      site.contacts?.email ? `<a href="mailto:${site.contacts.email}">${site.contacts.email}</a>` : ''
    ].filter(Boolean).join(' · ');
  }catch(e){ console.warn('site.json not loaded', e); }
}

// Filters/Search
function onlyPublished(list){ const items = normalize(list); return items.filter(p=>p && p.published!==false); }
function fillCategories(items){
  const s = document.getElementById('categoryFilter'); if(!s) return;
  const cats = Array.from(new Set(items.map(p=>p.category).filter(Boolean))).sort();
  s.innerHTML = `<option value="">Все категории</option>` + cats.map(c=>`<option value="${c}">${c}</option>`).join('');
}
function applyFiltersTo(items){
  const q = (document.getElementById('searchInput')?.value||'').toLowerCase();
  const cat = document.getElementById('categoryFilter')?.value||'';
  const stock = document.getElementById('stockFilter')?.value||'';
  const min = parseInt(document.getElementById('priceMin')?.value||'0',10);
  const max = parseInt(document.getElementById('priceMax')?.value||'0',10);
  const sort = document.getElementById('sortSelect')?.value||'new';
  let res = items.filter(p=>(!q || (p.title||'').toLowerCase().includes(q)))
                 .filter(p=>(!cat || p.category===cat))
                 .filter(p=> stock==='' || (stock==='in'? p.inStock!==false : p.inStock===false))
                 .filter(p=> (isNaN(min) || p.price>=min) && (isNaN(max) || !max || p.price<=max));
  if(sort==='priceAsc') res.sort((a,b)=>a.price-b.price);
  if(sort==='priceDesc') res.sort((a,b)=>b.price-a.price);
  if(sort==='new') res.sort((a,b)=>(b.isNew?1:0)-(a.isNew?1:0));
  return res;
}
document.addEventListener('click', (e)=>{ if(e.target && e.target.id==='applyFilters'){ renderIndex(true); } });

async function renderIndex(refilter){
  const grid = document.getElementById('productsGrid');
  if(!grid) return;
  const data = await loadJSON('products.json');
  const items = onlyPublished(data);
  if(!refilter) fillCategories(items);
  const list = refilter ? applyFiltersTo(items) : items;
  grid.innerHTML = list.map(p=>`
    <article class="card">
      <div class="badges">
        ${(p.labels||[]).map(l=>`<span>${l}</span>`).join('')}
        ${p.discountPercent?`<span>SALE -${p.discountPercent}%</span>`:''}
        ${p.isNew?`<span>NEW</span>`:''}
      </div>
      <img loading="lazy" src="${p.image}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p class="price">${new Intl.NumberFormat('ru-RU').format(Math.round(p.price*(1-(p.discountPercent||0)/100)))} р.</p>
      <p><small class="muted">${p.inStock===false? 'Нет в наличии' : (p.short||'')}</small></p>
      <a class="btn" href="product.html?id=${encodeURIComponent(p.id)}">Смотреть</a>
    </article>
  `).join('');
}

async function renderPortfolio(){
  const g = document.getElementById('portfolioGrid'); if(!g) return;
  try{
    const data = await (await fetch('portfolio.json',{cache:'no-store'})).json();
    const items = (data.items||[]);
    g.innerHTML = items.map(x=>`<article class="card"><img loading="lazy" src="${x.image}" alt="${x.title}"><h3>${x.title}</h3></article>`).join('');
  }catch{}
}
async function renderReviews(){
  const list = document.getElementById('reviewsList'); if(!list) return;
  try{
    const data = await (await fetch('reviews.json',{cache:'no-store'})).json();
    list.innerHTML = (data.items||[]).map(r=>`
      <div class="card" style="text-align:left">
        <h3 style="margin:0 0 6px">${r.name}</h3>
        <p style="margin:0 0 6px">${'★'.repeat(r.rating||5)}</p>
        <p class="preview-muted">${r.text}</p>
        <small class="muted">${r.date||''}</small>
      </div>
    `).join('');
  }catch{}
}

async function renderProduct(){
  const holder = document.getElementById('productHolder');
  if(!holder) return;
  const id = new URLSearchParams(location.search).get('id');
  const data = await loadJSON('products.json');
  const items = normalize(data);
  const p = items.find(x=>x.id===id) || items[0];

  const mainImg = (p.gallery && p.gallery[0]) || p.image;
  const thumbs = (p.gallery && p.gallery.length ? p.gallery : [p.image]);

  holder.innerHTML = `
    <div class="container">
      <div class="grid" style="grid-template-columns: 1fr 1fr; gap: 28px;">
        <div class="gallery">
          <img id="mainImage" src="${mainImg}" alt="${p.title}" style="width:100%; border-radius:14px">
          <div class="thumbs">${thumbs.map((t,i)=>`<img src="${t}" data-src="${t}" class="${i===0?'active':''}">`).join('')}</div>
        </div>
        <div>
          <h2>${p.title}</h2>
          <p>${p.sku ? `<small class='muted'>Артикул: ${p.sku}</small>` : ''}</p>
          <p>${p.category ? `<small class='muted'>Категория: ${p.category}</small>` : ''}</p>
          <p>${p.inStock===false ? `<strong class='muted'>Нет в наличии</strong>` : ''}</p>
          <p>${p.description||p.short||''}</p>
          <ul>${(p.features||[]).map(f=>`<li>${f}</li>`).join('')}</ul>
          <p class="price" style="font-size:20px">${new Intl.NumberFormat('ru-RU').format(Math.round(p.price*(1-(p.discountPercent||0)/100)))} р.</p>
          <form id="orderForm" class="form">
            <input type="text" name="website" style="display:none" tabindex="-1" autocomplete="off">
            <fieldset><label>Ваше имя</label><input name="name" required></fieldset>
            <fieldset><label>Телефон или мессенджер</label><input name="contact" required></fieldset>
            <fieldset><label>Комментарий</label><textarea name="message" placeholder="Цвет, инициалы, адрес доставки..."></textarea></fieldset>
            <input type="hidden" name="productId" value="${p.id}">
            <button class="btn" type="submit">Заказать</button>
            <div id="formStatus" style="margin-top:10px"></div>
          </form>
        </div>
      </div>
    </div>
  `;

  // SEO
  document.title = `${p.title} — Leatherwork`;
  setMeta('description', (p.short||p.description||'') );
  setOG('og:title', p.title);
  setOG('og:description', (p.short||p.description||''));
  setOG('og:image', (p.gallery && p.gallery[0]) || p.image || '');
  addJSONLD({
    "@context":"https://schema.org",
    "@type":"Product",
    "name": p.title,
    "image": (p.gallery && p.gallery.length ? p.gallery : [p.image]).filter(Boolean),
    "description": p.description || p.short || "",
    "sku": p.sku || p.id,
    "brand": {"@type":"Brand","name":"Leatherwork"},
    "offers": {"@type":"Offer","priceCurrency":"RUB","price": String(p.price||0),"availability": p.inStock===false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock"}
  });

  // thumbs
  const main = document.getElementById('mainImage');
  document.querySelectorAll('.thumbs img').forEach(img=>{
    img.addEventListener('click', ()=>{
      document.querySelectorAll('.thumbs img').forEach(i=>i.classList.remove('active'));
      img.classList.add('active');
      main.src = img.dataset.src;
    });
  });

  // Order submit: Telegram + optional Formspree
  const form = document.getElementById('orderForm');
  const status = document.getElementById('formStatus');
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    status.textContent = 'Отправляем...';
    const fdAll = new FormData(form);
    if (fdAll.get('website')) { status.textContent='Ошибка отправки.'; return; }
    const payload = Object.fromEntries(fdAll.entries());
    const tasks = [];
    // Telegram
    tasks.push(fetch('/.netlify/functions/order', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) }).then(r=>r.ok));
    // Formspree (optional)
    if(window.FORMSPREE_ENDPOINT){
      const fd = new FormData(); Object.entries(payload).forEach(([k,v])=>fd.append(k,v));
      tasks.push(fetch(window.FORMSPREE_ENDPOINT, { method:'POST', headers:{'Accept':'application/json'}, body: fd }).then(r=>r.ok));
    }
    try{
      const res = await Promise.allSettled(tasks);
      const ok = res.some(x=>x.status==='fulfilled' && x.value);
      if(ok){ status.textContent='Заявка отправлена!'; form.reset(); }
      else{ status.textContent='Не удалось отправить. Напишите на почту или в Telegram.'; }
    }catch{ status.textContent='Сеть недоступна. Повторите позднее.'; }
  });
}

// Subscribe form
document.addEventListener('submit', async (e)=>{
  if(e.target && e.target.id==='subscribeForm'){
    e.preventDefault();
    const status = document.getElementById('subStatus');
    const fd = new FormData(e.target);
    if(fd.get('website')){ status.textContent='Ошибка отправки.'; return; }
    const ep = window.SUBSCRIBE_ENDPOINT || '';
    if(!ep){ status.textContent='Подписка временно недоступна'; return; }
    try{
      const r = await fetch(ep, { method:'POST', headers:{'Accept':'application/json'}, body: fd });
      status.textContent = r.ok ? 'Спасибо! Проверьте почту.' : 'Не удалось отправить.';
      if(r.ok) e.target.reset();
    }catch{ status.textContent='Сеть недоступна.'; }
  }
});

// Payment buttons
document.addEventListener('click', async (e)=>{
  if(e.target && e.target.closest('#payButtons')){
    const btn = e.target.closest('button[data-pay]'); if(!btn) return;
    const type = btn.dataset.pay;
    const id = new URLSearchParams(location.search).get('id')||'';
    const body = JSON.stringify({ productId:id });
    const map = { stripe:'create-checkout', yookassa:'yookassa', cp:'cloudpayments' };
    const fn = map[type]; if(!fn) return;
    btn.disabled=true;
    try{
      const r = await fetch('/.netlify/functions/'+fn, { method:'POST', headers:{'Content-Type':'application/json'}, body });
      if(!r.ok){ alert('Провайдер недоступен'); return; }
      const data = await r.json();
      if(data.url) location.href = data.url; else if(data.cpWidget){ alert('CloudPayments: подключите JS‑виджет на проде'); }
    }catch{ alert('Ошибка сети'); } finally{ btn.disabled=false; }
  }
});

// Delivery calc
document.addEventListener('submit', async (e)=>{
  if(e.target && e.target.id==='shipForm'){
    e.preventDefault();
    const st = document.getElementById('shipStatus');
    const fd = new FormData(e.target);
    const payload = Object.fromEntries(fd.entries());
    try{
      const r = await fetch('/.netlify/functions/delivery', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
      const data = await r.json();
      st.textContent = data.text || 'Не удалось рассчитать';
    }catch{ st.textContent='Сеть недоступна'; }
  }
});

applySiteTexts(); renderIndex(); renderProduct(); renderPortfolio(); renderReviews();
