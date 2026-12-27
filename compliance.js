/* ==========================================================================
   DISTRIBUIDORA POINT VIP — Google Consent Mode v2, Cookies, LGPD & +18 Gate
   100% Functional Compliance Engine (No dark patterns, real cookies, receipts)
   ========================================================================== */

(() => {
  'use strict';

  const CONSENT_COOKIE = 'pv_consent_v2';
  const CONSENT_STORAGE = 'pointvip_consent_v2';
  const AGE_COOKIE = 'pv_age_18';
  const AGE_STORAGE = 'pointvip_age_verified';
  const POLICY_VERSION = '2026.1';

  // Ensure Google Consent Mode v2 dataLayer & gtag are initialized BEFORE any tag
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;

  const gpcDetected =
    navigator.globalPrivacyControl === true ||
    navigator.doNotTrack === '1' ||
    window.doNotTrack === '1';

  // Default state required by Google Consent Mode v2 (strict opt-in)
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
    wait_for_update: 500
  });

  function setCookie(name, value, days) {
    const maxAge = days * 86400;
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    try {
      document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
    } catch (_) {
      // Fallback gracefully on restricted origins
    }
  }

  function getCookie(name) {
    const prefix = name + '=';
    const parts = (document.cookie || '').split(';');
    for (let i = 0; i < parts.length; i++) {
      const c = parts[i].trim();
      if (c.startsWith(prefix)) {
        try {
          return decodeURIComponent(c.slice(prefix.length));
        } catch (_) {
          return null;
        }
      }
    }
    return null;
  }

  function deleteCookie(name) {
    try {
      document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
    } catch (_) {
      // Ignore on restricted origins
    }
  }

  function generateReceiptId() {
    const seg = () => Math.random().toString(36).slice(2, 6).toUpperCase();
    return `PV-${seg()}-${seg()}`;
  }

  function loadStoredConsent() {
    try {
      const raw = localStorage.getItem(CONSENT_STORAGE) || getCookie(CONSENT_COOKIE);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === POLICY_VERSION) return parsed;
    } catch (_) {
      return null;
    }
    return null;
  }

  function loadAgeVerified() {
    try {
      return localStorage.getItem(AGE_STORAGE) === '1' || getCookie(AGE_COOKIE) === '1';
    } catch (_) {
      return getCookie(AGE_COOKIE) === '1';
    }
  }

  let currentConsent = loadStoredConsent();
  let gaLoaded = false;

  function applyGoogleConsentMode(consentObj) {
    const analytics = consentObj && consentObj.analytics ? 'granted' : 'denied';
    const ads = consentObj && consentObj.ads ? 'granted' : 'denied';
    const personalization = consentObj && consentObj.personalization ? 'granted' : 'denied';

    window.gtag('consent', 'update', {
      analytics_storage: analytics,
      ad_storage: ads,
      ad_user_data: ads,
      ad_personalization: personalization,
      functionality_storage: 'granted',
      security_storage: 'granted'
    });

    window.dataLayer.push({
      event: 'pointvip_consent_updated',
      consent_id: consentObj ? consentObj.consentId : 'default',
      analytics_storage: analytics,
      ad_storage: ads,
      ad_personalization: personalization
    });

    // Optional: load GA4 ONLY when user explicitly granted analytics AND site owner configured Measurement ID
    const cfg = window.POINT_VIP_CONFIG || {};
    if (analytics === 'granted' && cfg.ga4MeasurementId && !gaLoaded) {
      gaLoaded = true;
      const s = document.createElement('script');
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4MeasurementId)}`;
      document.head.appendChild(s);
      window.gtag('js', new Date());
      window.gtag('config', cfg.ga4MeasurementId, { anonymize_ip: true });
    }
  }

  function saveConsent({ analytics, ads, personalization }, sourceLabel) {
    const record = {
      version: POLICY_VERSION,
      consentId: (currentConsent && currentConsent.consentId) || generateReceiptId(),
      timestamp: new Date().toISOString(),
      source: sourceLabel,
      necessary: true,
      analytics: Boolean(analytics),
      ads: Boolean(ads),
      personalization: Boolean(personalization),
      gpcDetected
    };
    currentConsent = record;
    const serialized = JSON.stringify(record);
    try {
      localStorage.setItem(CONSENT_STORAGE, serialized);
    } catch (_) {
      // Safe fallback
    }
    setCookie(CONSENT_COOKIE, serialized, 180);
    applyGoogleConsentMode(record);
    syncComplianceUI();
    window.dispatchEvent(new CustomEvent('pointvip:consentchange', { detail: record }));
    return record;
  }

  function syncComplianceUI() {
    const analyticsEl = document.getElementById('status-analytics');
    const adsEl = document.getElementById('status-ads');
    const persEl = document.getElementById('status-personalization');
    const receiptEl = document.getElementById('status-receipt');

    const aOn = Boolean(currentConsent && currentConsent.analytics);
    const adOn = Boolean(currentConsent && currentConsent.ads);
    const pOn = Boolean(currentConsent && currentConsent.personalization);

    const setTile = (el, on, labelOn, labelOff) => {
      if (!el) return;
      el.textContent = on ? labelOn : labelOff;
      el.classList.toggle('is-granted', on);
      el.classList.toggle('is-denied', !on);
    };

    setTile(analyticsEl, aOn, 'Permitido (granted)', 'Bloqueado (denied)');
    setTile(adsEl, adOn, 'Permitido (granted)', 'Bloqueado (denied)');
    setTile(persEl, pOn, 'Permitido (granted)', 'Bloqueado (denied)');

    if (receiptEl) {
      if (currentConsent) {
        const dt = new Date(currentConsent.timestamp);
        const dateStr = Number.isNaN(dt.getTime())
          ? ''
          : ` · ${dt.toLocaleDateString('pt-BR')} ${dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
        receiptEl.textContent = `${currentConsent.consentId}${dateStr}`;
      } else {
        receiptEl.textContent = gpcDetected
          ? 'Padrão restrito (GPC/DNT ativo)'
          : 'Aguardando escolha (padrão negado)';
      }
    }

    // Sync toggle switches inside Cookie Preferences Dialog
    const chkAnalytics = document.getElementById('toggle-analytics');
    const chkAds = document.getElementById('toggle-ads');
    const chkPers = document.getElementById('toggle-personalization');
    if (chkAnalytics) chkAnalytics.checked = aOn;
    if (chkAds) chkAds.checked = adOn;
    if (chkPers) chkPers.checked = pOn;
  }

  function showBannerIfNeeded() {
    const banner = document.getElementById('cookie-banner');
    if (!banner) return;
    if (!currentConsent && loadAgeVerified()) {
      banner.hidden = false;
    } else {
      banner.hidden = true;
    }
  }

  function notifyToast(msg) {
    window.dispatchEvent(new CustomEvent('pointvip:toast', { detail: msg }));
  }

  function initCompliance() {
    if (currentConsent) {
      applyGoogleConsentMode(currentConsent);
    }
    syncComplianceUI();

    const ageDialog = document.getElementById('age-gate-dialog');
    const ageConfirmBtn = document.getElementById('age-confirm-btn');
    const ageDenyBtn = document.getElementById('age-deny-btn');
    const ageUnderageMsg = document.getElementById('age-underage-msg');

    // Enforce +18 Age Gate on first visit (Brazilian Law 13.106/2015 + Google Alcohol Policy)
    if (ageDialog) {
      ageDialog.addEventListener('cancel', (ev) => {
        if (!loadAgeVerified()) {
          ev.preventDefault();
        }
      });

      if (!loadAgeVerified()) {
        try {
          ageDialog.showModal();
        } catch (_) {
          ageDialog.setAttribute('open', '');
        }
      } else {
        showBannerIfNeeded();
      }

      if (ageConfirmBtn) {
        ageConfirmBtn.addEventListener('click', () => {
          try {
            localStorage.setItem(AGE_STORAGE, '1');
          } catch (_) {
            // Safe fallback
          }
          setCookie(AGE_COOKIE, '1', 30);
          ageDialog.close('verified');
          showBannerIfNeeded();
          notifyToast('Maioridade confirmada (+18). Beba com moderação.');
        });
      }

      if (ageDenyBtn) {
        ageDenyBtn.addEventListener('click', () => {
          if (ageUnderageMsg) {
            ageUnderageMsg.hidden = false;
          }
        });
      }
    } else {
      showBannerIfNeeded();
    }

    // Cookie Banner Actions (equal prominence buttons)
    const banner = document.getElementById('cookie-banner');
    const btnAcceptAll = document.getElementById('cookie-accept-all');
    const btnRejectAll = document.getElementById('cookie-reject-all');
    const btnCustomize = document.getElementById('cookie-customize-btn');
    const cookieDialog = document.getElementById('cookie-prefs-dialog');

    if (btnAcceptAll) {
      btnAcceptAll.addEventListener('click', () => {
        saveConsent({ analytics: true, ads: true, personalization: true }, 'banner_accept_all');
        if (banner) banner.hidden = true;
        notifyToast('Preferências salvas: todos os cookies ativados (Google Consent Mode v2).');
      });
    }

    if (btnRejectAll) {
      btnRejectAll.addEventListener('click', () => {
        saveConsent({ analytics: false, ads: false, personalization: false }, 'banner_reject_optional');
        if (banner) banner.hidden = true;
        notifyToast('Apenas cookies essenciais mantidos. Rastreamento bloqueado.');
      });
    }

    if (btnCustomize && cookieDialog) {
      btnCustomize.addEventListener('click', () => {
        syncComplianceUI();
        cookieDialog.showModal();
      });
    }

    // Cookie Preferences Dialog Actions
    const btnSavePrefs = document.getElementById('save-cookie-prefs');
    const btnModalAcceptAll = document.getElementById('modal-accept-all');
    const btnModalRejectAll = document.getElementById('modal-reject-all');

    if (btnSavePrefs && cookieDialog) {
      btnSavePrefs.addEventListener('click', () => {
        const analytics = Boolean(document.getElementById('toggle-analytics')?.checked);
        const ads = Boolean(document.getElementById('toggle-ads')?.checked);
        const personalization = Boolean(document.getElementById('toggle-personalization')?.checked);
        saveConsent({ analytics, ads, personalization }, 'preferences_modal');
        if (banner) banner.hidden = true;
        cookieDialog.close('saved');
        notifyToast('Preferências granulares de cookies atualizadas.');
      });
    }

    if (btnModalAcceptAll && cookieDialog) {
      btnModalAcceptAll.addEventListener('click', () => {
        saveConsent({ analytics: true, ads: true, personalization: true }, 'modal_accept_all');
        if (banner) banner.hidden = true;
        cookieDialog.close('accepted');
        notifyToast('Todos os cookies opcionais ativados.');
      });
    }

    if (btnModalRejectAll && cookieDialog) {
      btnModalRejectAll.addEventListener('click', () => {
        saveConsent({ analytics: false, ads: false, personalization: false }, 'modal_reject_all');
        if (banner) banner.hidden = true;
        cookieDialog.close('rejected');
        notifyToast('Cookies opcionais recusados.');
      });
    }

    // Open any legal or cookie dialog from buttons across page/footer
    document.querySelectorAll('[data-open-dialog]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const id = trigger.getAttribute('data-open-dialog');
        const dlg = id ? document.getElementById(id) : null;
        if (dlg && typeof dlg.showModal === 'function') {
          if (id === 'cookie-prefs-dialog') syncComplianceUI();
          dlg.showModal();
        }
      });
    });

    // LGPD Art. 18 — Functional Local Data Export & Immediate Erasure Controls
    const btnExportData = document.getElementById('lgpd-export-btn');
    const btnEraseData = document.getElementById('lgpd-erase-btn');

    if (btnExportData) {
      btnExportData.addEventListener('click', () => {
        const payload = {
          controlador: 'Distribuidora Point Vip — Ibiporã, PR',
          geradoEm: new Date().toISOString(),
          politicaVersao: POLICY_VERSION,
          consentimentoGoogleV2: currentConsent || 'Não registrado (padrão: denied)',
          maioridadeConfirmada: loadAgeVerified(),
          sacolaLocal: (() => {
            try {
              return JSON.parse(localStorage.getItem('pointvip_bag') || '[]');
            } catch (_) {
              return [];
            }
          })()
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `meus-dados-point-vip-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        notifyToast('Relatório dos seus dados locais (LGPD) exportado em JSON.');
      });
    }

    if (btnEraseData) {
      btnEraseData.addEventListener('click', () => {
        try {
          localStorage.removeItem(CONSENT_STORAGE);
          localStorage.removeItem('pointvip_bag');
        } catch (_) {
          // Ignore
        }
        deleteCookie(CONSENT_COOKIE);
        currentConsent = null;
        applyGoogleConsentMode(null);
        syncComplianceUI();
        if (banner) banner.hidden = false;
        window.dispatchEvent(new CustomEvent('pointvip:bagcleared'));
        notifyToast('Dados locais e consentimentos opcionais apagados (LGPD Art. 18).');
      });
    }
  }

  window.PointVipCompliance = {
    getConsent: () => currentConsent,
    saveConsent,
    openCookiePreferences: () => {
      const d = document.getElementById('cookie-prefs-dialog');
      if (d) {
        syncComplianceUI();
        d.showModal();
      }
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCompliance);
  } else {
    initCompliance();
  }
})();
