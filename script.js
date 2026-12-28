/* ====== CONFIG: links CSV de cada aba ====== */
const CSV_URLS = {
  inicio:  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ6QflR93iZW68-D16QlTyZNGZzimz83XofgiWe4JvFRWPE1dPQi0H6wVQW1yCy-ubRI-xkN-CZWiS7/pub?gid=540799331&single=true&output=csv",
  sobre:   "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ6QflR93iZW68-D16QlTyZNGZzimz83XofgiWe4JvFRWPE1dPQi0H6wVQW1yCy-ubRI-xkN-CZWiS7/pub?gid=1554737554&single=true&output=csv",
  cardapio:"https://docs.google.com/spreadsheets/d/e/2PACX-1vQ6QflR93iZW68-D16QlTyZNGZzimz83XofgiWe4JvFRWPE1dPQi0H6wVQW1yCy-ubRI-xkN-CZWiS7/pub?gid=1728270825&single=true&output=csv",
  emporio: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ6QflR93iZW68-D16QlTyZNGZzimz83XofgiWe4JvFRWPE1dPQi0H6wVQW1yCy-ubRI-xkN-CZWiS7/pub?gid=0&single=true&output=csv",
  contato: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ6QflR93iZW68-D16QlTyZNGZzimz83XofgiWe4JvFRWPE1dPQi0H6wVQW1yCy-ubRI-xkN-CZWiS7/pub?gid=2038291047&single=true&output=csv"
};

/* ====== CSV parser robusto (suporta aspas e vírgulas) ====== */
function parseCSV(text){
  const rows=[]; let row=[], cur='', inQuotes=false;
  for(let i=0;i<text.length;i++){
    const c=text[i], next=text[i+1];
    if(c==='\"'){
      if(inQuotes && next==='\"'){ cur+='\"'; i++; }
      else { inQuotes=!inQuotes; }
    } else if(c===',' && !inQuotes){
      row.push(cur); cur='';
    } else if((c==='\n' || c==='\r') && !inQuotes){
      if(cur!=='' || row.length){ row.push(cur); rows.push(row); row=[]; cur=''; }
      // pular \r\n
      if(c==='\r' && next==='\n'){ i++; }
    } else {
      cur+=c;
    }
  }
  if(cur!=='' || row.length){ row.push(cur); rows.push(row); }
  // headers
  const headers = rows.shift().map(h => h.trim());
  return rows
    .filter(r => r.some(v => (v||'').trim()!=='')) // ignora linhas vazias
    .map(r => {
      const obj={};
      headers.forEach((h,idx)=> obj[h]= (r[idx]||'').trim());
      return obj;
    });
}

/* ====== Util ====== */
function br(s){ return (s||'').replace(/\n/g,'<br>'); }
function $(id){ return document.getElementById(id); }

/* ====== Loader genérico com debug ====== */
async function carregarCSV(url, pageKey, containerId, renderer){
  const el = $(containerId);
  if(!el){ console.error(`❌ container #${containerId} não encontrado`); return; }
  el.innerHTML = 'Carregando...';

  console.log(`🔎 [${pageKey}] Fetch →`, url);
  try{
    const res = await fetch(url, { cache: "no-store" });
    console.log(`✅ [${pageKey}] HTTP status:`, res.status);
    const text = await res.text();
    console.log(`📄 [${pageKey}] CSV (primeiros 300 chars):`, text.slice(0,300));
    const data = parseCSV(text);
    console.log(`🧾 [${pageKey}] Objetos parseados:`, data);
    renderer(data, el);
    console.log(`🎯 [${pageKey}] Render OK`);
  }catch(err){
    console.error(`💥 [${pageKey}] Erro no fetch/parse:`, err);
    el.innerHTML = 'Erro ao carregar dados.';
  }
}

/* ====== Renderers ====== */
function renderInicio(data, el){
  // Espera: Titulo | Texto | Imagem (várias linhas possíveis)
  if(!data.length){ el.innerHTML='<p>Nenhum conteúdo.</p>'; return; }
  el.innerHTML = data.map(d => `
    <div class="texto-bloco">
      ${d.Titulo ? `<h2>${br(d.Titulo)}</h2>`:''}
      ${d.Texto ? `<p>${br(d.Texto)}</p>`:''}
      ${d.Imagem ? `<img src="${d.Imagem}" alt="">`:''}
    </div>
  `).join('');
}
function renderSobre(data, el){
  if(!data.length){ el.innerHTML='<p>Nenhum conteúdo.</p>'; return; }
  el.innerHTML = data.map(d => `
    <div class="texto-bloco">
      ${d.Titulo ? `<h2>${br(d.Titulo)}</h2>`:''}
      ${d.Texto ? `<p>${br(d.Texto)}</p>`:''}
      ${d.Imagem ? `<img src="${d.Imagem}" alt="">`:''}
    </div>
  `).join('');
}
function renderCardapio(data, el){
  // Espera: Texto | Imagem
  if(!data.length){ el.innerHTML='<p>Nenhum item no cardápio.</p>'; return; }
  el.innerHTML = data.map(d => `
    <div class="cardapio-item">
      ${d.Texto ? `<p>${br(d.Texto)}</p>`:''}
      ${d.Imagem ? `<img src="${d.Imagem}" alt="">`:''}
    </div>
  `).join('');
}
function renderEmporio(data, el){
  // Espera colunas: Imagem | Nome | Descricao | Preco
  if(!data.length){ el.innerHTML='<p>Nenhum produto.</p>'; return; }
  el.classList.add('emporio-grid');
  el.innerHTML = data.map(d => `
    <div class="produto">
      ${d.Imagem ? `<img src="${d.Imagem}" alt="${d.Nome||''}">`:''}
      ${d.Nome ? `<h3>${br(d.Nome)}</h3>`:''}
      ${d.Descricao ? `<p>${br(d.Descricao)}</p>`:''}
      ${d.Preco ? `<p><strong>${br(d.Preco)}</strong></p>`:''}
    </div>
  `).join('');
}
function renderContato(data, el){
  // Espera: Titulo | Valor (várias linhas com infos)
  if(!data.length){ el.innerHTML='<p>—</p>'; return; }
  el.innerHTML = data.map(d => `
    <div class="texto-bloco">
      ${d.Titulo ? `<h3>${br(d.Titulo)}</h3>`:''}
      ${d.Valor ? `<p>${br(d.Valor)}</p>`:''}
    </div>
  `).join('');
}

