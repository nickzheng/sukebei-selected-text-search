const MENU_ID = "search-selected-text-on-sukebei";
const SEARCH_URL = "https://sukebei.nyaa.si/";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: "在 Sukebei Nyaa 搜索“%s”",
      contexts: ["selection"]
    });
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId !== MENU_ID || !info.selectionText) return;

  const url = new URL(SEARCH_URL);
  url.searchParams.set("f", "0");
  url.searchParams.set("c", "0_0");
  url.searchParams.set("q", info.selectionText.trim());
  chrome.tabs.create({ url: url.toString() });
});
