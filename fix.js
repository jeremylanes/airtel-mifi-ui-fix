(() => {
  const originalParse = JSON.parse;
  JSON.parse = function (text, reviver) {
    if (typeof text === "string") {
      text = text.replace(/[\x00-\x1f]/g, " ");
    }
    return originalParse.call(this, text, reviver);
  };

  window.addEventListener("mifi:mark-read", (ev) => {
    const ids = (ev.detail && ev.detail.ids) || [];
    if (!ids.length || typeof window.postJSON !== "function") return;
    const isSim = window.SubMenuId === "mSim";
    const memStore = isSim ? "0" : "1";
    const tags = isSim ? "" : "12";

    let idx = 0;
    function next() {
      if (idx >= ids.length) {
        if (window.jQuery && window.jQuery.objSms) {
          window.jQuery.objSms().onLoad(false);
        }
        window.dispatchEvent(new CustomEvent("mifi:mark-read-done"));
        return;
      }
      const id = ids[idx++];
      window.postJSON(
        "message_set",
        {
          message_flag: "SET_MSG_READ",
          sms_cmd: "7",
          tags,
          mem_store: memStore,
          read_message_id: id,
        },
        next
      );
    }
    next();
  });
})();
