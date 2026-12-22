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
  let scheduled = false;
  let isEnhancing = false;

  const smsFilterState = {
    status: "all", // "all" | "unread" | "read"
    date: "", // "YYYY-MM-DD"
  };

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
    document.querySelectorAll("#smsListInfo tr").forEach((tr) => {
      const img = tr.querySelector("td img");
      if (!img || img.dataset.upgraded) return;
      const src = img.getAttribute("src") || "";
      const badge = document.createElement("span");
      if (src.includes("unreadSms")) {
        badge.className = "mifi-badge mifi-badge-unread";
        badge.textContent = "Non lu";
        tr.dataset.mifiStatus = "unread";
      } else if (src.includes("readedSms")) {
        badge.className = "mifi-badge mifi-badge-read";
        badge.textContent = "Lu";
        tr.dataset.mifiStatus = "read";
      } else if (src.includes("SendSmsSuccess")) {
        badge.className = "mifi-badge mifi-badge-read";
        badge.textContent = "Envoyé";
        tr.dataset.mifiStatus = "read";
      } else if (src.includes("SmssendFailed")) {
        badge.className = "mifi-badge mifi-badge-unread";
        badge.textContent = "Échec";
        tr.dataset.mifiStatus = "unread";
      } else if (src.includes("drafts")) {
        badge.className = "mifi-badge mifi-badge-read";
        badge.textContent = "Brouillon";
        tr.dataset.mifiStatus = "read";
      } else {
        return;
      }
      img.dataset.upgraded = "1";
      img.replaceWith(badge);
    });
  }

  function extractRowIsoDate(tr) {
    const timeText = tr.children[2]?.textContent?.trim() || "";
    const m = timeText.match(/^(\d{2})\/(\d{2})\/(\d{2})/);
    if (!m) return "";
    return `20${m[1]}-${m[2]}-${m[3]}`;
  }

  function updateMarkReadButtonState() {
    const btn = document.getElementById("mifi_btn_mark_read");
    if (!btn) return;
    const checked = document.querySelectorAll("#smsListInfo tr:not(.mifi-row-hidden) .del_checkbox:checked").length;
    const nextDisplay = checked > 0 ? "inline-flex" : "none";
    if (btn.style.display !== nextDisplay) btn.style.display = nextDisplay;
  }

  function applySmsFilters() {
    const rows = Array.from(document.querySelectorAll("#smsListInfo tr"));
    const dataRows = rows.filter((tr) => tr.querySelector(".del_checkbox"));
    let visible = 0;

    dataRows.forEach((tr) => {
      const status = tr.dataset.mifiStatus || "";
      const rowDate = extractRowIsoDate(tr);

      const matchStatus =
        smsFilterState.status === "all" ||
        (smsFilterState.status === "unread" && status === "unread") ||
        (smsFilterState.status === "read" && status === "read");

      const matchDate = !smsFilterState.date || rowDate === smsFilterState.date;
      const show = matchStatus && matchDate;

      if (tr.classList.contains("mifi-row-hidden") === show) {
        tr.classList.toggle("mifi-row-hidden", !show);
      }
      if (!show) {
        const cb = tr.querySelector(".del_checkbox");
        if (cb && cb.checked) cb.checked = false;
      } else {
        visible++;
      }
    });

    const counter = document.getElementById("mifi_filter_count");
    if (counter) {
      const nextText = dataRows.length ? `${visible} / ${dataRows.length}` : "";
      if (counter.textContent !== nextText) counter.textContent = nextText;
    }
    const resetBtn = document.getElementById("mifi_filter_reset");
    if (resetBtn) {
      const active = smsFilterState.status !== "all" || Boolean(smsFilterState.date);
      const nextDisplay = active ? "inline-flex" : "none";
      if (resetBtn.style.display !== nextDisplay) resetBtn.style.display = nextDisplay;
    }
    updateMarkReadButtonState();
  }

  function setupSmsToolbar() {
    const actionDiv = document.getElementById("DeleteSMSdiv");
    const smsListDiv = document.getElementById("divSmsList");
    if (!actionDiv || !smsListDiv) return;

    if (!document.getElementById("mifi_btn_mark_read")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "mifi_btn_mark_read";
      btn.className = "btn-apply mifi-btn-secondary";
      btn.textContent = "Marquer comme lu";
      btn.style.display = "none";
      btn.addEventListener("click", () => {
        const ids = Array.from(
          document.querySelectorAll("#smsListInfo tr:not(.mifi-row-hidden) .del_checkbox:checked")
        )
          .map((cb) => cb.closest("tr")?.id)
          .filter(Boolean);
        if (!ids.length) return;
        btn.disabled = true;
        btn.textContent = "En cours...";
        window.dispatchEvent(new CustomEvent("mifi:mark-read", { detail: { ids } }));
      });
      actionDiv.insertBefore(btn, actionDiv.firstChild);
    }

    if (!document.getElementById("mifi_sms_filters")) {
      const bar = document.createElement("div");
      bar.id = "mifi_sms_filters";
      bar.className = "mifi-filter-bar";
      bar.innerHTML = `
        <div class="mifi-filter-group">
          <div class="mifi-seg" role="group" aria-label="Filtre lecture">
            <button type="button" data-status="all" class="${smsFilterState.status === "all" ? "active" : ""}">Tous</button>
            <button type="button" data-status="unread" class="${smsFilterState.status === "unread" ? "active" : ""}">Non lus</button>
            <button type="button" data-status="read" class="${smsFilterState.status === "read" ? "active" : ""}">Lus</button>
          </div>
          <input type="date" id="mifi_filter_date" class="mifi-date-input" value="${smsFilterState.date}" title="Filtrer par date" />
          <button type="button" id="mifi_filter_reset" class="mifi-reset-btn" style="display:none;">Effacer</button>
        </div>
        <span id="mifi_filter_count" class="mifi-filter-count"></span>
      `;
      actionDiv.insertAdjacentElement("afterend", bar);

      bar.querySelectorAll(".mifi-seg button").forEach((b) => {
        b.addEventListener("click", () => {
          smsFilterState.status = b.dataset.status;
          bar.querySelectorAll(".mifi-seg button").forEach((x) => x.classList.toggle("active", x === b));
          applySmsFilters();
        });
      });

      const dateInput = bar.querySelector("#mifi_filter_date");
      dateInput.addEventListener("change", () => {
        smsFilterState.date = dateInput.value;
        applySmsFilters();
      });

      bar.querySelector("#mifi_filter_reset").addEventListener("click", () => {
        smsFilterState.status = "all";
        smsFilterState.date = "";
        dateInput.value = "";
        bar.querySelectorAll(".mifi-seg button").forEach((x) => x.classList.toggle("active", x.dataset.status === "all"));
        applySmsFilters();
      });
    }

    const table = document.getElementById("tableSMS");
    if (table && !table.dataset.mifiCbBound) {
      table.dataset.mifiCbBound = "1";
      table.addEventListener("change", (e) => {
        if (e.target.id === "deleteAllSms") {
          document.querySelectorAll("#smsListInfo tr.mifi-row-hidden .del_checkbox").forEach((cb) => {
            cb.checked = false;
          });
        }
        setTimeout(updateMarkReadButtonState, 0);
      });
    }
  }

  window.addEventListener("mifi:mark-read-done", () => {
    const btn = document.getElementById("mifi_btn_mark_read");
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Marquer comme lu";
      btn.style.display = "none";
    }
  });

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
      if (btn) {
        const shouldBeActive = regex.test(title);
        if (btn.classList.contains("mifi-tab-active") !== shouldBeActive) {
          btn.classList.toggle("mifi-tab-active", shouldBeActive);
        }
      }
    });
  }

  function enhance() {
    if (isEnhancing) return;
    isEnhancing = true;
    observer.disconnect();
    try {
      upgradeNavIcons();
      upgradeSmsBadges();
      setupSmsToolbar();
      applySmsFilters();
      highlightActiveSmsTab();
      setupUssdInputs();
    } finally {
      isEnhancing = false;
      if (document.body) {
        observer.observe(document.body, { childList: true, subtree: true });
      }
    }
  }

  function scheduleEnhance() {
    if (scheduled || isEnhancing) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      enhance();
    });
  }

  const observer = new MutationObserver(scheduleEnhance);
  window.addEventListener("DOMContentLoaded", () => {
    enhance();
    setInterval(watchUssdResponses, 350);
  });
})();
