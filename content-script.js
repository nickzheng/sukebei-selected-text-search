(() => {
  const MESSAGE_TYPE = "search-dropped-selection";
  const HOST_ID = "sukebei-selection-search-drop-host";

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
    .drop-target {
      position: fixed;
      display: none;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      min-width: 150px;
      height: 40px;
      padding: 0 14px;
      border: 1px solid rgba(255, 255, 255, 0.24);
      border-radius: 20px;
      background: linear-gradient(105deg, #2674df, #d94358);
      box-shadow: 0 4px 16px rgba(20, 32, 56, 0.32);
      color: #fff;
      font: 600 14px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      white-space: nowrap;
      pointer-events: auto;
      user-select: none;
      cursor: pointer;
    }
    .drop-target.visible { display: flex; }
    .drop-target.drag-over {
      outline: 3px solid rgba(49, 132, 255, 0.36);
      transform: scale(1.06);
    }
  `;

  const target = document.createElement("button");
  target.type = "button";
  target.className = "drop-target";
  target.setAttribute("aria-label", "将选中文字拖到这里，在当前标签页搜索");
  target.textContent = "🧲 拖到这里搜索";
  shadow.append(style, target);
  (document.documentElement || document).append(host);

  let selectionTimer;
  let lastSelectedText = "";
  let isDragging = false;

  function hideTarget() {
    target.classList.remove("visible", "drag-over");
  }

  function showTargetForSelection() {
    const selection = window.getSelection();
    const text = selection?.toString().trim() || "";
    if (!selection || selection.isCollapsed || !text || !selection.rangeCount) {
      if (!isDragging) hideTarget();
      return;
    }

    lastSelectedText = text;
    const rect = selection.getRangeAt(0).getBoundingClientRect();
    if (!rect.width && !rect.height) {
      hideTarget();
      return;
    }

    target.classList.add("visible");
    const targetRect = target.getBoundingClientRect();
    let left = rect.right + 8;
    if (left + targetRect.width > window.innerWidth - 8) {
      left = rect.left - targetRect.width - 8;
    }
    left = Math.max(8, Math.min(left, window.innerWidth - targetRect.width - 8));

    let top = rect.top - targetRect.height - 8;
    if (top < 8) top = rect.bottom + 8;
    top = Math.max(8, Math.min(top, window.innerHeight - targetRect.height - 8));
    target.style.left = `${left}px`;
    target.style.top = `${top}px`;
  }

  function scheduleSelectionUpdate() {
    clearTimeout(selectionTimer);
    selectionTimer = setTimeout(showTargetForSelection, 120);
  }

  function searchInCurrentTab(text) {
    if (!text.trim()) return;
    chrome.runtime.sendMessage({ type: MESSAGE_TYPE, text: text.trim() });
  }

  document.addEventListener("selectionchange", scheduleSelectionUpdate);
  window.addEventListener("scroll", scheduleSelectionUpdate, true);
  window.addEventListener("resize", scheduleSelectionUpdate);
  window.addEventListener("dragstart", () => {
    if (window.getSelection()?.toString().trim()) {
      isDragging = true;
      showTargetForSelection();
    }
  }, true);
  window.addEventListener("dragend", () => {
    isDragging = false;
    scheduleSelectionUpdate();
  }, true);

  target.addEventListener("mousedown", (event) => event.preventDefault());
  target.addEventListener("click", () => searchInCurrentTab(lastSelectedText));

  target.addEventListener("dragover", (event) => {
    const types = Array.from(event.dataTransfer?.types || []);
    if (!types.some((type) => ["text/plain", "text/html"].includes(type))) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "link";
    target.classList.add("drag-over");
  });

  target.addEventListener("dragleave", () => {
    target.classList.remove("drag-over");
  });

  target.addEventListener("drop", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const droppedText = event.dataTransfer?.getData("text/plain") || lastSelectedText;
    hideTarget();
    isDragging = false;
    searchInCurrentTab(droppedText);
  });
})();
