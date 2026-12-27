/* ==========================================================================
   DISTRIBUIDORA POINT VIP — Interactive UI, 3D Gesture Bridge,
   Copão VIP Composer, Filterable Catalog & Order Dispatch
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Authentic Catalog Data (Distribuidora Point Vip — Ibiporã, PR)
     ------------------------------------------------------------------------ */
  const CATALOG_ITEMS = [
    {
      id: 'copao-jack',
      category: 'copoes',
      catLabel: 'Copão Montado',
      name: "Copão de Jack Daniel's",
      desc: "Dose generosa de Jack Daniel's Old No. 7 com energético trincando e gelo de coco."
    },
    {
      id: 'copao-tanqueray',
      category: 'copoes',
      catLabel: 'Copão Montado',
      name: 'Copão de Gin Tanqueray',
      desc: 'Gin Tanqueray London Dry montado na hora com tônica ou energético e gelo saborizado.'
    },
    {
      id: 'copao-campari',
      category: 'copoes',
      catLabel: 'Copão Montado',
      name: 'Copão de Campari',
      desc: 'Clássico refrescante com Campari, gelo generoso e toque cítrico de laranja ou tônica.'
    },
    {
      id: 'copao-morango',
      category: 'copoes',
      catLabel: 'Copão Montado',
      name: 'Copão Especial de Morango',
      desc: 'Mistura doce e refrescante com destaque de morango, destilado à escolha e muito gelo.'
    },
    {
      id: 'copao-red',
      category: 'copoes',
      catLabel: 'Copão Montado',
      name: 'Copão de Red Label',
      desc: 'Johnnie Walker Red Label com energético gelado e gelo de coco para começar a noite.'
    },
    {
      id: 'whisky-jack',
      category: 'destilados',
      catLabel: 'Destilado',
      name: "Jack Daniel's Old No. 7 (1L)",
      desc: 'Garrafa lacrada de Tennessee Whiskey — ideal para combos de festa com energético e gelo.'
    },
    {
      id: 'whisky-red',
      category: 'destilados',
      catLabel: 'Destilado',
      name: 'Johnnie Walker Red Label (1L)',
      desc: 'Blended Scotch Whisky vibrante para dividir na roda ou montar combos completos.'
    },
    {
      id: 'gin-tanqueray',
      category: 'destilados',
      catLabel: 'Destilado',
      name: 'Gin Tanqueray London Dry (750ml)',
      desc: 'Destilado clássico inglês com 4 botânicos equilibrados para drinks autorais.'
    },
    {
      id: 'campari-900',
      category: 'destilados',
      catLabel: 'Destilado',
      name: 'Campari Bitter (900ml)',
      desc: 'Aperitivo italiano inconfundível para copões, negroni ou citrus bem gelado.'
    },
    {
      id: 'heineken',
      category: 'cervejas',
      catLabel: 'Cerveja Gelada',
      name: 'Heineken (Long Neck / 600ml)',
      desc: 'Puro malte estupidamente gelada, unidade ou pack fechado para retirada e entrega.'
    },
    {
      id: 'amstel-600',
      category: 'cervejas',
      catLabel: 'Cerveja Gelada',
      name: 'Amstel 600ml',
      desc: 'Puro malte leve e refrescante em garrafa 600ml sempre pronta no ponto de servir.'
    },
    {
      id: 'corona',
      category: 'cervejas',
      catLabel: 'Cerveja Gelada',
      name: 'Corona Extra (330ml)',
      desc: 'Cerveja mexicana leve e dourada, perfeita com rodela de limão para o fim de tarde e noite.'
    },
    {
      id: 'coronita',
      category: 'cervejas',
      catLabel: 'Cerveja Gelada',
      name: 'Coronita (210ml)',
      desc: 'Versão compacta da Corona, gelada do primeiro ao último gole.'
    },
    {
      id: 'gelo-coco',
      category: 'conveniencia',
      catLabel: 'Gelo & Festa',
      name: 'Gelo de Coco & Sabores',
      desc: 'Cubos saborizados de coco e frutas para elevar qualquer copão de whisky ou gin.'
    },
    {
      id: 'energeticos',
      category: 'conveniencia',
      catLabel: 'Gelo & Festa',
      name: 'Energéticos (Lata & 2 Litros)',
      desc: 'Diversas opções tradicionais e tropicais sempre geladas para combos e festas.'
    },
    {
      id: 'itens-festa',
      category: 'conveniencia',
      catLabel: 'Conveniência +18',
      name: 'Conveniência Noturna & Itens de Festa',
      desc: 'Gelo tradicional, copos, conveniência rápida e itens exclusivos para maiores de 18 anos (consulta direta na unidade).'
    }
  ];

  /* ------------------------------------------------------------------------
     Copão VIP Visual Palette & State
     ------------------------------------------------------------------------ */
  const COPAO_BASES = [
    { id: 'jack', label: "Jack Daniel's", top: '#d98a2b', bottom: '#5e2407', garnish: 'lime' },
    { id: 'red', label: 'Red Label', top: '#e29e38', bottom: '#7a2c0c', garnish: 'orange' },
    { id: 'tanqueray', label: 'Gin Tanqueray', top: '#a7e8cc', bottom: '#2b8a62', garnish: 'lime' },
    { id: 'campari', label: 'Campari', top: '#e03c40', bottom: '#7a0e16', garnish: 'orange' },
    { id: 'morango', label: 'Morango Especial', top: '#f0546b', bottom: '#8c172b', garnish: 'strawberry' }
  ];

  const COPAO_MIXERS = [
    { id: 'ener-trad', label: 'Energético Tradicional', tint: 'rgba(246, 206, 98, 0.32)' },
    { id: 'ener-trop', label: 'Energético Tropical', tint: 'rgba(255, 162, 66, 0.36)' },
    { id: 'tonica', label: 'Água Tônica', tint: 'rgba(220, 245, 255, 0.24)' },
    { id: 'laranja', label: 'Suco de Laranja', tint: 'rgba(255, 148, 36, 0.42)' }
  ];

  const COPAO_ICES = [
    { id: 'coco', label: 'Gelo de Coco', fill: 'rgba(255, 252, 244, 0.78)', stroke: '#ffffff' },
    { id: 'melancia', label: 'Gelo de Melancia', fill: 'rgba(248, 122, 138, 0.68)', stroke: '#ffd1d7' },
    { id: 'maracuja', label: 'Gelo de Maracujá', fill: 'rgba(252, 214, 92, 0.72)', stroke: '#fff0b3' },
    { id: 'trad', label: 'Gelo Tradicional', fill: 'rgba(205, 236, 255, 0.56)', stroke: '#e8f7ff' }
  ];

  let copaoState = { base: 0, mixer: 0, ice: 0 };

  /* ------------------------------------------------------------------------
     Persistent Local Bag State
     ------------------------------------------------------------------------ */
  const BAG_KEY = 'pointvip_bag';
  let bag = [];
  try {
    const saved = JSON.parse(localStorage.getItem(BAG_KEY) || '[]');
    if (Array.isArray(saved)) bag = saved;
  } catch (_) {
    bag = [];
  }

  function saveBag() {
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(bag));
    } catch (_) {
      // Safe fallback
    }
    updateBagBadge();
    renderBagDialog();
  }

  function addToBag(id, name, note = '') {
    const existing = bag.find((item) => item.id === id && item.note === note);
    if (existing) {
      existing.qty += 1;
    } else {
      bag.push({ id, name, note, qty: 1 });
    }
    saveBag();
    showToast(`Adicionado ao pedido: ${name}`);
  }

  function updateBagQty(index, delta) {
    if (!bag[index]) return;
    bag[index].qty += delta;
    if (bag[index].qty <= 0) bag.splice(index, 1);
    saveBag();
  }

  function updateBagBadge() {
    const total = bag.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('[data-bag-count]').forEach((el) => {
      el.textContent = String(total);
    });
  }

  /* ------------------------------------------------------------------------
     Accessible Toast & Screen-Reader Live Announcer
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast-pill');
    const live = document.getElementById('sr-announcer');
    if (live) {
      live.textContent = '';
      requestAnimationFrame(() => {
        live.textContent = message;
      });
    }
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3400);
  }

  window.addEventListener('pointvip:toast', (e) => {
    if (e.detail) showToast(String(e.detail));
  });

  window.addEventListener('pointvip:bagcleared', () => {
    bag = [];
    updateBagBadge();
    renderBagDialog();
  });

  /* ------------------------------------------------------------------------
     Order Bag Dialog Rendering & Dispatch
     ------------------------------------------------------------------------ */
  function buildOrderMessage() {
    const mode = document.getElementById('order-mode')?.value || 'retirada-loja1';
    const bairro = document.getElementById('order-bairro')?.value?.trim() || '';
    const obs = document.getElementById('order-obs')?.value?.trim() || '';

    const modeLabels = {
      'retirada-loja1': 'Retirada na Loja 1 (Av. Eng. Francisco Beltrão, 271)',
      'retirada-loja2': 'Retirada na Loja 2 (Av. Paraná, 831)',
      entrega: `Entrega em Ibiporã${bairro ? ` — Bairro/Região: ${bairro}` : ' (informar bairro)'}`
    };

    const lines = [
      'Olá, Distribuidora Point Vip! Gostaria de confirmar disponibilidade e valores:',
      ''
    ];

    if (bag.length === 0) {
      lines.push('• (Nenhum item adicionado ainda — selecione no cardápio ou Adega 3D)');
    } else {
      bag.forEach((item) => {
        lines.push(`• ${item.qty}x ${item.name}${item.note ? ` (${item.note})` : ''}`);
      });
    }

    lines.push('');
    lines.push(`Logística: ${modeLabels[mode]}`);
    if (obs) lines.push(`Obs.: ${obs}`);
    lines.push('Confirmo ser maior de 18 anos.');
    return lines.join('\n');
  }

  function renderBagDialog() {
    const listEl = document.getElementById('bag-items-list');
    const previewEl = document.getElementById('order-message-preview');
    if (listEl) {
      listEl.innerHTML = '';
      if (bag.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'bag-row';
        empty.innerHTML = '<span>Sua lista de consulta está vazia. Adicione garrafas, cervejas ou monte um Copão VIP.</span>';
        listEl.appendChild(empty);
      } else {
        bag.forEach((item, idx) => {
          const li = document.createElement('li');
          li.className = 'bag-row';

          const info = document.createElement('div');
          const strong = document.createElement('strong');
          strong.textContent = item.name;
          info.appendChild(strong);
          if (item.note) {
            const sm = document.createElement('small');
            sm.style.display = 'block';
            sm.style.color = 'var(--ink-secondary)';
            sm.textContent = item.note;
            info.appendChild(sm);
          }

          const ctrls = document.createElement('div');
          ctrls.className = 'bag-qty-controls';

          const minus = document.createElement('button');
          minus.type = 'button';
          minus.className = 'qty-btn';
          minus.textContent = '−';
          minus.setAttribute('aria-label', `Diminuir quantidade de ${item.name}`);
          minus.addEventListener('click', () => updateBagQty(idx, -1));

          const qtySpan = document.createElement('span');
          qtySpan.textContent = String(item.qty);
          qtySpan.style.minWidth = '1.5rem';
          qtySpan.style.textAlign = 'center';

          const plus = document.createElement('button');
          plus.type = 'button';
          plus.className = 'qty-btn';
          plus.textContent = '+';
          plus.setAttribute('aria-label', `Aumentar quantidade de ${item.name}`);
          plus.addEventListener('click', () => updateBagQty(idx, 1));

          ctrls.append(minus, qtySpan, plus);
          li.append(info, ctrls);
          listEl.appendChild(li);
        });
      }
    }
    if (previewEl) {
      previewEl.textContent = buildOrderMessage();
    }
  }

  /* ------------------------------------------------------------------------
     Copão VIP Live Animated Canvas Preview
     ------------------------------------------------------------------------ */
  function initCopaoBuilder() {
    const canvas = document.getElementById('copao-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const bubbles = Array.from({ length: 24 }, (_, i) => ({
      x: 0.25 + ((i * 37) % 50) / 100,
      y: ((i * 19) % 100) / 100,
      r: 1.5 + (i % 4),
      speed: 0.14 + (i % 5) * 0.045
    }));

    function updateCopaoSummary() {
      const b = COPAO_BASES[copaoState.base];
      const m = COPAO_MIXERS[copaoState.mixer];
      const ice = COPAO_ICES[copaoState.ice];
      const titleEl = document.getElementById('copao-title-readout');
      const noteEl = document.getElementById('copao-notes-readout');
      if (titleEl) titleEl.textContent = `Copão de ${b.label}`;
      if (noteEl) noteEl.textContent = `${m.label} · ${ice.label} · Montado na hora`;
    }

    function bindGroup(selector, stateKey) {
      const buttons = document.querySelectorAll(selector);
      buttons.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          copaoState[stateKey] = idx;
          buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === idx)));
          updateCopaoSummary();
        });
      });
    }

    bindGroup('[data-copao-base]', 'base');
    bindGroup('[data-copao-mixer]', 'mixer');
    bindGroup('[data-copao-ice]', 'ice');
    updateCopaoSummary();

    const addBtn = document.getElementById('add-copao-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const b = COPAO_BASES[copaoState.base];
        const m = COPAO_MIXERS[copaoState.mixer];
        const ice = COPAO_ICES[copaoState.ice];
        addToBag(
          `copao-custom-${b.id}-${m.id}-${ice.id}`,
          `Copão VIP de ${b.label}`,
          `${m.label} + ${ice.label}`
        );
      });
    }

    let t = 0;
    function drawCopao() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const b = COPAO_BASES[copaoState.base];
      const m = COPAO_MIXERS[copaoState.mixer];
      const ice = COPAO_ICES[copaoState.ice];

      // Ambient glow behind cup
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.56, 12, w * 0.5, h * 0.56, w * 0.52);
      glow.addColorStop(0, b.top + '44');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Cup trapezoid geometry (700ml signature party copão)
      const topY = 72;
      const botY = h - 42;
      const topL = 56, topR = w - 56;
      const botL = 94, botR = w - 94;

      // Straw behind rim
      ctx.save();
      ctx.strokeStyle = '#eebe65';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.62, botY - 22);
      ctx.lineTo(w * 0.72, 22);
      ctx.stroke();
      ctx.restore();

      // Clip interior of cup
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(topL + 5, topY + 6);
      ctx.lineTo(topR - 5, topY + 6);
      ctx.lineTo(botR - 4, botY - 4);
      ctx.lineTo(botL + 4, botY - 4);
      ctx.closePath();
      ctx.clip();

      // Liquid gradient (Base spirit + Mixer overlay)
      const liqY = topY + 34;
      const liqGrad = ctx.createLinearGradient(0, liqY, 0, botY);
      liqGrad.addColorStop(0, b.top);
      liqGrad.addColorStop(1, b.bottom);
      ctx.fillStyle = liqGrad;
      ctx.fillRect(0, liqY, w, botY - liqY);

      ctx.fillStyle = m.tint;
      ctx.fillRect(0, liqY, w, (botY - liqY) * 0.68);

      // Floating flavored ice cubes
      const cubeCoords = [
        [w * 0.37, liqY + 34, 34, 0.2],
        [w * 0.57, liqY + 46, 36, -0.35],
        [w * 0.46, liqY + 92, 32, 0.14],
        [w * 0.62, liqY + 124, 30, -0.22],
        [w * 0.39, liqY + 150, 28, 0.3]
      ];
      cubeCoords.forEach(([cx, cy, sz, rot], idx) => {
        const bob = reduced ? 0 : Math.sin(t * 1.8 + idx * 1.3) * 4;
        ctx.save();
        ctx.translate(cx, cy + bob);
        ctx.rotate(rot + (reduced ? 0 : Math.sin(t + idx) * 0.05));
        ctx.fillStyle = ice.fill;
        ctx.strokeStyle = ice.stroke;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-sz / 2, -sz / 2, sz, sz, 7);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // Garnish fruit wedge
      ctx.save();
      ctx.translate(w * 0.34, liqY + 16);
      if (b.garnish === 'strawberry') {
        ctx.fillStyle = '#d81e3b';
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = b.garnish === 'orange' ? '#f5921d' : '#6cc24a';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI, false);
        ctx.fill();
        ctx.strokeStyle = '#fff5dc';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();

      // Rising carbonation bubbles
      ctx.fillStyle = 'rgba(255, 250, 240, 0.45)';
      bubbles.forEach((bub) => {
        if (!reduced) {
          bub.y -= bub.speed * 0.012;
          if (bub.y < 0) bub.y = 1;
        }
        const bx = botL + bub.x * (botR - botL);
        const by = liqY + 12 + bub.y * (botY - liqY - 20);
        ctx.beginPath();
        ctx.arc(bx, by, bub.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Meniscus surface sheen
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, liqY + 2, (topR - topL) * 0.46, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Translucent Cup Walls & Studio Vertical Specular Highlight
      ctx.strokeStyle = 'rgba(244, 237, 226, 0.48)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(topL, topY);
      ctx.lineTo(botL, botY);
      ctx.quadraticCurveTo(w * 0.5, botY + 12, botR, botY);
      ctx.lineTo(topR, topY);
      ctx.stroke();

      // Rim ellipse
      ctx.beginPath();
      ctx.ellipse(w * 0.5, topY, (topR - topL) * 0.5, 11, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Vertical glossy highlight on glass wall
      const streak = ctx.createLinearGradient(topL + 16, topY, topL + 38, botY);
      streak.addColorStop(0, 'rgba(255,255,255,0.38)');
      streak.addColorStop(1, 'rgba(255,255,255,0.03)');
      ctx.fillStyle = streak;
      ctx.beginPath();
      ctx.moveTo(topL + 16, topY + 12);
      ctx.lineTo(topL + 34, topY + 12);
      ctx.lineTo(botL + 22, botY - 12);
      ctx.lineTo(botL + 10, botY - 12);
      ctx.closePath();
      ctx.fill();

      // Embossed POINT VIP cup stamp
      ctx.fillStyle = 'rgba(244, 237, 226, 0.85)';
      ctx.font = '700 13px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('POINT VIP · 700ML', w * 0.5, botY - 46);

      if (!reduced) {
        t += 0.016;
        requestAnimationFrame(drawCopao);
      }
    }

    drawCopao();
  }

  /* ------------------------------------------------------------------------
     Filterable Catalog Renderer
     ------------------------------------------------------------------------ */
  function initCatalog() {
    const listEl = document.getElementById('catalog-list');
    const searchInput = document.getElementById('catalog-search-input');
    const tabBtns = document.querySelectorAll('[data-cat-filter]');
    if (!listEl) return;

    let activeCat = 'all';
    let query = '';

    function render() {
      const q = query.trim().toLowerCase();
      const filtered = CATALOG_ITEMS.filter((item) => {
        const matchCat = activeCat === 'all' || item.category === activeCat;
        const matchQ =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          item.catLabel.toLowerCase().includes(q);
        return matchCat && matchQ;
      });

      listEl.innerHTML = '';
      if (filtered.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'menu-item';
        empty.innerHTML = '<p class="menu-item-desc">Nenhum item encontrado para essa busca. Limpe o filtro para ver todo o catálogo.</p>';
        listEl.appendChild(empty);
        return;
      }

      filtered.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'menu-item';

        const info = document.createElement('div');
        info.className = 'menu-item-info';

        const cat = document.createElement('span');
        cat.className = 'menu-item-cat';
        cat.textContent = item.catLabel;

        const h3 = document.createElement('h3');
        h3.className = 'menu-item-name';
        h3.textContent = item.name;

        const desc = document.createElement('p');
        desc.className = 'menu-item-desc';
        desc.textContent = item.desc;

        info.append(cat, h3, desc);

        const action = document.createElement('div');
        action.className = 'menu-item-action';

        const note = document.createElement('span');
        note.className = 'price-note';
        note.textContent = 'Consultar valor';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-add-item';
        btn.textContent = '+ Adicionar';
        btn.setAttribute('aria-label', `Adicionar ${item.name} ao pedido`);
        btn.addEventListener('click', () => addToBag(item.id, item.name));

        action.append(note, btn);
        li.append(info, action);
        listEl.appendChild(li);
      });
    }

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.getAttribute('data-cat-filter') || 'all';
        tabBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        render();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        query = e.target.value;
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     3D WebGL Scene Binding: Drag 360°, Sideways Swipe/Scroll & Carousel Sync
     ------------------------------------------------------------------------ */
  function initSceneAndCarousel() {
    const canvas = document.getElementById('webgl-stage');
    if (!canvas || !window.PointVipScene3D) return;

    const scene = new window.PointVipScene3D(canvas);
    window.pointVipScene = scene;

    const bottles = window.PointVipBottles || [];
    const slides = Array.from(document.querySelectorAll('.bottle-slide'));
    const track = document.getElementById('bottle-carousel-track');
    const markersWrap = document.getElementById('carousel-markers');
    const statusLive = document.getElementById('carousel-status-live');
    const angleSlider = document.getElementById('stage-angle-slider');
    const angleReadout = document.getElementById('stage-angle-readout');

    // Build accessible carousel markers
    const markers = [];
    if (markersWrap) {
      markersWrap.innerHTML = '';
      bottles.forEach((b, idx) => {
        const m = document.createElement('button');
        m.type = 'button';
        m.setAttribute('aria-label', `Ir para garrafa ${idx + 1}: ${b.shortName}`);
        if (idx === 0) m.setAttribute('aria-current', 'true');
        m.addEventListener('click', () => scene.selectBottle(idx, true));
        markersWrap.appendChild(m);
        markers.push(m);
      });
    }

    function syncDossierUI(index, spec, announce = false) {
      const originEl = document.getElementById('dossier-origin');
      const titleEl = document.getElementById('dossier-title');
      const descEl = document.getElementById('dossier-desc');
      const abvEl = document.getElementById('dossier-abv');
      const volEl = document.getElementById('dossier-vol');
      const serveEl = document.getElementById('dossier-serve');
      const pairEl = document.getElementById('dossier-pairing-text');
      const heroLabelEl = document.getElementById('hero-active-label');
      const stageBadgeEl = document.getElementById('stage-bottle-badge');

      if (originEl) originEl.textContent = spec.origin;
      if (titleEl) titleEl.textContent = spec.name;
      if (descEl) descEl.textContent = spec.desc;
      if (abvEl) abvEl.textContent = spec.abv;
      if (volEl) volEl.textContent = spec.volume;
      if (serveEl) serveEl.textContent = spec.serve;
      if (pairEl) pairEl.textContent = spec.pairing;
      if (heroLabelEl) heroLabelEl.textContent = `${spec.shortName} · 3D`;
      if (stageBadgeEl) stageBadgeEl.textContent = `0${index + 1} / 0${bottles.length} · ${spec.category}`;

      slides.forEach((s, i) => {
        s.classList.toggle('is-active', i === index);
        s.setAttribute('aria-current', i === index ? 'true' : 'false');
      });
      markers.forEach((m, i) => {
        if (i === index) m.setAttribute('aria-current', 'true');
        else m.removeAttribute('aria-current');
      });

      // Scroll carousel card horizontally into view without scrolling the whole page
      if (track && slides[index]) {
        const slide = slides[index];
        const targetScroll = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) * 0.5;
        track.scrollTo({
          left: Math.max(0, targetScroll),
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });
      }

      if (announce && statusLive) {
        statusLive.textContent = `Garrafa ${index + 1} de ${bottles.length}: ${spec.name}`;
      }
    }

    scene.onBottleChange = (idx, spec) => syncDossierUI(idx, spec, true);
    syncDossierUI(0, bottles[0], false);

    // Sync angle slider smoothly when dragging
    let sliderBusy = false;
    scene.onAngleTick = (deg) => {
      if (sliderBusy) return;
      if (angleSlider) angleSlider.value = String(deg);
      if (angleReadout) angleReadout.textContent = `${deg}°`;
    };

    if (angleSlider) {
      angleSlider.addEventListener('pointerdown', () => { sliderBusy = true; });
      angleSlider.addEventListener('pointerup', () => { sliderBusy = false; });
      angleSlider.addEventListener('input', (e) => {
        const val = Number(e.target.value);
        scene.setManualAngleDeg(val);
        if (angleReadout) angleReadout.textContent = `${val}°`;
      });
    }

    // Bind 360° Drag + Sideways Swipe + Horizontal Wheel on BOTH Hero & Adega 3D Zones!
    function bindInteractiveZone(el) {
      if (!el) return;
      let dragging = false;
      let startX = 0, startY = 0;
      let lastX = 0, lastY = 0;
      let startTime = 0;
      let wheelCooldown = 0;

      el.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button, input, a')) return;
        dragging = true;
        startX = lastX = e.clientX;
        startY = lastY = e.clientY;
        startTime = performance.now();
        el.setPointerCapture?.(e.pointerId);
      });

      el.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        scene.applyDrag(dx, dy);
      });

      const endDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        const totalDx = e.clientX - startX;
        const totalDy = e.clientY - startY;
        const elapsed = performance.now() - startTime;
        // Quick intentional sideways flick switches the active 3D bottle!
        if (elapsed < 320 && Math.abs(totalDx) > 85 && Math.abs(totalDx) > Math.abs(totalDy) * 1.4) {
          scene.stepBottle(totalDx < 0 ? 1 : -1);
        }
      };

      el.addEventListener('pointerup', endDrag);
      el.addEventListener('pointercancel', endDrag);

      // Horizontal trackpad scroll or Shift + Wheel cycles bottles sideways!
      el.addEventListener(
        'wheel',
        (e) => {
          const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
          if (!isHorizontal) return;
          const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          if (Math.abs(delta) < 12) return;
          e.preventDefault();
          const now = performance.now();
          if (now - wheelCooldown > 360) {
            wheelCooldown = now;
            scene.stepBottle(delta > 0 ? 1 : -1);
          }
        },
        { passive: false }
      );
    }

    bindInteractiveZone(document.getElementById('hero-3d-zone'));
    bindInteractiveZone(document.getElementById('stage-3d-zone'));

    // Gentle viewport mouse parallax
    window.addEventListener(
      'pointermove',
      (e) => {
        scene.mouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
        scene.mouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      },
      { passive: true }
    );

    // Carousel slides click
    slides.forEach((slide, idx) => {
      slide.addEventListener('click', () => scene.selectBottle(idx, true));
    });

    // Prev / Next controls (Hero + Carousel)
    document.querySelectorAll('[data-bottle-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dir = Number(btn.getAttribute('data-bottle-step')) || 1;
        scene.stepBottle(dir);
      });
    });

    // Add active 3D bottle to order bag
    const addActiveBottleBtn = document.getElementById('dossier-add-btn');
    if (addActiveBottleBtn) {
      addActiveBottleBtn.addEventListener('click', () => {
        const spec = bottles[scene.activeIndex];
        if (spec) addToBag(`bottle-${spec.id}`, spec.name, spec.volume);
      });
    }

    // Interactive 3D Stage Effect Toggles
    const btnPour = document.getElementById('btn-toggle-pour');
    const btnZoom = document.getElementById('btn-toggle-zoom');
    const btnIce = document.getElementById('btn-toggle-ice');
    const btnMotion = document.getElementById('btn-toggle-motion');

    if (btnPour) {
      btnPour.addEventListener('click', () => {
        const on = scene.togglePour();
        btnPour.setAttribute('aria-pressed', String(on));
      });
    }

    if (btnZoom) {
      btnZoom.addEventListener('click', () => {
        const on = scene.toggleZoom();
        btnZoom.setAttribute('aria-pressed', String(on));
      });
    }

    if (btnIce) {
      btnIce.addEventListener('click', () => {
        const on = scene.toggleExtraIce();
        btnIce.setAttribute('aria-pressed', String(on));
      });
    }

    // WCAG 2.2.2 Pause / Play persistent 3D motion control (no aria-pressed when label swaps)
    if (btnMotion) {
      const updateMotionLabel = () => {
        btnMotion.textContent = scene.paused ? 'Animar 3D' : 'Pausar 3D';
      };
      updateMotionLabel();
      btnMotion.addEventListener('click', () => {
        scene.togglePaused();
        updateMotionLabel();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Progressive Fallbacks, Header Scroll Shrink & Dialog Helpers
     ------------------------------------------------------------------------ */
  function initShellAndFallbacks() {
    const header = document.getElementById('site-header');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const nav = document.getElementById('primary-nav');

    // Header shrink & scroll progress fallback (when CSS scroll() timeline unavailable)
    const needsProgressFallback = !CSS.supports('animation-timeline: scroll(root)');
    const onScroll = () => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 32);
      if (needsProgressFallback) {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        document.documentElement.style.setProperty('--scroll-progress', String(window.scrollY / max));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Mobile Nav Toggle
    if (mobileBtn && nav) {
      mobileBtn.addEventListener('click', () => {
        const open = nav.classList.toggle('is-open');
        mobileBtn.setAttribute('aria-expanded', String(open));
      });
      nav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          nav.classList.remove('is-open');
          mobileBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Modern Web Guidance: IntersectionObserver fallback ONLY when native view() timeline is unsupported
    if (
      !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
      window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    ) {
      const revealEls = document.querySelectorAll('.reveal-on-scroll');
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('reveal-fallback-visible');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((el) => {
        el.classList.add('reveal-fallback-hidden');
        io.observe(el);
      });
    }

    // Modern Web Guidance: Light-dismiss fallback for <dialog closedby="any"> on Safari
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => {
          pressedOutside = outside(e, dialog);
        });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && outside(e, dialog)) dialog.close('dismiss');
        });
      });
    }

    // Order Bag form bindings
    const orderMode = document.getElementById('order-mode');
    const bairroWrap = document.getElementById('bairro-field-wrap');
    const orderBairro = document.getElementById('order-bairro');
    const orderObs = document.getElementById('order-obs');

    const syncOrderPreview = () => {
      if (bairroWrap && orderMode) {
        bairroWrap.hidden = orderMode.value !== 'entrega';
      }
      renderBagDialog();
    };
    orderMode?.addEventListener('change', syncOrderPreview);
    orderBairro?.addEventListener('input', syncOrderPreview);
    orderObs?.addEventListener('input', syncOrderPreview);

    const copyBtn = document.getElementById('copy-order-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const text = buildOrderMessage();
        try {
          await navigator.clipboard.writeText(text);
          showToast('Lista do pedido copiada! Cole no Direct do Instagram ou WhatsApp.');
        } catch (_) {
          showToast('Copie o texto do resumo acima para enviar à Point Vip.');
        }
      });
    }

    const clearBagBtn = document.getElementById('clear-bag-btn');
    if (clearBagBtn) {
      clearBagBtn.addEventListener('click', () => {
        bag = [];
        saveBag();
        showToast('Lista de pedido limpa.');
      });
    }

    updateBagBadge();
    renderBagDialog();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initShellAndFallbacks();
    initSceneAndCarousel();
    initCopaoBuilder();
    initCatalog();
  });
})();
