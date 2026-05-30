(function () {
  let enabled = true;
  let customAllow = [];
  let customBlock = [];
  let hiddenCount = 0;
  let observer = null;

  // Selectors for video card containers
  const CARD_SELECTORS = [
    "ytd-rich-item-renderer",       // home feed
    "ytd-video-renderer",           // search results, sidebar
    "ytd-compact-video-renderer",   // sidebar related videos
    "ytd-grid-video-renderer",      // channel page grid
    "ytd-reel-item-renderer",       // individual Shorts in shelf
  ];

  // Selectors for entire shelves to hide outright
  const SHELF_SELECTORS = [
    "ytd-reel-shelf-renderer",      // Shorts shelf on home
    "ytd-shelf-renderer[is-shorts]",
  ];

  // Title element selectors within a card, in priority order
  const TITLE_SELECTORS = [
    "#video-title",
    "#video-title-link",
    "yt-formatted-string#video-title",
    "span#title",
    "h3 a",
  ];

  function getTitleFromCard(card) {
    for (const sel of TITLE_SELECTORS) {
      const el = card.querySelector(sel);
      if (el && el.textContent.trim()) return el.textContent.trim();
    }
    return null;
  }

  function processCard(card) {
    if (!enabled) return;
    if (card.dataset.yefProcessed) return;
    card.dataset.yefProcessed = "1";

    const title = getTitleFromCard(card);
    if (!title) return;

    if (!isEducational(title, customAllow, customBlock)) {
      card.classList.add("yef-hidden");
      hiddenCount++;
      updateBadge();
    }
  }

  function processShelves() {
    if (!enabled) return;
    for (const sel of SHELF_SELECTORS) {
      document.querySelectorAll(sel).forEach(shelf => {
        if (!shelf.dataset.yefProcessed) {
          shelf.classList.add("yef-hidden");
          shelf.dataset.yefProcessed = "1";
          hiddenCount++;
          updateBadge();
        }
      });
    }
  }

  function processAll() {
    processShelves();
    for (const sel of CARD_SELECTORS) {
      document.querySelectorAll(sel).forEach(processCard);
    }
  }

  function resetAll() {
    hiddenCount = 0;
    document.querySelectorAll(".yef-hidden").forEach(el => {
      el.classList.remove("yef-hidden");
    });
    document.querySelectorAll("[data-yef-processed]").forEach(el => {
      delete el.dataset.yefProcessed;
    });
    updateBadge();
  }

  function updateBadge() {
    chrome.runtime.sendMessage({ type: "SET_BADGE", count: hiddenCount }).catch(() => {});
  }

  function startObserver() {
    if (observer) observer.disconnect();
    observer = new MutationObserver(() => processAll());
    observer.observe(document.body, { childList: true, subtree: true });
    processAll();
  }

  function stopObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  // Load settings and start
  chrome.storage.sync.get(
    { enabled: true, customAllow: [], customBlock: [] },
    (settings) => {
      enabled = settings.enabled;
      customAllow = settings.customAllow;
      customBlock = settings.customBlock;
      if (enabled) startObserver();
    }
  );

  // Listen for changes from popup
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "SETTINGS_UPDATED") {
      enabled = msg.enabled;
      customAllow = msg.customAllow;
      customBlock = msg.customBlock;

      if (!enabled) {
        stopObserver();
        resetAll();
      } else {
        resetAll();
        startObserver();
      }
    }
  });
})();
