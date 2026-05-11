const MENU_ID = "note-cleaner-beautify-selection";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: "Beautify with Note Cleaner",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener(async (info) => {
  if (info.menuItemId !== MENU_ID) return;

  const selectedText = (info.selectionText || "").trim();
  if (!selectedText) return;
console.log("Selected text for beautification:", selectedText);
  // Store for popup to read
  await chrome.storage.session.set({ selectedText });

  // Try to open the popup (works in most cases when action exists)
  // If this fails in a given Chrome version, user can click the extension icon.
  try {
    await chrome.action.openPopup();
  } catch {
    // ignore: popup might not be openable from this context
  }
});