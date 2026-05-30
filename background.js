// Redirect /shorts/ URLs back to the YouTube homepage
chrome.webNavigation.onBeforeNavigate.addListener(
  (details) => {
    if (details.frameId !== 0) return;
    if (/youtube\.com\/shorts\//.test(details.url)) {
      chrome.tabs.update(details.tabId, { url: "https://www.youtube.com/" });
    }
  },
  { url: [{ hostContains: "youtube.com" }] }
);

// Update badge text when content script reports hidden count
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.type === "SET_BADGE") {
    const text = msg.count > 0 ? String(msg.count) : "";
    chrome.action.setBadgeText({ text, tabId: sender.tab.id });
    chrome.action.setBadgeBackgroundColor({ color: "#cc0000", tabId: sender.tab.id });
  }
});
