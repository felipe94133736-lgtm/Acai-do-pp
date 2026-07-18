
/* ================================================================
   AÇAÍ DO PP — script principal
   Organizado em: dados dos produtos, estado, renderização do menu,
   modal de personalização, carrinho e finalização via WhatsApp.
   ================================================================ */
(function(){
  'use strict';

  const WHATSAPP_NUMBER = '5561992772425';

  /* ---------- Dados dos produtos ---------- */
  const REMOVIVEIS_PADRAO = ['Granola','Paçoca','Leite condensado','Banana','Leite Ninho'];

  const PRODUCTS = [
    {
      id:'tradicional', title:'Açaí Tradicional', emoji:'🍇',
      desc:'O clássico açaí batido na medida certa, do jeito que você quiser rechear.',
      removable: REMOVIVEIS_PADRAO,
      sizes:[
        {label:'200ml', price:7.00},
        {label:'250ml', price:10.00},
        {label:'300ml', price:12.00},
        {label:'500ml', price:18.00},
        {label:'700ml', price:22.00},
      ]
    },
    {
      id:'super', title:'Super Açaí do PP', emoji:'🍫',
      desc:'Recheio generoso com Nutella, morango, M&M e muito mais.',
      sizes:[
        {label:'300ml', price:18.00, ingredients:['Leite condensado','Oreo','Nutella','Morango','M&M','Leite Ninho']},
        {label:'500ml', price:21.00, ingredients:['Leite condensado','Ovo Maltine','Nutella','Morango','M&M','Leite Ninho']},
      ]
    },
    {
      id:'magnifico', title:'Açaí Magnífico do PP', emoji:'👑',
      desc:'O topo de linha da casa — recheio completo com chantininho incluso.',
      sizes:[
        {label:'300ml', price:21.00, ingredients:['Leite condensado','Oreo','Nutella','Morango','M&M','Leite Ninho','Chantininho']},
        {label:'500ml', price:25.00, ingredients:['Leite condensado','Ovo Maltine','Nutella','Morango','M&M','Leite Ninho','Chantininho']},
      ]
    },
    {
      id:'barcas', title:'Barcas', emoji:'🛶',
      desc:'Feita para compartilhar — recheio completo do início ao fim.',
      fixedIngredients:['Morango','Ovo Maltine','Paçoca','Farinha Láctea','Leite condensado','M&M','Banana','Leite Ninho','Granola','Jujuba'],
      sizes:[
        {label:'Média · 1.250ml', price:60.00},
        {label:'Grande · 2.000ml', price:90.00},
      ]
    },
    {
      id:'roleta', title:'Roleta de Açaí', emoji:'🎡',
      desc:'Um giro de sabores em cada porção, recheada com o que há de melhor.',
      fixedIngredients:['Leite condensado','Ovo Maltine','Paçoca','Morango','M&M','Leite Ninho','Jujuba'],
      sizes:[
        {label:'Pequena · 500ml', price:25.00},
        {label:'Média · 1.250ml', price:55.00},
      ]
    },
    {
      id:'tigela', title:'Açaí na Tigela', emoji:'🥣',
      desc:'Servido na tigela, prático pra comer com colher e aproveitar cada camada.',
      removable: REMOVIVEIS_PADRAO,
      sizes:[
        {label:'300ml', price:14.00},
        {label:'500ml', price:19.00},
        {label:'750ml', price:24.00},
      ]
    },
  ];

  /* ---------- Estado ---------- */
  let cart = []; // {cartId, productId, title, emoji, sizeLabel, unitPrice, qty, removed:[], addons:[], obs}
  let currentCustomize = null; // {product, size}

  /* ---------- Utilitários ---------- */
  function formatBRL(n){
    return 'R$ ' + n.toFixed(2).replace('.', ',');
  }
  function uid(){
    return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2,7);
  }
  function showToast(msg){
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(()=> t.classList.remove('show'), 2200);
  }

  /* ---------- Renderização do cardápio ---------- */
  const cardapioEl = document.getElementById('cardapio');
  const catNavInner = document.getElementById('catNavInner');

  PRODUCTS.forEach(product=>{
    // pill de navegação
    const pill = document.createElement('button');
    pill.className = 'cat-pill';
    pill.textContent = product.title;
    pill.addEventListener('click', ()=>{
      document.getElementById('sec-'+product.id).scrollIntoView({behavior:'smooth', block:'start'});
    });
    catNavInner.appendChild(pill);

    // seção do produto
    const section = document.createElement('section');
    section.className = 'menu-section';
    section.id = 'sec-'+product.id;

    const head = document.createElement('div');
    head.className = 'section-head';
    head.innerHTML = `<span class="eyebrow">Cardápio</span><h2 id="${product.id}">${product.title}</h2><p>${product.desc}</p>`;
    section.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'product-grid';

    const card = document.createElement('div');
    card.className = 'product-card';

    const banner = document.createElement('div');
    banner.className = 'card-banner';
    card.appendChild(banner);

    const top = document.createElement('div');
    top.className = 'card-top';
    top.innerHTML = `
      <div class="card-heading">
        <h3 class="product-title">${product.title}</h3>
        <p class="product-desc">${product.desc}</p>
      </div>
    `;
    card.appendChild(top);

    // badges de destaque
    const badges = [];
    if(product.removable) badges.push('<span class="badge">🛠️ Monte do seu jeito</span>');
    if(product.fixedIngredients) badges.push('<span class="badge fill">✅ Recheio completo incluso</span>');
    if(product.id === 'magnifico') badges.push('<span class="badge gold">👑 Mais completo</span>');
    if(badges.length){
      const badgeRow = document.createElement('div');
      badgeRow.className = 'badge-row';
      badgeRow.innerHTML = badges.join('');
      card.appendChild(badgeRow);
    }

    // preço "a partir de"
    const minPrice = Math.min(...product.sizes.map(s=>s.price));
    const priceFrom = document.createElement('div');
    priceFrom.className = 'price-from';
    priceFrom.innerHTML = `<span>A partir de</span><span>${formatBRL(minPrice)}</span>`;
    card.appendChild(priceFrom);

    const sizeList = document.createElement('div');
    sizeList.className = 'size-list';
    product.sizes.forEach((size, idx)=>{
      const row = document.createElement('div');
      row.className = 'size-row';
      const isPopular = product.sizes.length > 1 && idx === Math.floor(product.sizes.length/2);
      const rowIngredients = size.ingredients || product.fixedIngredients || product.removable || null;
      const ingredientsHtml = rowIngredients
        ? `<div class="size-ingredients">${rowIngredients.map(ing=>`<span class="ingredient-chip">${ing}</span>`).join('')}</div>`
        : '';
      row.innerHTML = `
        <div class="size-info"><b>${size.label}${isPopular ? ' <span class="size-tag">Popular</span>' : ''}</b><span>${formatBRL(size.price)}</span></div>
        <button class="add-btn" type="button">Adicionar <span aria-hidden="true">＋</span></button>
        ${ingredientsHtml}
      `;
      row.querySelector('.add-btn').addEventListener('click', ()=> openCustomize(product, size));
      sizeList.appendChild(row);
    });
    card.appendChild(sizeList);

    grid.appendChild(card);
    section.appendChild(grid);
    cardapioEl.appendChild(section);
  });
  if(catNavInner.firstChild) catNavInner.firstChild.classList.add('active');
  catNavInner.querySelectorAll('.cat-pill').forEach(p=>{
    p.addEventListener('click', ()=>{
      catNavInner.querySelectorAll('.cat-pill').forEach(x=>x.classList.remove('active'));
      p.classList.add('active');
    });
  });

  /* ---------- Modal de personalização ---------- */
  const customizeOverlay = document.getElementById('customizeOverlay');
  const custCategory = document.getElementById('custCategory');
  const custTitle = document.getElementById('custTitle');
  const custPrice = document.getElementById('custPrice');
  const removableBlock = document.getElementById('removableBlock');
  const removableGrid = document.getElementById('removableGrid');
  const addonNutella = document.getElementById('addonNutella');
  const addonChantininho = document.getElementById('addonChantininho');
  const custObs = document.getElementById('custObs');
  const custQtyEl = document.getElementById('custQty');
  const custTotalEl = document.getElementById('custTotal');
  let custQty = 1;

  function ingredientListFor(product, size){
    return size.ingredients || product.fixedIngredients || product.removable || [];
  }

  function openCustomize(product, size){
    currentCustomize = {product, size};
    custQty = 1;
    custQtyEl.textContent = '1';
    custCategory.textContent = product.title;
    custTitle.textContent = size.label;
    custPrice.textContent = formatBRL(size.price) + ' · unidade';
    document.querySelector('input[name="ingChoice"][value="completo"]').checked = true;
    removableBlock.classList.add('hidden-block');
    addonNutella.checked = false;
    addonChantininho.checked = false;
    custObs.value = '';

    const list = ingredientListFor(product, size);
    removableGrid.innerHTML = '';
    list.forEach(ing=>{
      const label = document.createElement('label');
      label.className = 'check-item';
      label.innerHTML = `<input type="checkbox" value="${ing}"> ${ing}`;
      label.querySelector('input').addEventListener('change', updateCustomizeTotal);
      removableGrid.appendChild(label);
    });

    updateCustomizeTotal();
    customizeOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeCustomize(){
    customizeOverlay.classList.remove('open');
    document.body.style.overflow = '';
    currentCustomize = null;
  }
  document.getElementById('closeCustomize').addEventListener('click', closeCustomize);
  customizeOverlay.addEventListener('click', e=>{ if(e.target === customizeOverlay) closeCustomize(); });

  document.querySelectorAll('input[name="ingChoice"]').forEach(r=>{
    r.addEventListener('change', ()=>{
      const parcial = document.querySelector('input[name="ingChoice"]:checked').value === 'parcial';
      removableBlock.classList.toggle('hidden-block', !parcial);
      if(!parcial){
        removableGrid.querySelectorAll('input').forEach(i=> i.checked = false);
      }
      updateCustomizeTotal();
    });
  });
  addonNutella.addEventListener('change', updateCustomizeTotal);
  addonChantininho.addEventListener('change', updateCustomizeTotal);

  function unitPriceNow(){
    if(!currentCustomize) return 0;
    let p = currentCustomize.size.price;
    if(addonNutella.checked) p += 5;
    if(addonChantininho.checked) p += 4;
    return p;
  }
  function updateCustomizeTotal(){
    custTotalEl.textContent = formatBRL(unitPriceNow() * custQty);
  }

  document.getElementById('custQtyMinus').addEventListener('click', ()=>{
    custQty = Math.max(1, custQty - 1);
    custQtyEl.textContent = custQty;
    updateCustomizeTotal();
  });
  document.getElementById('custQtyPlus').addEventListener('click', ()=>{
    custQty += 1;
    custQtyEl.textContent = custQty;
    updateCustomizeTotal();
  });

  document.getElementById('custAddBtn').addEventListener('click', ()=>{
    if(!currentCustomize) return;
    const {product, size} = currentCustomize;
    const parcial = document.querySelector('input[name="ingChoice"]:checked').value === 'parcial';
    const removed = parcial ? Array.from(removableGrid.querySelectorAll('input:checked')).map(i=>i.value) : [];
    const addons = [];
    if(addonNutella.checked) addons.push('Nutella (+R$5,00)');
    if(addonChantininho.checked) addons.push('Chantininho (+R$4,00)');

    cart.push({
      cartId: uid(),
      productId: product.id,
      title: product.title,
      emoji: product.emoji,
      sizeLabel: size.label,
      unitPrice: unitPriceNow(),
      qty: custQty,
      removed,
      addons,
      obs: custObs.value.trim()
    });

    renderCart();
    showToast('✅ ' + product.title + ' adicionado ao carrinho!');
    closeCustomize();
  });

  /* ---------- Carrinho ---------- */
  const cartOverlay = document.getElementById('cartOverlay');
  const cartPanel = document.getElementById('cartPanel');
  const cartItemsEl = document.getElementById('cartItems');
  const cartCountEl = document.getElementById('cartCount');
  const cartSubtotalEl = document.getElementById('cartSubtotal');
  const cartTotalEl = document.getElementById('cartTotal');

  function openCart(){
    cartOverlay.classList.add('open');
    cartPanel.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeCart(){
    cartOverlay.classList.remove('open');
    cartPanel.classList.remove('open');
    document.body.style.overflow = '';
  }
  document.getElementById('openCartBtn').addEventListener('click', openCart);
  document.getElementById('closeCart').addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  function cartTotal(){
    return cart.reduce((sum,item)=> sum + item.unitPrice * item.qty, 0);
  }

  function renderCart(){
    const totalQty = cart.reduce((s,i)=> s + i.qty, 0);
    cartCountEl.textContent = totalQty;

    const cartHeadSubEl = document.getElementById('cartHeadSub');
    if(cart.length === 0){
      cartItemsEl.innerHTML = '<div class="cart-empty"><div class="cart-empty-bowl">🍧</div>Seu carrinho está vazio.<br>Adicione um açaí delicioso!</div>';
      if(cartHeadSubEl) cartHeadSubEl.textContent = 'Nenhum item por aqui ainda';
    } else {
      cartItemsEl.innerHTML = '';
      const totalQty = cart.reduce((s,i)=> s + i.qty, 0);
      if(cartHeadSubEl) cartHeadSubEl.textContent = totalQty + (totalQty === 1 ? ' item no pedido' : ' itens no pedido');
      cart.forEach(item=>{
        const div = document.createElement('div');
        div.className = 'cart-item';
        const tagParts = [];
        if(item.removed.length) tagParts.push(`<span class="tag-pill removido">Sem ${item.removed.join(', ')}</span>`);
        if(item.addons.length) tagParts.push(`<span class="tag-pill adicional">+ ${item.addons.join(', ')}</span>`);
        if(item.obs) tagParts.push(`<span class="tag-pill obs">Obs: ${item.obs}</span>`);
        const tagsHtml = tagParts.length ? tagParts.join('') : '<span class="tag-pill completo">Completo</span>';
        div.innerHTML = `
          <div class="cart-item-main">
            <div class="name">${item.title} · ${item.sizeLabel}</div>
            <div class="tags">${tagsHtml}</div>
            <div class="cart-item-foot">
              <div class="stepper">
                <button type="button" data-act="minus" aria-label="Diminuir">−</button>
                <span>${item.qty}</span>
                <button type="button" data-act="plus" aria-label="Aumentar">+</button>
              </div>
              <div><span class="price">${formatBRL(item.unitPrice*item.qty)}</span><button class="remove-item" type="button" data-act="remove">remover</button></div>
            </div>
          </div>
        `;
        div.querySelector('[data-act="minus"]').addEventListener('click', ()=>{
          item.qty = Math.max(1, item.qty - 1);
          renderCart();
        });
        div.querySelector('[data-act="plus"]').addEventListener('click', ()=>{
          item.qty += 1;
          renderCart();
        });
        div.querySelector('[data-act="remove"]').addEventListener('click', ()=>{
          cart = cart.filter(c=> c.cartId !== item.cartId);
          renderCart();
        });
        cartItemsEl.appendChild(div);
      });
    }

    const total = cartTotal();
    cartSubtotalEl.textContent = formatBRL(total);
    cartTotalEl.textContent = formatBRL(total);
    document.getElementById('checkoutTotal').textContent = formatBRL(total);
  }
  renderCart();

  /* ---------- Checkout ---------- */
  const checkoutOverlay = document.getElementById('checkoutOverlay');
  document.getElementById('goCheckoutBtn').addEventListener('click', ()=>{
    if(cart.length === 0){ showToast('⚠️ Seu carrinho está vazio.'); return; }
    closeCart();
    checkoutOverlay.classList.add('open');
    document.getElementById('checkoutTotal').textContent = formatBRL(cartTotal());
  });
  document.getElementById('closeCheckout').addEventListener('click', ()=> checkoutOverlay.classList.remove('open'));
  checkoutOverlay.addEventListener('click', e=>{ if(e.target === checkoutOverlay) checkoutOverlay.classList.remove('open'); });

  const enderecoBlock = document.getElementById('enderecoBlock');
  document.querySelectorAll('input[name="tipoPedido"]').forEach(r=>{
    r.addEventListener('change', ()=>{
      const entrega = document.querySelector('input[name="tipoPedido"]:checked').value === 'entrega';
      enderecoBlock.classList.toggle('hidden-block', !entrega);
    });
  });

  const trocoPergunta = document.getElementById('trocoPergunta');
  const trocoValorBlock = document.getElementById('trocoValorBlock');
  document.querySelectorAll('input[name="pagamento"]').forEach(r=>{
    r.addEventListener('change', ()=>{
      const dinheiro = document.querySelector('input[name="pagamento"]:checked').value === 'Dinheiro';
      trocoPergunta.classList.toggle('hidden-block', !dinheiro);
      trocoValorBlock.classList.add('hidden-block');
      if(!dinheiro){
        document.querySelector('input[name="precisaTroco"][value="nao"]').checked = true;
      }
    });
  });
  document.querySelectorAll('input[name="precisaTroco"]').forEach(r=>{
    r.addEventListener('change', ()=>{
      const sim = document.querySelector('input[name="precisaTroco"]:checked').value === 'sim';
      trocoValorBlock.classList.toggle('hidden-block', !sim);
    });
  });

  document.getElementById('sendWhatsBtn').addEventListener('click', ()=>{
    const nome = document.getElementById('ckNome').value.trim();
    const telefone = document.getElementById('ckTelefone').value.trim();
    const tipo = document.querySelector('input[name="tipoPedido"]:checked').value;
    const pagamento = document.querySelector('input[name="pagamento"]:checked').value;

    if(!nome || !telefone){
      showToast('⚠️ Preencha nome e telefone.');
      return;
    }
    if(cart.length === 0){
      showToast('⚠️ Seu carrinho está vazio.');
      return;
    }

    let endereco = '';
    if(tipo === 'entrega'){
      endereco = document.getElementById('ckEndereco').value.trim();
      if(!endereco){
        showToast('⚠️ Preencha o endereço.');
        return;
      }
    }

    let troco = '';
    if(pagamento === 'Dinheiro'){
      const precisa = document.querySelector('input[name="precisaTroco"]:checked').value;
      if(precisa === 'sim'){
        troco = document.getElementById('ckTroco').value.trim();
        if(!troco){
          showToast('⚠️ Informe o valor para troco.');
          return;
        }
      }
    }

    const total = cartTotal();

    // Monta a mensagem formatada para o WhatsApp
    let msg = `*NOVO PEDIDO — AÇAÍ DO PP* 🍇\n\n`;
    msg += `*Cliente:* ${nome}\n`;
    msg += `*Telefone:* ${telefone}\n\n`;
    msg += `*Tipo de pedido:* ${tipo === 'entrega' ? '🛵 Entrega' : '🏠 Retirada'}\n`;
    if(endereco) msg += `*Endereço:* ${endereco}\n`;
    msg += `\n*Forma de pagamento:* ${pagamento}\n`;
    if(troco) msg += `*Troco para:* R$ ${troco}\n`;

    msg += `\n*Itens do pedido:*\n`;
    cart.forEach((item, idx)=>{
      msg += `\n${idx+1}. *${item.title} — ${item.sizeLabel}* (x${item.qty})\n`;
      msg += item.removed.length ? `   Sem: ${item.removed.join(', ')}\n` : `   Completo\n`;
      if(item.addons.length) msg += `   Adicionais: ${item.addons.join(', ')}\n`;
      if(item.obs) msg += `   Obs: ${item.obs}\n`;
      msg += `   Subtotal: ${formatBRL(item.unitPrice*item.qty)}\n`;
    });

    msg += `\n*Valor Total: ${formatBRL(total)}*`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');

    // Limpa o pedido após o envio
    cart = [];
    renderCart();
    checkoutOverlay.classList.remove('open');
    showToast('✅ Pedido enviado! Confira o WhatsApp.');
  });

  /* ---------- Botões flutuantes ---------- */
  const fabTop = document.getElementById('fabTop');
  window.addEventListener('scroll', ()=>{
    fabTop.classList.toggle('show', window.scrollY > 600);
  });
  fabTop.addEventListener('click', ()=> window.scrollTo({top:0, behavior:'smooth'}));

})();
