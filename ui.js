(() => {
  const NAV_ICONS = {
    "images/m1.png":
      '<svg class="mifi-nav-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9 21v-6h6v6"/></svg>',
    "images/m2.png":
      '<svg class="mifi-nav-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
    "images/m4.png":
      '<svg class="mifi-nav-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 10h10"/><path d="M7 14h6"/></svg>',
  };

  const USSD_BINDINGS = [
    { inputId: "txt_send_ussd", buttonIds: ["btn_send_ussd_code", "lt_ussd_btnSend"] },
    { inputId: "txt_sent_recharge_pin", buttonIds: ["btn_send_recharge_pin"] },
  ];

  let lastUssdInputId = "txt_send_ussd";
  let lastUssdOutput = "";
  let wasWaiting = false;

  function isOverlayOpen() {
    const loginBox = document.getElementById("loginBox");
    if (loginBox && getComputedStyle(loginBox).display !== "none") return true;
    const wait = document.getElementById("PleaseWait");
    if (wait && getComputedStyle(wait).display !== "none") return true;
    return false;
  }

  function focusUssdInput() {
    if (isOverlayOpen()) return;
    const target =
      document.getElementById(lastUssdInputId) ||
      document.getElementById("txt_send_ussd");
    if (!target || target.disabled) return;
    target.focus();
    const len = target.value.length;
    try {
      target.setSelectionRange(len, len);
    } catch {}
  }

  function setupUssdInputs() {
    let hasUssdPage = false;

    for (const { inputId, buttonIds } of USSD_BINDINGS) {
      const input = document.getElementById(inputId);
      if (!input) continue;
      hasUssdPage = true;

      if (!input.dataset.mifiUssdBound) {
        input.dataset.mifiUssdBound = "1";
        input.addEventListener("focus", () => {
          lastUssdInputId = inputId;
        });
        input.addEventListener("keydown", (e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          lastUssdInputId = inputId;
          const btn = buttonIds.map((id) => document.getElementById(id)).find(Boolean);
          if (btn && !btn.disabled) {
            btn.click();
            setTimeout(focusUssdInput, 60);
          }
        });
      }

      for (const btnId of buttonIds) {
        const btn = document.getElementById(btnId);
        if (btn && !btn.dataset.mifiUssdBtnBound) {
          btn.dataset.mifiUssdBtnBound = "1";
          btn.addEventListener("click", () => {
            lastUssdInputId = inputId;
            setTimeout(focusUssdInput, 60);
          });
        }
      }
    }

    const cancelBtn = document.getElementById("btn_cancel_session") || document.getElementById("lt_ussd_btnCancel");
    if (cancelBtn && !cancelBtn.dataset.mifiUssdBtnBound) {
      cancelBtn.dataset.mifiUssdBtnBound = "1";
      cancelBtn.addEventListener("click", () => setTimeout(focusUssdInput, 80));
    }

    if (hasUssdPage) {
      const active = document.activeElement;
      const isTypingElsewhere =
        active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.tagName === "SELECT");
      if (!isTypingElsewhere) {
        focusUssdInput();
      }
    }
  }

  function watchUssdResponses() {
    const wait = document.getElementById("PleaseWait");
    const waitingNow = Boolean(wait && getComputedStyle(wait).display !== "none");
    if (wasWaiting && !waitingNow && document.getElementById("txt_send_ussd")) {
      setTimeout(focusUssdInput, 50);
    }
    wasWaiting = waitingNow;

    const output = document.getElementById("txt_show_ussd");
    if (output && output.value !== lastUssdOutput) {
      lastUssdOutput = output.value;
      output.scrollTop = output.scrollHeight;
      setTimeout(focusUssdInput, 50);
    }
  }

  function upgradeNavIcons() {
    document.querySelectorAll("#menu li a img").forEach((img) => {
      const src = img.getAttribute("src") || "";
      const svg = NAV_ICONS[src];
      if (!svg) return;
      const tpl = document.createElement("template");
      tpl.innerHTML = svg;
      img.replaceWith(tpl.content.firstChild);
    });
  }

  function upgradeSmsBadges() {
    document.querySelectorAll("#smsListInfo td img").forEach((img) => {
      if (img.dataset.upgraded) return;
      const src = img.getAttribute("src") || "";
      const badge = document.createElement("span");
      if (src.includes("unreadSms")) {
        badge.className = "mifi-badge mifi-badge-unread";
        badge.textContent = "Unread";
      } else if (src.includes("readedSms")) {
        badge.className = "mifi-badge mifi-badge-read";
        badge.textContent = "Read";
      } else if (src.includes("SendSmsSuccess")) {
        badge.className = "mifi-badge mifi-badge-read";
        badge.textContent = "Sent";
      } else if (src.includes("SmssendFailed")) {
        badge.className = "mifi-badge mifi-badge-unread";
        badge.textContent = "Failed";
      } else if (src.includes("drafts")) {
        badge.className = "mifi-badge mifi-badge-read";
        badge.textContent = "Draft";
      } else {
        return;
      }
      img.dataset.upgraded = "1";
      img.replaceWith(badge);
    });
  }

  function highlightActiveSmsTab() {
    const title = document.getElementById("lt_sms_stcTitle")?.textContent || "";
    const map = [
      ["btn_mDeviceInbox", /inbox|réception/i],
      ["btn_mSmsOutbox", /outbox|envoy/i],
      ["btn_mSmsDrafts", /draft|brouillon/i],
      ["btn_mSim", /sim/i],
    ];
    map.forEach(([id, regex]) => {
      const btn = document.getElementById(id);
      if (btn) btn.classList.toggle("mifi-tab-active", regex.test(title));
    });
  }

  function enhance() {
    upgradeNavIcons();
    upgradeSmsBadges();
    highlightActiveSmsTab();
    setupUssdInputs();
    watchUssdResponses();
  }

  const observer = new MutationObserver(() => enhance());
  window.addEventListener("DOMContentLoaded", () => {
    enhance();
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["style", "class"],
    });
    setInterval(watchUssdResponses, 350);
  });
})();
