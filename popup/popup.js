const toggle = document.getElementById("enabledToggle");
const allowArea = document.getElementById("allowList");
const blockArea = document.getElementById("blockList");
const saveBtn = document.getElementById("saveBtn");
const status = document.getElementById("status");

function parseLines(text) {
  return text.split("\n").map(s => s.trim().toLowerCase()).filter(Boolean);
}

// Load current settings
chrome.storage.sync.get(
  { enabled: true, customAllow: [], customBlock: [] },
  (settings) => {
    toggle.checked = settings.enabled;
    allowArea.value = settings.customAllow.join("\n");
    blockArea.value = settings.customBlock.join("\n");
  }
);

saveBtn.addEventListener("click", () => {
  const enabled = toggle.checked;
  const customAllow = parseLines(allowArea.value);
  const customBlock = parseLines(blockArea.value);

  chrome.storage.sync.set({ enabled, customAllow, customBlock }, () => {
    // Notify active YouTube tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].url && tabs[0].url.includes("youtube.com")) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: "SETTINGS_UPDATED",
          enabled,
          customAllow,
          customBlock,
        }).catch(() => {});
      }
    });

    status.textContent = "Saved!";
    setTimeout(() => (status.textContent = ""), 1500);
  });
});
