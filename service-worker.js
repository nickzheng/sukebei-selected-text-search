const MENU_GROUP_ID = "sukebei-search-group";
const CURRENT_TAB_MENU_ID = "sukebei-search-current-tab";
const NEW_TAB_MENU_ID = "sukebei-search-new-tab";
const SEARCH_URL = "https://sukebei.nyaa.si/";
const FLOATING_SEARCH_MESSAGE = "search-selected-text";

function createSearchUrl(searchText) {
  const url = new URL(SEARCH_URL);
  url.searchParams.set("f", "0");
  url.searchParams.set("c", "0_0");
  url.searchParams.set("q", searchText.trim());
  return url.toString();
}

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

chrome.runtime.onMessage.addListener((message, sender) => {
  if (
    message?.type !== FLOATING_SEARCH_MESSAGE ||
    typeof message.text !== "string" ||
    !message.text.trim() ||
    sender.tab?.id === undefined
  ) return;

  chrome.tabs.update(sender.tab.id, {
    url: createSearchUrl(message.text)
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (
    ![CURRENT_TAB_MENU_ID, NEW_TAB_MENU_ID].includes(info.menuItemId) ||
    !info.selectionText
  ) return;

  const searchUrl = createSearchUrl(info.selectionText);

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
