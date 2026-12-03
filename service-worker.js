const MENU_GROUP_ID = "sukebei-search-group";
const CURRENT_TAB_MENU_ID = "sukebei-search-current-tab";
const NEW_TAB_MENU_ID = "sukebei-search-new-tab";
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
      title: "搜索",
      contexts: ["selection"]
    });
    chrome.contextMenus.create({
      id: NEW_TAB_MENU_ID,
      parentId: MENU_GROUP_ID,
      title: "在新标签搜索",
      contexts: ["selection"]
    });
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (
    ![CURRENT_TAB_MENU_ID, NEW_TAB_MENU_ID].includes(info.menuItemId) ||
    !info.selectionText
  ) return;

  const url = new URL(SEARCH_URL);
  url.searchParams.set("f", "0");
  url.searchParams.set("c", "0_0");
  url.searchParams.set("q", info.selectionText.trim());
  const searchUrl = url.toString();

  if (info.menuItemId === CURRENT_TAB_MENU_ID) {
    if (info.tab?.id !== undefined) {
      chrome.tabs.update(info.tab.id, { url: searchUrl });
      return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id !== undefined) {
        chrome.tabs.update(tabs[0].id, { url: searchUrl });
      } else {
        chrome.tabs.create({ url: searchUrl });
      }
    });
    return;
  }

  chrome.tabs.create({ url: searchUrl });
});
