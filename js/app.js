let products=[], stores=[], activeCategory='Todos', selectedProduct=null, selectedStore=null;
const $=s=>document.querySelector(s);
const money=n=>new Intl.NumberFormat('pt-PT').format(Number(n)||0)+' CVE';
const walletKey='opticamedica_reservations';
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function getWallet(){try{return JSON.parse(localStorage.getItem(walletKey)||'[]')}catch{return []}}
function saveWallet(items){localStorage.setItem(walletKey,JSON.stringify(items))}
async function loadData(){try{const [p,l]=await Promise.all([fetch('data/produtos.json').then(r=>{if(!r.ok)throw Error();return r.json()}),fetch('data/lojas.json').then(r=>{if(!r.ok)throw Error();return r.json()})]);products=p;stores=l;renderProducts();initReveal()}catch(e){$('#produtos').innerHTML='<p class="loading">Não foi possível carregar o catálogo. Abra o projeto através de um servidor local.</p>';}}
function renderProducts(){
 const q=($('#search')?.value||'').toLowerCase();
 const list=products.filter(p=>(activeCategory==='Todos'||p.categoria===activeCategory)&&`${p.nome} ${p.marca} ${p.modelo} ${p.formato}`.toLowerCase().includes(q));
 $('#produtos').innerHTML=list.length?list.map((p,i)=>`<article class="product-card reveal" data-id="${escapeHTML(p.id)}" style="--reveal-delay:${(i%3)*80}ms"><div class="product-image"><img src="${escapeHTML(p.imagem)}" alt="${escapeHTML(p.nome)}" loading="lazy"><span class="product-tag">${escapeHTML(p.categoria)}</span><span class="image-view">Ver detalhes ↗</span></div><div class="product-info"><span class="product-meta">${escapeHTML(p.marca)} · ${escapeHTML(p.formato)}</span><h3>${escapeHTML(p.nome)}</h3><div class="product-bottom"><strong class="product-price">${money(p.preco)}</strong><span class="product-arrow">↗</span></div></div></article>`).join(''):'<p class="loading">Não encontramos modelos com esses critérios.</p>';
 document.querySelectorAll('.product-card').forEach(c=>c.addEventListener('click',()=>openProduct(c.dataset.id)));
 initReveal();
}
function openProduct(id){
 selectedProduct=products.find(p=>String(p.id)===String(id));if(!selectedProduct)return;
 const p=selectedProduct, available=stores.filter(s=>(p.lojas||[]).map(String).includes(String(s.id)));
 $('#modal-content').innerHTML=`<div class="modal-product-layout"><div class="modal-gallery"><img src="${escapeHTML(p.imagem)}" alt="${escapeHTML(p.nome)}"></div><div><span class="eyebrow">${escapeHTML(p.categoria).toUpperCase()} · ${escapeHTML(p.marca)}</span><h2>${escapeHTML(p.nome)}</h2><span class="product-meta">Modelo ${escapeHTML(p.modelo)}</span><h2 class="detail-price">${money(p.preco)}</h2><p>${escapeHTML(p.descricao)}</p><div class="detail-list"><span class="detail-pill">${escapeHTML(p.formato)}</span><span class="detail-pill">${escapeHTML(p.material)}</span>${(p.publico||[]).map(x=>`<span class="detail-pill">${escapeHTML(x)}</span>`).join('')}</div><h3 class="store-title">Onde encontrar este modelo</h3>${available.map(s=>`<div class="store-option"><strong>⌖ ${escapeHTML(s.nome)}</strong><small>${escapeHTML(s.endereco)}</small><small>${escapeHTML(s.horario||'')} · ${escapeHTML(s.telefone||'')}</small><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.endereco)}">Ver localização no mapa ↗</a><button class="btn-primary reserve-at-store" data-store="${escapeHTML(s.id)}">Reservar nesta loja →</button></div>`).join('')||'<p>Sem lojas associadas.</p>'}</div></div>`;
 $('#product-modal').classList.add('open');$('#product-modal').setAttribute('aria-hidden','false');
 document.querySelectorAll('.reserve-at-store').forEach(b=>b.addEventListener('click',()=>openReserve(b.dataset.store)));
}
function openReserve(storeId){
 selectedStore=stores.find(s=>String(s.id)===String(storeId));if(!selectedStore||!selectedProduct)return;
 $('#product-modal').classList.remove('open');
 $('#reserve-content').innerHTML=`<form class="reserve-form" id="reservation-form"><span class="eyebrow">RESERVA OPTICAMEDICA</span><h2>Reserve o seu modelo.</h2><p class="form-intro">${escapeHTML(selectedProduct.nome)} · ${escapeHTML(selectedStore.nome)}</p><div class="form-grid"><div class="field"><label for="customer-name">Nome completo *</label><input id="customer-name" name="name" required maxlength="90" autocomplete="name" placeholder="O seu nome completo"></div><div class="field"><label for="customer-phone">Número de telefone *</label><input id="customer-phone" name="phone" required type="tel" maxlength="25" autocomplete="tel" placeholder="+238 000 00 00"></div></div><div class="field"><label for="customer-address">Morada *</label><input id="customer-address" name="address" required maxlength="180" autocomplete="street-address" placeholder="A sua morada"></div><div class="field"><label for="customer-email">Email <span>(opcional)</span></label><input id="customer-email" name="email" type="email" maxlength="120" autocomplete="email" placeholder="nome@exemplo.com"></div><div class="selected-store-card"><b>Local de levantamento</b><strong>${escapeHTML(selectedStore.nome)}</strong><span>${escapeHTML(selectedStore.endereco)}</span><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedStore.endereco)}">Abrir localização no mapa ↗</a></div><p class="reservation-note">A reserva é válida durante 24 horas após a confirmação. Recomendamos reservar no próprio dia ou um dia antes da visita.</p><button class="btn-primary submit-reservation" type="submit">Confirmar reserva <span>→</span></button></form>`;
 $('#reserve-modal').classList.add('open');$('#reserve-modal').setAttribute('aria-hidden','false');
 $('#reservation-form').addEventListener('submit',createReservation);
}
function createReservation(e){
 e.preventDefault();const form=new FormData(e.currentTarget);
 const name=String(form.get('name')).trim(),phone=String(form.get('phone')).trim(),address=String(form.get('address')).trim(),email=String(form.get('email')).trim();
 if(!name||!phone||!address)return;
 const now=new Date(),expires=new Date(now.getTime()+24*60*60*1000);
 const token=crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`;
 const reservation={id:token,productId:selectedProduct.id,productName:selectedProduct.nome,productImage:selectedProduct.imagem,storeId:selectedStore.id,storeName:selectedStore.nome,storeAddress:selectedStore.endereco,customerName:name,contact:phone,address,email,createdAt:now.toISOString(),expiresAt:expires.toISOString(),status:'confirmada'};
 const all=getWallet();all.unshift(reservation);saveWallet(all);showQr(reservation);
}
function reservationUrl(r){return `https://www.opticamedica.cv/${encodeURIComponent(r.productId)}/${encodeURIComponent(r.contact)}`}
function showQr(r){
 $('#reserve-content').innerHTML=`<div class="qr-result"><span class="eyebrow">RESERVA REGISTADA</span><h2>A sua reserva está na carteira.</h2><p>Apresente este código na loja indicada para identificar a sua reserva.</p><div class="qr-brand-card"><div class="qr-brand-heading"><img src="assets/logo.webp" alt="OpticaMedica"><b>OpticaMedica</b><small>COMPROVATIVO DE RESERVA</small></div><div id="qrcode"></div><strong>${escapeHTML(r.productName)}</strong><span>${escapeHTML(r.storeName)}</span><small>${escapeHTML(r.customerName)} · ${escapeHTML(r.contact)}</small><div class="qr-validity">Válido até ${new Date(r.expiresAt).toLocaleString('pt-PT')}</div></div><div class="qr-actions"><button class="btn-primary" id="download-qr" type="button">↓ Descarregar QR Code</button><button class="btn-secondary" id="save-wallet" type="button">▣ Guardado na minha carteira</button></div><p class="qr-help">Também pode voltar a consultar esta reserva em “Minha carteira”.</p></div>`;
 const holder=$('#qrcode');
 const draw=()=>{if(!window.QRCode){holder.innerHTML='<p>Não foi possível carregar o gerador de QR Code.</p>';return}new QRCode(holder,{text:reservationUrl(r),width:220,height:220,colorDark:'#102c46',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.H});const logo=document.createElement('img');logo.className='qr-logo';logo.src='assets/logo.webp';logo.alt='OpticaMedica';holder.appendChild(logo);};
 draw();
 $('#download-qr').addEventListener('click',()=>downloadBrandedQr(r));
 $('#save-wallet').addEventListener('click',()=>{toast('Reserva guardada na sua carteira.');openWallet();});
}
function downloadBrandedQr(r){
 const canvas=$('#qrcode canvas');if(!canvas){toast('O QR Code ainda está a ser preparado.');return}
 const out=document.createElement('canvas'),ctx=out.getContext('2d'),size=canvas.width,pad=28,head=76,foot=112;
 out.width=size+pad*2;out.height=size+pad*2+head+foot;
 ctx.fillStyle='#fff';ctx.fillRect(0,0,out.width,out.height);
 ctx.fillStyle='#102c46';ctx.fillRect(0,0,out.width,head);
 const logo=new Image();logo.onload=()=>{ctx.drawImage(logo,pad,17,42,42);ctx.fillStyle='#fff';ctx.font='bold 21px Arial';ctx.fillText('OpticaMedica',pad+54,43);ctx.font='10px Arial';ctx.fillStyle='#b9d9eb';ctx.fillText('COMPROVATIVO DE RESERVA',pad+54,59);finish()};logo.onerror=finish;logo.src='assets/logo.webp';
 function finish(){ctx.drawImage(canvas,pad,head+pad);ctx.fillStyle='#102c46';ctx.textAlign='center';ctx.font='bold 16px Arial';ctx.fillText(r.productName,out.width/2,head+size+pad+30);ctx.font='13px Arial';ctx.fillStyle='#526779';ctx.fillText(r.storeName,out.width/2,head+size+pad+53);ctx.font='11px Arial';ctx.fillText('Reserva de '+r.customerName,out.width/2,head+size+pad+73);ctx.fillText('Válido até '+new Date(r.expiresAt).toLocaleString('pt-PT'),out.width/2,head+size+pad+91);const a=document.createElement('a');a.download=`opticamedica-reserva-${r.productId}.png`;a.href=out.toDataURL('image/png');a.click()}
}
function openWallet(){
 const list=getWallet();$('#wallet-content').innerHTML=`<div class="wallet-heading"><span class="eyebrow">OPTICAMEDICA</span><h2>A minha carteira</h2><p>Consulte as suas reservas e apresente o QR Code na loja.</p></div>${list.length?`<div class="wallet-list">${list.map((r,i)=>{const expired=new Date(r.expiresAt)<new Date()||r.status==='expirada';return `<article class="wallet-item"><div><span class="wallet-status ${expired?'expired':''}">${expired?'Expirada':escapeHTML(r.status)}</span><h3>${escapeHTML(r.productName||'Óculos')}</h3><p>${escapeHTML(r.storeName||'Loja')}</p><small>${escapeHTML(r.storeAddress||'')}</small><small>Válida até ${new Date(r.expiresAt).toLocaleString('pt-PT')}</small></div><button class="wallet-view" data-wallet-index="${i}">${expired?'Ver reserva':'Ver QR Code'} ↗</button></article>`}).join('')}</div>`:'<div class="wallet-empty"><span>▣</span><h3>A sua carteira está vazia</h3><p>Quando fizer uma reserva, o seu comprovativo aparecerá aqui.</p><button class="btn-primary" id="wallet-explore">Explorar catálogo</button></div>'}`;
 $('#wallet-modal').classList.add('open');$('#wallet-modal').setAttribute('aria-hidden','false');
 document.querySelectorAll('[data-wallet-index]').forEach(b=>b.addEventListener('click',()=>{const r=getWallet()[Number(b.dataset.walletIndex)];if(!r)return;selectedProduct=products.find(p=>String(p.id)===String(r.productId))||{id:r.productId,nome:r.productName};selectedStore=stores.find(s=>String(s.id)===String(r.storeId))||{id:r.storeId,nome:r.storeName,endereco:r.storeAddress};$('#wallet-modal').classList.remove('open');$('#reserve-modal').classList.add('open');$('#reserve-modal').setAttribute('aria-hidden','false');showQr(r)}));
 $('#wallet-explore')?.addEventListener('click',()=>{$('#wallet-modal').classList.remove('open');location.hash='#catalogo'});
}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),2800)}
function initReveal(){
 const els=document.querySelectorAll('.reveal:not(.in-view),.product-card:not(.in-view),.section-heading:not(.in-view),.steps article:not(.in-view),.editorial-image:not(.in-view),.editorial-copy:not(.in-view),.store-banner:not(.in-view),.inspiration-track article:not(.in-view)');
 if(!('IntersectionObserver'in window)){els.forEach(e=>e.classList.add('in-view'));return}
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target)}}),{threshold:.12,rootMargin:'0px 0px -45px 0px'});
 els.forEach(el=>observer.observe(el));
}
document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{activeCategory=b.dataset.category;document.querySelectorAll('[data-category]').forEach(x=>x.classList.toggle('active',x===b));renderProducts()}));
$('#search').addEventListener('input',renderProducts);
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>{const m=b.closest('.modal-backdrop');m.classList.remove('open');m.setAttribute('aria-hidden','true')}));
document.querySelectorAll('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{if(e.target===m){m.classList.remove('open');m.setAttribute('aria-hidden','true')}}));
$('.menu-btn').addEventListener('click',()=>{const nav=$('nav');nav.style.display=nav.style.display==='flex'?'none':'flex';nav.style.position='absolute';nav.style.top='70px';nav.style.left='0';nav.style.right='0';nav.style.padding='22px';nav.style.background='white';nav.style.flexDirection='column';nav.style.boxShadow='0 12px 25px #102c4615'});
$('#open-wallet').addEventListener('click',openWallet);
$('#carousel-next').addEventListener('click',()=>$('#inspiration-track').scrollBy({left:320,behavior:'smooth'}));
$('#carousel-prev').addEventListener('click',()=>$('#inspiration-track').scrollBy({left:-320,behavior:'smooth'}));
loadData();
