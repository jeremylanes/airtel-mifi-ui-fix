(() => {
  const NAV_ICONS = {
    "images/m1.png":
      '<svg class="mifi-nav-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9 21v-6h6v6"/></svg>',
    "images/m2.png":
      '<svg class="mifi-nav-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
    "images/m4.png":
      '<svg class="mifi-nav-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 10h10"/><path d="M7 14h6"/></svg>',
  };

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
  }

  const observer = new MutationObserver(() => enhance());
  window.addEventListener("DOMContentLoaded", () => {
    enhance();
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  });
})();
