/* ==========================================================================
   Distribuidora Point Vip — Compliance Google (Consent Mode v2), LGPD e +18
   Site institucional sem checkout: gerencia preferências locais de privacidade
   e verificação de maioridade (+18) em conformidade com Google e LGPD.
   ========================================================================== */
(function () {
  'use strict';

  const CONSENT_KEY = 'pointvip_consent_v2';
  const AGE_KEY = 'pointvip_age_verified_v1';
  const POLICY_VERSION = '2026.2';

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;

  // Google Consent Mode v2 — padrão seguro (denied) antes da escolha do visitante
  gtag('consent', 'default', {
    ad_storage: 'denied',
    analytics_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'granted',
    personalization_storage: 'denied',
    security_storage: 'granted',
    wait_for_update: 500
  });

  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function buildGoogleSignals(prefs) {
    return {
      ad_storage: prefs.marketing ? 'granted' : 'denied',
      analytics_storage: prefs.analytics ? 'granted' : 'denied',
      ad_user_data: prefs.marketing ? 'granted' : 'denied',
      ad_personalization: prefs.personalization ? 'granted' : 'denied',
      functionality_storage: 'granted',
      personalization_storage: prefs.personalization ? 'granted' : 'denied',
      security_storage: 'granted'
    };
  }

  function showToast(msg) {
    const toast = document.getElementById('pv-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove('is-visible'), 3200);
  }

  function updateStatusBoard(signals) {
    document.querySelectorAll('[data-consent-signal]').forEach((el) => {
      const key = el.getAttribute('data-consent-signal');
      const val = signals[key] || 'denied';
      el.textContent = val === 'granted' ? 'CONCEDIDO (granted)' : 'NEGADO (denied)';
      el.classList.toggle('is-granted', val === 'granted');
      el.classList.toggle('is-denied', val !== 'granted');
    });
  }

  function applyConsent(prefs, silent) {
    const record = {
      version: POLICY_VERSION,
      updatedAt: new Date().toISOString(),
      essential: true,
      analytics: Boolean(prefs.analytics),
      marketing: Boolean(prefs.marketing),
      personalization: Boolean(prefs.personalization)
    };
    const signals = buildGoogleSignals(record);
    record.googleConsentModeV2 = signals;
    writeJson(CONSENT_KEY, record);

    gtag('consent', 'update', signals);
    window.dataLayer.push({
      event: 'pointvip_consent_updated',
      consent_version: POLICY_VERSION,
      ...signals
    });

    updateStatusBoard(signals);
    syncCheckboxes(record);

    const banner = document.getElementById('cookie-banner');
    if (banner) banner.hidden = true;

    if (!silent) {
      showToast('Preferências de privacidade e Google Consent Mode v2 atualizadas.');
    }
    return record;
  }

  function syncCheckboxes(record) {
    const map = {
      'pref-analytics': record.analytics,
      'pref-marketing': record.marketing,
      'pref-personalization': record.personalization
    };
    Object.entries(map).forEach(([id, checked]) => {
      const input = document.getElementById(id);
      if (input) input.checked = Boolean(checked);
    });
  }

  function openPreferencesModal() {
    const dialog = document.getElementById('cookie-dialog');
    if (!dialog) return;
    const saved = readJson(CONSENT_KEY) || {
      analytics: false,
      marketing: false,
      personalization: false
    };
    syncCheckboxes(saved);
    if (typeof dialog.showModal === 'function' && !dialog.open) {
      dialog.showModal();
    }
  }

  function exportUserData() {
    const payload = {
      controlador: 'Distribuidora Point Vip — Ibiporã, PR',
      tipoSite: 'Vitrine institucional informativa (sem checkout ou coleta cadastral)',
      exportadoEm: new Date().toISOString(),
      versaoPolitica: POLICY_VERSION,
      consentimentoCookies: readJson(CONSENT_KEY) || { status: 'não registrado (padrão negado)' },
      verificacaoMaioridade18: readJson(AGE_KEY) || { status: 'não registrada' },
      direitoLgpd: 'Art. 18 da Lei nº 13.709/2018 (Portabilidade e Acesso aos Dados Locais)'
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meus-dados-distribuidora-point-vip.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Arquivo JSON com suas preferências locais baixado (LGPD Art. 18).');
  }

  function eraseUserData() {
    try {
      localStorage.removeItem(CONSENT_KEY);
      localStorage.removeItem(AGE_KEY);
    } catch (_) {}

    const resetSignals = buildGoogleSignals({
      analytics: false,
      marketing: false,
      personalization: false
    });
    gtag('consent', 'update', resetSignals);
    updateStatusBoard(resetSignals);
    syncCheckboxes({ analytics: false, marketing: false, personalization: false });

    const banner = document.getElementById('cookie-banner');
    if (banner) banner.hidden = false;
    showToast('Todas as preferências locais foram apagadas com segurança.');
  }

  function initCompliance() {
    const savedConsent = readJson(CONSENT_KEY);
    const banner = document.getElementById('cookie-banner');

    if (savedConsent && savedConsent.googleConsentModeV2) {
      gtag('consent', 'update', savedConsent.googleConsentModeV2);
      updateStatusBoard(savedConsent.googleConsentModeV2);
      syncCheckboxes(savedConsent);
      if (banner) banner.hidden = true;
    } else {
      updateStatusBoard(
        buildGoogleSignals({ analytics: false, marketing: false, personalization: false })
      );
      if (banner) banner.hidden = false;
    }

    // Age Gate (+18) — obrigatório para vitrine de bebidas alcoólicas
    const ageDialog = document.getElementById('age-gate-dialog');
    const ageSaved = readJson(AGE_KEY);
    if (ageDialog && (!ageSaved || !ageSaved.verified)) {
      if (typeof ageDialog.showModal === 'function' && !ageDialog.open) {
        ageDialog.showModal();
      }
      ageDialog.addEventListener('cancel', (e) => e.preventDefault());
    }

    const btnAgeYes = document.getElementById('age-confirm-btn');
    const btnAgeNo = document.getElementById('age-deny-btn');
    const ageMsg = document.getElementById('age-denied-msg');

    if (btnAgeYes && ageDialog) {
      btnAgeYes.addEventListener('click', () => {
        writeJson(AGE_KEY, { verified: true, verifiedAt: new Date().toISOString() });
        ageDialog.close();
      });
    }

    if (btnAgeNo && ageMsg) {
      btnAgeNo.addEventListener('click', () => {
        ageMsg.hidden = false;
      });
    }

    // Banner buttons (equal prominence)
    document.getElementById('cookie-accept-all')?.addEventListener('click', () => {
      applyConsent({ analytics: true, marketing: true, personalization: true });
    });

    document.getElementById('cookie-reject-all')?.addEventListener('click', () => {
      applyConsent({ analytics: false, marketing: false, personalization: false });
    });

    document.getElementById('cookie-customize-btn')?.addEventListener('click', openPreferencesModal);

    // Preferences dialog buttons
    const cookieDialog = document.getElementById('cookie-dialog');
    document.getElementById('cookie-dialog-close')?.addEventListener('click', () => cookieDialog?.close());

    document.getElementById('cookie-save-prefs')?.addEventListener('click', () => {
      applyConsent({
        analytics: document.getElementById('pref-analytics')?.checked,
        marketing: document.getElementById('pref-marketing')?.checked,
        personalization: document.getElementById('pref-personalization')?.checked
      });
      cookieDialog?.close();
    });

    document.getElementById('cookie-dialog-reject')?.addEventListener('click', () => {
      applyConsent({ analytics: false, marketing: false, personalization: false });
      cookieDialog?.close();
    });

    document.getElementById('cookie-dialog-accept')?.addEventListener('click', () => {
      applyConsent({ analytics: true, marketing: true, personalization: true });
      cookieDialog?.close();
    });

    // Global openers & LGPD actions
    document.querySelectorAll('[data-open-cookies]').forEach((btn) => {
      btn.addEventListener('click', openPreferencesModal);
    });
    document.querySelectorAll('[data-export-lgpd]').forEach((btn) => {
      btn.addEventListener('click', exportUserData);
    });
    document.querySelectorAll('[data-erase-lgpd]').forEach((btn) => {
      btn.addEventListener('click', eraseUserData);
    });
  }

  window.PointVipCompliance = {
    openPreferences: openPreferencesModal,
    exportData: exportUserData,
    eraseData: eraseUserData,
    showToast
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCompliance);
  } else {
    initCompliance();
  }
})();
