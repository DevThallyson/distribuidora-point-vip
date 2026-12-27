/* ==========================================================================
   Distribuidora Point Vip — Controlador Interativo Institucional (v2)
   Conecta:
     - Modelos 3D reais do SketchUp (window.PointVip3D)
     - Copão 700ml 3D Interativo (window.PointVipCopao3D)
     - Vitrine informativa filtrável (sem carrinho / sem pedidos)
     - Controle acessível de Pausa 3D (WCAG 2.2.2)
   ========================================================================== */
(function () {
  'use strict';

  function notify(msg) {
    if (window.PointVipCompliance && typeof window.PointVipCompliance.showToast === 'function') {
      window.PointVipCompliance.showToast(msg);
    }
  }

  function updateBottleHUD(index, spec) {
    const titleEl = document.getElementById('active-bottle-name');
    const catEl = document.getElementById('active-bottle-cat');
    const notesEl = document.getElementById('active-bottle-notes');

    if (titleEl && spec) titleEl.textContent = spec.name;
    if (catEl && spec) catEl.textContent = `${spec.category} • ${spec.tag}`;
    if (notesEl && spec && Array.isArray(spec.notes)) {
      notesEl.innerHTML = spec.notes.map((line) => `<li>${line}</li>`).join('');
    }

    document.querySelectorAll('.bottle-tab').forEach((btn) => {
      const active = Number(btn.getAttribute('data-bottle-index')) === index;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function initBottleControls() {
    const progressChip = document.getElementById('model-status-text');

    window.addEventListener('pointvip:models-progress', (e) => {
      const { loaded, total } = e.detail || {};
      if (!progressChip) return;
      if (loaded >= total) {
        progressChip.textContent = `${total}/${total} Modelos 3D SketchUp prontos`;
      } else {
        progressChip.textContent = `Carregando modelos 3D (${loaded}/${total})…`;
      }
    });

    window.addEventListener('pointvip:bottle-change', (e) => {
      const { index, spec } = e.detail || {};
      updateBottleHUD(index, spec);
    });

    document.querySelectorAll('.bottle-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-bottle-index')) || 0;
        window.PointVip3D?.selectBottle(idx);
      });
    });

    document.getElementById('stage-prev')?.addEventListener('click', () => {
      window.PointVip3D?.stepBottle(-1);
    });

    document.getElementById('stage-next')?.addEventListener('click', () => {
      window.PointVip3D?.stepBottle(1);
    });

    const yawSlider = document.getElementById('bottle-yaw-slider');
    const yawValue = document.getElementById('bottle-yaw-value');
    if (yawSlider) {
      yawSlider.addEventListener('input', () => {
        const deg = Number(yawSlider.value) || 0;
        if (yawValue) yawValue.textContent = `${deg}°`;
        window.PointVip3D?.setDragYaw((deg * Math.PI) / 180);
      });
    }

    const btnPour = document.getElementById('btn-pour-3d');
    btnPour?.addEventListener('click', () => {
      const active = window.PointVip3D?.togglePour();
      btnPour.classList.toggle('is-active', Boolean(active));
      notify(active ? 'Garrafa inclinada em modo servir!' : 'Garrafa alinhada na vertical.');
    });

    const btnZoom = document.getElementById('btn-zoom-3d');
    btnZoom?.addEventListener('click', () => {
      const active = window.PointVip3D?.toggleZoom();
      btnZoom.classList.toggle('is-active', Boolean(active));
      notify(active ? 'Zoom ativado nos detalhes do rótulo.' : 'Enquadramento panorâmico restaurado.');
    });

    const btnIce = document.getElementById('btn-ice-3d');
    btnIce?.addEventListener('click', () => {
      const active = window.PointVip3D?.toggleExtraIce();
      btnIce.classList.toggle('is-active', Boolean(active));
      notify(active ? 'Chuva de cubos de gelo 3D ativada!' : 'Gelo orbital em modo suave.');
    });

    document.getElementById('btn-reset-3d')?.addEventListener('click', () => {
      window.PointVip3D?.resetView();
      if (yawSlider) yawSlider.value = '0';
      if (yawValue) yawValue.textContent = '0°';
      btnPour?.classList.remove('is-active');
      btnZoom?.classList.remove('is-active');
      notify('Ângulo das garrafas 3D resetado.');
    });

    // Global WCAG 2.2.2 Pause 3D toggle (pauses BOTH bottles and 700ml Copão)
    const pauseBtn = document.getElementById('toggle-motion-btn');
    pauseBtn?.addEventListener('click', () => {
      const paused = window.PointVip3D?.togglePause();
      window.PointVipCopao3D?.setPaused(paused);
      pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      pauseBtn.textContent = paused ? 'Retomar 3D' : 'Pausar 3D';
      notify(paused ? 'Animações 3D pausadas.' : 'Animações 3D retomadas.');
    });
  }

  function initCopaoControls() {
    const titleEl = document.getElementById('copao-live-title');
    const descEl = document.getElementById('copao-live-desc');
    const badgeEl = document.getElementById('copao-live-ice-badge');

    document.querySelectorAll('[data-copao-drink]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-copao-drink');
        const preset = window.PointVipCopao3D?.setDrink(key);
        document.querySelectorAll('[data-copao-drink]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (preset) {
          if (titleEl) titleEl.textContent = preset.name;
          if (descEl) descEl.textContent = preset.desc;
        }
      });
    });

    document.querySelectorAll('[data-copao-ice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-copao-ice');
        const preset = window.PointVipCopao3D?.setIce(key);
        document.querySelectorAll('[data-copao-ice]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (preset && badgeEl) {
          badgeEl.textContent = `700ml • ${preset.name}`;
        }
      });
    });

    document.getElementById('copao-btn-shake')?.addEventListener('click', () => {
      window.PointVipCopao3D?.triggerShake();
      notify('Copão 700ml agitado! Gelo e bolhas em movimento.');
    });

    document.getElementById('copao-btn-ice-drop')?.addEventListener('click', () => {
      window.PointVipCopao3D?.triggerIceDrop();
      notify('Chuva de gelo 3D direto no copão!');
    });

    document.getElementById('copao-btn-cheers')?.addEventListener('click', () => {
      window.PointVipCopao3D?.triggerCheers();
      notify('Tim-tim! Brinde Point Vip em Ibiporã.');
    });

    document.getElementById('copao-btn-reset')?.addEventListener('click', () => {
      window.PointVipCopao3D?.resetView();
    });
  }

  function initVitrineFilter() {
    const filterBtns = document.querySelectorAll('[data-vitrine-filter]');
    const cards = document.querySelectorAll('.showcase-card[data-cat]');

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-vitrine-filter');
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        cards.forEach((card) => {
          const match = cat === 'todos' || card.getAttribute('data-cat') === cat;
          card.hidden = !match;
        });
      });
    });
  }

  function init() {
    initBottleControls();
    initCopaoControls();
    initVitrineFilter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
