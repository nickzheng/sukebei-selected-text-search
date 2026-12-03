(() => {
  const MESSAGE_TYPE = "search-selected-text";
  const HOST_ID = "sukebei-selection-search-float-host";

  if (document.getElementById(HOST_ID)) return;

  const host = document.createElement("div");
  host.id = HOST_ID;
  host.style.position = "fixed";
  host.style.inset = "0";
  host.style.zIndex = "2147483647";
  host.style.pointerEvents = "none";

  const shadow = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = `
    .search-float {
      position: fixed;
      right: 24px;
      bottom: 24px;
      display: none;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      min-width: 112px;
      height: 44px;
      padding: 0 18px;
      border: 1px solid rgba(255, 255, 255, 0.24);
      border-radius: 22px;
      background: linear-gradient(105deg, #2674df, #d94358);
      box-shadow: 0 4px 16px rgba(20, 32, 56, 0.32);
      color: #fff;
      font: 600 15px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      white-space: nowrap;
      pointer-events: auto;
      user-select: none;
      cursor: pointer;
    }
    .search-float.visible { display: flex; }
    .search-float:hover { filter: brightness(1.08); }
  `;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "search-float";
  button.setAttribute("aria-label", "搜索选中的文字");
  button.textContent = "🧲 搜索";
  shadow.append(style, button);
  (document.documentElement || document).append(host);

  let selectionTimer;
  let selectedText = "";

  function updateSelection() {
    const selection = window.getSelection();
    const text = selection?.toString().trim() || "";
    if (!selection || selection.isCollapsed || !text) {
      selectedText = "";
      button.classList.remove("visible");
      return;
    }

    selectedText = text;
    button.classList.add("visible");
  }

  document.addEventListener("selectionchange", () => {
    clearTimeout(selectionTimer);
    selectionTimer = setTimeout(updateSelection, 120);
  });

  button.addEventListener("mousedown", (event) => event.preventDefault());
  button.addEventListener("click", () => {
    if (!selectedText) return;
    chrome.runtime.sendMessage({ type: MESSAGE_TYPE, text: selectedText });
  });
})();
