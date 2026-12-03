const MENU_GROUP_ID = "sukebei-search-group";
const CURRENT_TAB_MENU_ID = "sukebei-search-current-tab";
const NEW_WINDOW_MENU_ID = "sukebei-search-new-window";
const SEARCH_URL = "https://sukebei.nyaa.si/";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_GROUP_ID,
      title: "Sukebei Nyaa 搜索“%s”",
      contexts: ["selection"]
    });
    chrome.contextMenus.create({
      id: CURRENT_TAB_MENU_ID,
      parentId: MENU_GROUP_ID,
      title: "在当前标签页打开",
      contexts: ["selection"]
    });
    chrome.contextMenus.create({
      id: NEW_WINDOW_MENU_ID,
      parentId: MENU_GROUP_ID,
      title: "在新窗口打开",
      contexts: ["selection"]
    });
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (
    ![CURRENT_TAB_MENU_ID, NEW_WINDOW_MENU_ID].includes(info.menuItemId) ||
    !info.selectionText
  ) return;

  const url = new URL(SEARCH_URL);
  url.searchParams.set("f", "0");
  url.searchParams.set("c", "0_0");
  url.searchParams.set("q", info.selectionText.trim());

  if (info.menuItemId === CURRENT_TAB_MENU_ID && info.tab?.id !== undefined) {
    chrome.tabs.update(info.tab.id, { url: url.toString() });
    return;
  }

  if (info.menuItemId === NEW_WINDOW_MENU_ID) {
    chrome.windows.create({ url: url.toString() });
    return;
  }

  chrome.tabs.create({ url: url.toString() });
});
