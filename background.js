const TRACKER_TAB_KEY = "trackerTabId";
let openingTrackerTab;

chrome.action.onClicked.addListener(() => {
  if (openingTrackerTab) return;
  openingTrackerTab = openTrackerTab().catch((error) => {
    console.error("Could not open the HR task tracker.", error);
  }).finally(() => {
    openingTrackerTab = undefined;
  });
});

chrome.tabs.onRemoved.addListener((tabId) => {
  chrome.storage.session.get(TRACKER_TAB_KEY).then((result) => {
    if (result[TRACKER_TAB_KEY] === tabId) {
      return chrome.storage.session.remove(TRACKER_TAB_KEY);
    }
    return undefined;
  }).catch((error) => {
    console.error("Could not clear the closed task tracker tab.", error);
  });
});

async function openTrackerTab() {
  const stored = await chrome.storage.session.get(TRACKER_TAB_KEY);
  const existingTabId = stored[TRACKER_TAB_KEY];
  if (Number.isInteger(existingTabId)) {
    try {
      const tab = await chrome.tabs.get(existingTabId);
      await chrome.tabs.update(existingTabId, { active: true });
      await chrome.windows.update(tab.windowId, { focused: true });
      return;
    } catch (error) {
      console.warn("The previous task tracker tab is unavailable; opening a new one.", error);
      await chrome.storage.session.remove(TRACKER_TAB_KEY);
    }
  }

  const tab = await chrome.tabs.create({ url: chrome.runtime.getURL("popup.html") });
  if (Number.isInteger(tab.id)) {
    await chrome.storage.session.set({ [TRACKER_TAB_KEY]: tab.id });
  }
}
