// ==UserScript==
// @name         Twitter/X to Nitter Redirect
// @namespace    http://tampermonkey.net/
// @version      2.5
// @description Redirects x.com/twitter.com to Nitter with instance selector.
// @author       alvarosdev
// @match        *://twitter.com/*
// @match        *://www.twitter.com/*
// @match        *://x.com/*
// @match        *://www.x.com/*
// @match        *://nitter.net/*
// @match        *://nitter.poast.org/*
// @match        *://xcancel.com/*
// @match        *://nitter.catsarch.com/*
// @match        *://nitter.tiekoetter.com/*
// @match        *://lightbrd.com/*
// @match        *://nitter.space/*
// @match        *://nitter.privacyredirect.com/*
// @match        *://nuku.trabun.org/*
// @run-at       document-start
// @grant        GM_setValue
// @grant        GM_getValue
// @icon         https://nitter.net/favicon.ico
// @license      MIT
// ==/UserScript==

(function () {
  "use strict";

  const INSTANCES_KEY = "nitter_selected_instance";
  const REDIRECT_KEY = "nitter_redirect_enabled";
  const SCRIPT_NAME = "Twitter/X to Nitter Redirect";
  const SCRIPT_VERSION = "2.5";

  const instances = [
    { name: "nitter.net", flag: "🇳🇱" },
    { name: "nitter.poast.org", flag: "🇺🇸" },
    { name: "xcancel.com", flag: "🇺🇸" },
    { name: "nitter.catsarch.com", flag: "🇺🇸/🇩🇪" },
    { name: "nitter.tiekoetter.com", flag: "🇩🇪" },
    { name: "lightbrd.com", flag: "🇹🇷" },
    { name: "nitter.space", flag: "🇺🇸" },
    { name: "nitter.privacyredirect.com", flag: "🇫🇮" },
    { name: "nuku.trabun.org", flag: "🇨🇱" },
  ];

  const twitterRegex = /\/\/(www\.)?(twitter|x)\.com/;
  const nitterRegex = /\/\/([a-z0-9-]+\.[a-z]{2,})/i;

  const STYLES = `
        .ntr-btn {
            position: fixed;
            right: 20px;
            bottom: 20px;
            background: #18181b;
            border: 1px solid #3f3f46;
            color: #a1a1aa;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            font-weight: 600;
            font-size: 13px;
            padding: 10px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.25s ease;
            border-radius: 50%;
            width: 42px;
            height: 42px;
            z-index: 999999;
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        }

        .ntr-btn:hover {
            background: #27272a;
            border-color: #f97316;
            color: #fafafa;
            box-shadow: 0 4px 12px rgba(249, 115, 22, 0.15);
        }

        .ntr-btn:active {
            transition-duration: 0.1s;
        }

        .ntr-btn-icon {
            width: 18px;
            height: 18px;
            flex-shrink: 0;
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='%23fafafa'%3E%3Cpath d='M18 14a4 4 0 1 1 -3.995 4.2l-.005 -.2l.005 -.2a4 4 0 0 1 3.995 -3.8z' /%3E%3Cpath d='M16.707 2.293a1 1 0 0 1 .083 1.32l-.083 .094l-1.293 1.293h3.586a3 3 0 0 1 2.995 2.824l.005 .176v3a1 1 0 0 1 -1.993 .117l-.007 -.117v-3a1 1 0 0 0 -.883 -.993l-.117 -.007h-3.585l1.292 1.293a1 1 0 0 1 -1.32 1.497l-.094 -.083l-3 -3a.98 .98 0 0 1 -.28 -.872l.036 -.146l.04 -.104c.058 -.126 .14 -.24 .245 -.334l2.959 -2.958a1 1 0 0 1 1.414 0z' /%3E%3Cpath d='M3 12a1 1 0 0 1 .993 .883l.007 .117v3a1 1 0 0 0 .883 .993l.117 .007h3.585l-1.292 -1.293a1 1 0 0 1 -.083 -1.32l.083 -.094a1 1 0 0 1 1.32 -.083l.094 .083l3 3a.98 .98 0 0 1 .28 .872l-.036 .146l-.04 .104a1.02 1.02 0 0 1 -.245 .334l-2.959 2.958a1 1 0 0 1 -1.497 -1.32l.083 -.094l1.291 -1.293h-3.584a3 3 0 0 1 -2.995 -2.824l-.005 -.176v-3a1 1 0 0 1 1 -1z' /%3E%3Cpath d='M6 2a4 4 0 1 1 -3.995 4.2l-.005 -.2l.005 -.2a4 4 0 0 1 3.995 -3.8z' /%3E%3C/svg%3E");
            background-size: contain;
            background-repeat: no-repeat;
            filter: brightness(0.5);
            transition: filter 0.25s ease;
        }

        .ntr-btn:hover .ntr-btn-icon {
            filter: brightness(1);
        }

        .ntr-btn-text {
            white-space: nowrap;
            opacity: 0;
            transition: opacity 0.3s ease;
        }

        .ntr-btn:hover .ntr-btn-text {
            opacity: 1;
        }

        .ntr-btn.disabled {
            border-color: #27272a;
            opacity: 0.6;
        }

        .ntr-btn.disabled:hover {
            border-color: #f97316;
            opacity: 1;
        }

        .ntr-popup-container {
            position: fixed;
            right: 20px;
            bottom: 70px;
            background: #18181b;
            border: 1px solid #3f3f46;
            border-radius: 10px;
            width: 280px;
            overflow: hidden;
            box-shadow: 0 8px 32px rgba(0,0,0,0.5);
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            z-index: 999998;
            animation: ntr-popup-slideup 0.2s ease-out;
        }

        @keyframes ntr-popup-slideup {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .ntr-popup-header {
            padding: 12px 14px;
            border-bottom: 1px solid #3f3f46;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .ntr-popup-header h3 {
            margin: 0;
            color: #fafafa;
            font-size: 13px;
            font-weight: 600;
        }

        .ntr-popup-close {
            background: none;
            border: none;
            color: #71717a;
            cursor: pointer;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 14px;
            transition: all 0.2s;
        }

        .ntr-popup-close:hover {
            color: #fafafa;
            background: #3f3f46;
        }

        .ntr-popup-section {
            padding: 12px 14px;
        }

        .ntr-popup-section:last-child {
            display: flex;
            flex-direction: column;
            padding-bottom: 8px;
        }

        .ntr-popup-section + .ntr-popup-section {
            border-top: 1px solid #3f3f46;
        }

        .ntr-popup-label {
            color: #71717a;
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 8px;
            display: block;
        }

        .ntr-popup-version {
            color: #52525b;
            font-size: 9px;
            margin-top: auto;
            padding-top: 5px;
            align-self: center;
        }

        .ntr-popup-toggle-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .ntr-popup-toggle-label {
            color: #a1a1aa;
            font-size: 13px;
        }

        .ntr-popup-toggle {
            position: relative;
            width: 40px;
            height: 22px;
            background: #3f3f46;
            border-radius: 11px;
            cursor: pointer;
            transition: background 0.2s;
        }

        .ntr-popup-toggle.active {
            background: #f97316;
        }

        .ntr-popup-toggle::after {
            content: '';
            position: absolute;
            top: 3px;
            left: 3px;
            width: 16px;
            height: 16px;
            background: #fafafa;
            border-radius: 50%;
            transition: transform 0.2s;
        }

        .ntr-popup-toggle.active::after {
            transform: translateX(18px);
        }

        .ntr-popup-list {
            max-height: 200px;
            overflow-y: auto;
        }

        .ntr-popup-instance {
            display: flex;
            align-items: center;
            padding: 8px 10px;
            border-radius: 6px;
            cursor: pointer;
            transition: background 0.15s;
            gap: 8px;
        }

        .ntr-popup-instance:hover {
            background: #27272a;
        }

        .ntr-popup-instance.selected {
            background: #27272a;
            border: 1px solid #f97316;
        }

        .ntr-popup-instance-flag {
            font-size: 14px;
        }

        .ntr-popup-instance-name {
            flex: 1;
            color: #a1a1aa;
            font-size: 12px;
        }

        .ntr-popup-instance.selected .ntr-popup-instance-name {
            color: #fafafa;
        }

        .ntr-popup-instance .ntr-badge {
            background: #f97316;
            color: #18181b;
            font-size: 9px;
            padding: 1px 5px;
            border-radius: 3px;
            font-weight: 600;
        }

        .ntr-modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.8);
            backdrop-filter: blur(4px);
            z-index: 9999999;
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            animation: ntr-fadein 0.2s ease-out;
        }

        .ntr-modal {
            background: #18181b;
            border: 1px solid #3f3f46;
            border-radius: 12px;
            width: 90%;
            max-width: 500px;
            max-height: 80vh;
            overflow: hidden;
            box-shadow: 0 16px 48px rgba(0,0,0,0.6);
            animation: ntr-slideup 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes ntr-slideup {
            from { opacity: 0; transform: translateY(20px) scale(0.98); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .ntr-modal-header {
            background: #27272a;
            padding: 16px 20px;
            border-bottom: 1px solid #3f3f46;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .ntr-modal-header h2 {
            margin: 0;
            color: #fafafa;
            font-size: 14px;
            font-weight: 600;
        }

        .ntr-shortcut-hint {
            color: #71717a;
            font-size: 11px;
            background: #3f3f46;
            padding: 2px 6px;
            border-radius: 4px;
        }

        .ntr-close {
            background: none;
            border: none;
            color: #a1a1aa;
            font-size: 20px;
            cursor: pointer;
            padding: 4px;
            line-height: 1;
            border-radius: 4px;
            transition: all 0.2s;
        }

        .ntr-close:hover {
            color: #fafafa;
            background: #3f3f46;
        }

        .ntr-close:focus {
            outline: 2px solid #f97316;
            outline-offset: 2px;
        }

        .ntr-modal-body {
            padding: 16px;
            overflow-y: auto;
            max-height: calc(80vh - 70px);
        }

        .ntr-instance {
            display: flex;
            align-items: center;
            padding: 12px 16px;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
            margin-bottom: 8px;
            border: 1px solid transparent;
            position: relative;
            overflow: hidden;
        }

        .ntr-instance::before {
            content: '';
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            width: 3px;
            background: #f97316;
            opacity: 0;
            transition: opacity 0.2s;
        }

        .ntr-instance:hover {
            background: #27272a;
            border-color: #f97316;
            transform: translateX(4px);
        }

        .ntr-instance:hover::before {
            opacity: 1;
        }

        .ntr-instance.selected {
            border-color: #f97316;
            background: #27272a;
        }

        .ntr-instance.selected::before {
            opacity: 1;
        }

        .ntr-instance:focus {
            outline: 2px solid #f97316;
            outline-offset: 2px;
        }

        .ntr-instance-flag {
            font-size: 18px;
            margin-right: 12px;
        }

        .ntr-instance-name {
            flex: 1;
            color: #a1a1aa;
            font-size: 13px;
            font-weight: 500;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .ntr-instance:hover .ntr-instance-name {
            color: #fafafa;
        }

        .ntr-badge {
            background: #f97316;
            color: #18181b;
            font-size: 10px;
            padding: 2px 6px;
            border-radius: 4px;
            font-weight: 600;
        }

        .ntr-status-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            display: inline-block;
            margin-left: auto;
            margin-right: 8px;
        }

        .ntr-status-dot.online {
            background: #22c55e;
            box-shadow: 0 0 6px #22c55e;
        }

        .ntr-status-dot.offline {
            background: #ef4444;
            box-shadow: 0 0 6px #ef4444;
        }

        .ntr-status-dot.checking {
            background: #eab308;
            animation: ntr-pulse 1s infinite;
        }

        @keyframes ntr-pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
        }

        .ntr-toast {
            position: fixed;
            bottom: 140px;
            left: 50%;
            transform: translateX(-50%);
            background: #18181b;
            border: 1px solid #3f3f46;
            border-left: 3px solid #f97316;
            color: #a1a1aa;
            padding: 12px 20px;
            border-radius: 8px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            font-size: 12px;
            z-index: 9999999;
            animation: ntr-toast-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            box-shadow: 0 8px 24px rgba(0,0,0,0.4);
        }

        @keyframes ntr-toast-in {
            from { opacity: 0; transform: translateX(-50%) translateY(16px) scale(0.95); }
            to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
        }

        .ntr-toast.error {
            border-left-color: #ef4444;
        }

        .ntr-skip-link {
            position: absolute;
            top: -40px;
            left: 0;
            background: #f97316;
            color: #18181b;
            padding: 8px 16px;
            z-index: 10000000;
            font-weight: 600;
            border-radius: 0 0 8px 0;
            transition: top 0.2s;
        }

        .ntr-skip-link:focus {
            top: 0;
        }

        .ntr-current-indicator {
            font-size: 10px;
            background: rgba(20, 184, 166, 0.2);
            color: #f97316;
            padding: 2px 6px;
            border-radius: 4px;
            margin-left: 6px;
        }

        @keyframes ntr-fadein {
            from { opacity: 0; }
            to { opacity: 1; }
        }

        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
            }
        }
    `;

  const REDIRECT_TIMEOUT = 5000;
  let currentFocusedInstance = -1;

  function getSelectedInstance() {
    return GM_getValue(INSTANCES_KEY, "nitter.net");
  }

  function setSelectedInstance(name) {
    GM_setValue(INSTANCES_KEY, name);
  }

  function isRedirectEnabled() {
    return GM_getValue(REDIRECT_KEY, true);
  }

  function setRedirectEnabled(enabled) {
    GM_setValue(REDIRECT_KEY, enabled);
  }

  function isTwitterUrl(url) {
    return twitterRegex.test(url);
  }

  function getInstanceFromUrl(url) {
    const match = url.match(nitterRegex);
    return match ? match[1] : null;
  }

  function getRedirectUrl(instName) {
    const url = window.location.href;
    if (isTwitterUrl(url)) {
      return url.replace(twitterRegex, `//${instName}`);
    }
    const currentInst = getInstanceFromUrl(url);
    if (currentInst) {
      const pathIndex = url.indexOf("/", url.indexOf("//") + 2);
      const path = pathIndex !== -1 ? url.substring(pathIndex) : "/";
      return `https://${instName}${path}`;
    }
    return null;
  }

  function createStyles() {
    if (document.getElementById("ntr-styles")) return;
    const style = document.createElement("style");
    style.id = "ntr-styles";
    style.textContent = STYLES;
    document.head.appendChild(style);
  }

  function createSkipLink() {
    const skipLink = document.createElement("a");
    skipLink.href = "#ntr-modal";
    skipLink.className = "ntr-skip-link";
    skipLink.textContent = "Skip to instance selector";
    skipLink.addEventListener("click", (e) => {
      e.preventDefault();
      const modal = document.getElementById("ntr-modal");
      if (modal) {
        modal.focus();
        const firstInstance = modal.querySelector(".ntr-instance");
        if (firstInstance) firstInstance.focus();
      }
    });
    document.body.appendChild(skipLink);
  }

  function createToast(message, isError = false) {
    const existing = document.querySelector(".ntr-toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.className = `ntr-toast${isError ? " error" : ""}`;
    toast.textContent = message;
    toast.setAttribute("role", "alert");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(-50%) translateY(10px)";
      setTimeout(() => toast.remove(), 200);
    }, 2500);
  }

  async function createModal() {
    const selected = getSelectedInstance();

    const instanceList = instances
      .map((inst, index) => {
        return `
            <div class="ntr-instance ${inst.name === selected ? "selected" : ""}"
                 data-name="${inst.name}"
                 data-index="${index}"
                 tabindex="0"
                 role="button"
                 aria-label="${inst.name}${inst.name === selected ? " (currently selected)" : ""}">
                <span class="ntr-instance-flag" aria-hidden="true">${inst.flag}</span>
                <span class="ntr-instance-name">
                    ${inst.name}
                    ${inst.name === selected ? '<span class="ntr-badge">Current</span>' : ""}
                </span>
            </div>
        `;
      })
      .join("");

    const overlay = document.createElement("div");
    overlay.className = "ntr-modal-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "ntr-modal-title");

    overlay.innerHTML = `
            <div class="ntr-modal" id="ntr-modal" tabindex="-1">
                <div class="ntr-modal-header">
                    <h2 id="ntr-modal-title">Select Nitter Instance <span class="ntr-shortcut-hint">↑↓ Navigate • Enter Select • Esc Close</span></h2>
                    <button class="ntr-close" aria-label="Close modal">×</button>
                </div>
                <div class="ntr-modal-body" role="listbox" aria-label="Nitter instances">
                    ${instanceList}
                </div>
            </div>
        `;

    document.body.appendChild(overlay);

    const modal = document.getElementById("ntr-modal");
    const closeBtn = overlay.querySelector(".ntr-close");
    const instanceElements = overlay.querySelectorAll(".ntr-instance");

    let focusedIndex = Array.from(instanceElements).findIndex(
      (el) => el.dataset.name === selected,
    );
    if (focusedIndex === -1) focusedIndex = 0;

    function updateFocus(newIndex) {
      instanceElements.forEach((el) => el.classList.remove("selected"));
      if (instanceElements[newIndex]) {
        instanceElements[newIndex].classList.add("selected");
        instanceElements[newIndex].focus();
        currentFocusedInstance = newIndex;
      }
    }

    function closeModal() {
      overlay.remove();
      document.removeEventListener("keydown", handleKeydown);
    }

    function handleKeydown(e) {
      switch (e.key) {
        case "Escape":
          e.preventDefault();
          closeModal();
          break;
        case "ArrowDown":
          e.preventDefault();
          updateFocus(
            Math.min(currentFocusedInstance + 1, instances.length - 1),
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          updateFocus(Math.max(currentFocusedInstance - 1, 0));
          break;
        case "Enter":
          e.preventDefault();
          if (instanceElements[currentFocusedInstance]) {
            instanceElements[currentFocusedInstance].click();
          }
          break;
      }
    }

    document.addEventListener("keydown", handleKeydown);

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target === closeBtn) {
        closeModal();
      }
    });

    closeBtn.addEventListener("click", closeModal);

    instanceElements.forEach((el) => {
      el.addEventListener("click", async () => {
        const instName = el.dataset.name;
        setSelectedInstance(instName);
        createToast(`Redirecting to ${instName}...`);

        const newUrl = getRedirectUrl(instName);
        if (newUrl) {
          window.stop();

          const redirectPromise = new Promise((resolve) => {
            setTimeout(() => resolve(false), REDIRECT_TIMEOUT);
          });

          const redirecting = new Promise((resolve) => {
            window.location.replace(newUrl);
            resolve(true);
          });

          const timedOut = await redirectPromise;
          if (timedOut) {
            createToast("Redirect timed out. Trying another instance...", true);
            const availableInstances = instances.filter(
              (i) => i.name !== instName,
            );
            if (availableInstances.length > 0) {
              const fallback = availableInstances[0].name;
              setSelectedInstance(fallback);
              window.location.replace(getRedirectUrl(fallback));
            } else {
              createToast("No other instances available.", true);
            }
          }
        }
      });

      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          el.click();
        }
      });
    });

    updateFocus(focusedIndex);
  }

  function createButtons() {
    const btnMain = document.createElement("button");
    btnMain.id = "ntr-toggle";
    btnMain.className = "ntr-btn";
    btnMain.setAttribute("aria-label", "Nitter Redirect settings");
    btnMain.setAttribute("aria-haspopup", "true");
    btnMain.setAttribute("aria-expanded", "false");
    btnMain.innerHTML = '<span class="ntr-btn-icon" aria-hidden="true"></span>';

    let popupOpen = false;
    let popupEl = null;
    let clickOutsideHandler = null;

    function openPopup() {
      if (popupEl) return;
      popupOpen = true;
      btnMain.setAttribute("aria-expanded", "true");

      const selected = getSelectedInstance();
      const enabled = isRedirectEnabled();

      const instanceList = instances
        .map((inst) => {
          const isSelected = inst.name === selected;
          return `
            <div class="ntr-popup-instance ${isSelected ? "selected" : ""}"
                 data-name="${inst.name}"
                 tabindex="0"
                 role="option"
                 aria-selected="${isSelected}">
              <span class="ntr-popup-instance-flag" aria-hidden="true">${inst.flag}</span>
              <span class="ntr-popup-instance-name">${inst.name}</span>
              ${isSelected ? '<span class="ntr-badge">Current</span>' : ""}
            </div>
          `;
        })
        .join("");

      popupEl = document.createElement("div");
      popupEl.className = "ntr-popup-container";
      popupEl.innerHTML = `
        <div class="ntr-popup-header">
          <h3>${SCRIPT_NAME}</h3>
          <button class="ntr-popup-close" aria-label="Close">×</button>
        </div>
        <div class="ntr-popup-section">
          <span class="ntr-popup-label">Redirect</span>
          <div class="ntr-popup-toggle-row">
            <span class="ntr-popup-toggle-label">Enable redirect</span>
            <div class="ntr-popup-toggle ${enabled ? "active" : ""}" role="switch" aria-checked="${enabled}" tabindex="0"></div>
          </div>
        </div>
        <div class="ntr-popup-section">
          <div class="ntr-popup-list" role="listbox">
            ${instanceList}
          </div>
          <span class="ntr-popup-version">Nitter Redirect v${SCRIPT_VERSION}</span>
        </div>
      `;

      document.body.appendChild(popupEl);

      popupEl.addEventListener("click", (e) => e.stopPropagation());

      clickOutsideHandler = (e) => {
        if (!popupEl.contains(e.target)) {
          closePopup();
        }
      };
      setTimeout(
        () => document.addEventListener("click", clickOutsideHandler),
        0,
      );

      const toggle = popupEl.querySelector(".ntr-popup-toggle");
      const closeBtn = popupEl.querySelector(".ntr-popup-close");

      toggle.addEventListener("click", () => {
        const newState = !isRedirectEnabled();
        setRedirectEnabled(newState);
        toggle.className = `ntr-popup-toggle ${newState ? "active" : ""}`;
        toggle.setAttribute("aria-checked", newState);
        createToast(newState ? "Redirect enabled" : "Redirect disabled");
      });

      toggle.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle.click();
        }
      });

      closeBtn.addEventListener("click", closePopup);

      popupEl.querySelectorAll(".ntr-popup-instance").forEach((el) => {
        el.addEventListener("click", () => {
          const instName = el.dataset.name;
          setSelectedInstance(instName);
          popupEl.querySelectorAll(".ntr-popup-instance").forEach((e) => {
            e.classList.remove("selected");
            e.setAttribute("aria-selected", "false");
          });
          el.classList.add("selected");
          el.setAttribute("aria-selected", "true");
          createToast(`Redirecting to ${instName}...`);

          const newUrl = getRedirectUrl(instName);
          if (newUrl) {
            window.stop();
            window.location.replace(newUrl);
          }
        });

        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            el.click();
          }
        });
      });

      document.addEventListener("keydown", handlePopupKeydown);
    }

    function closePopup() {
      if (!popupEl) return;
      popupOpen = false;
      btnMain.setAttribute("aria-expanded", "false");
      popupEl.remove();
      popupEl = null;
      if (clickOutsideHandler) {
        document.removeEventListener("click", clickOutsideHandler);
        clickOutsideHandler = null;
      }
      document.removeEventListener("keydown", handlePopupKeydown);
    }

    function handlePopupKeydown(e) {
      if (e.key === "Escape") {
        closePopup();
      }
    }

    btnMain.addEventListener("click", () => {
      if (popupOpen) {
        closePopup();
      } else {
        openPopup();
      }
    });

    (document.body || document.documentElement).appendChild(btnMain);
  }

  function init() {
    const url = window.location.href;

    if (isTwitterUrl(url) && isRedirectEnabled()) {
      const inst = getSelectedInstance();
      const newUrl = url.replace(twitterRegex, `//${inst}`);
      window.stop();

      setTimeout(() => {
        if (window.location.href === newUrl) {
          createStyles();
          createButtons();
          return;
        }
        window.location.replace(newUrl);
      }, 100);

      setTimeout(() => {
        if (
          window.location.href.includes("twitter.com") ||
          window.location.href.includes("x.com")
        ) {
          createStyles();
          createButtons();
          createToast(
            "Redirect timed out. Use the buttons to switch manually.",
            true,
          );
        }
      }, REDIRECT_TIMEOUT);

      return;
    }

    createStyles();
    createButtons();
  }

  if (document.body) {
    createSkipLink();
    init();
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      createSkipLink();
      init();
    });
  }
})();