/* ====== Bootstrap por página ====== */
document.addEventListener('DOMContentLoaded', () => {
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  console.log('📍 Página atual:', page);

  if(page==='index.html' || page===''){
    carregarCSV(CSV_URLS.inicio, 'inicio', 'content', renderInicio);
  } else if(page==='cardapio.html'){
    carregarCSV(CSV_URLS.cardapio, 'cardapio', 'content', renderCardapio);
  } else if(page==='emporio.html'){
    carregarCSV(CSV_URLS.emporio, 'emporio', 'content', renderEmporio);
  } else if(page==='contato.html'){
    carregarCSV(CSV_URLS.contato, 'contato', 'content', renderContato);
  }
});

/* ====== GTM: evento Contact em cliques de WhatsApp ====== */
document.addEventListener('click', function(e){
  const a = e.target.closest && e.target.closest('a[href*="wa.me"]');
  if(!a) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'whatsapp_click',
    link_url: a.href,
    link_text: (a.textContent || '').trim().slice(0, 80),
    page: location.pathname
  });
});

/* ====== GTM: eventos extras (Pedir agora, telefone, e-mail, formularios) ====== */
document.addEventListener('click', function(e){
  const a = e.target.closest && e.target.closest('a[href]');
  if(!a) return;
  const h = a.getAttribute('href') || '';
  let ev = null;
  if(h.indexOf('pedir.thewatermouse.com') > -1 || h.indexOf('pedir.melindaejulius.com.br') > -1) ev = 'pedir_agora_click';
  else if(h.indexOf('tel:') === 0) ev = 'phone_click';
  else if(h.indexOf('mailto:') === 0) ev = 'email_click';
  if(!ev) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: ev, link_url: a.href, page: location.pathname });
});
document.addEventListener('submit', function(e){
  const f = e.target;
  if(!f || f.tagName !== 'FORM') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: 'generate_lead', form_id: f.id || 'contato', page: location.pathname });
}, true);

/* ====== Cookies / LGPD: o GTM (GA4 + Meta Pixel) so carrega apos aceite ====== */
(function(){
  var KEY='mj_cookie_consent', GTM='GTM-PMT8HCLV';
  function loadGTM(){
    if(window.__gtmLoaded) return; window.__gtmLoaded=true;
    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
    var s=document.createElement('script'); s.async=true;
    s.src='https://www.googletagmanager.com/gtm.js?id='+GTM; document.head.appendChild(s);
  }
  function get(){ try{return localStorage.getItem(KEY);}catch(e){return null;} }
  function set(v){ try{localStorage.setItem(KEY,v);}catch(e){} }
  function close(){ var b=document.getElementById('cookie-banner'); if(b) b.remove(); }
  function open(){
    close();
    var b=document.createElement('div'); b.id='cookie-banner'; b.setAttribute('role','dialog'); b.setAttribute('aria-label','Aviso de cookies');
    b.innerHTML='<p>Usamos cookies para medir o uso do site e melhorar nossos anuncios. Veja a <a href="politica-privacidade.html">Politica de Privacidade</a>.</p><div class="cookie-actions"><button type="button" id="ck-no">Recusar</button><button type="button" id="ck-yes">Aceitar</button></div>';
    document.body.appendChild(b);
    document.getElementById('ck-yes').onclick=function(){ set('accepted'); loadGTM(); close(); };
    document.getElementById('ck-no').onclick=function(){ set('declined'); close(); };
  }
  window.mjCookies={open:open};
  document.addEventListener('DOMContentLoaded',function(){
    var fl=document.querySelector('.footer-links');
    if(fl){
      fl.insertAdjacentHTML('beforeend','<a href="politica-privacidade.html">Privacidade</a><a href="#" id="ck-manage">Cookies</a>');
      document.getElementById('ck-manage').onclick=function(e){e.preventDefault();open();};
    }
    var c=get();
    if(c==='accepted') loadGTM(); else if(c!=='declined') open();
  });
})();
