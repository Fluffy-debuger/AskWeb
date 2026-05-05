// This script runs in the background of the browser
console.log("SiteBrain AI Background Service Worker Initialized");

// Listen for messages from the Popup or Content Script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  
  // Example: Handle a request to check if the Python server is alive
  if (request.action === "pingServer") {
    fetch("http://localhost:8000/")
      .then(response => response.json())
      .then(data => sendResponse({ status: "online", data }))
      .catch(err => sendResponse({ status: "offline", error: err.message }));
    
    return true; // Keeps the message channel open for the async fetch
  }

  // Example: Store the last analyzed website URL
  if (request.action === "saveLastUrl") {
    chrome.storage.local.set({ lastUrl: request.url }, () => {
      console.log("Last URL saved in background storage.");
      sendResponse({ success: true });
    });
    return true;
  }
});

// Optional: Run logic when the extension is first installed
chrome.runtime.onInstalled.addListener(() => {
  console.log("SiteBrain AI Extension Installed Successfully.");
});