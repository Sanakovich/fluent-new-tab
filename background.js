// Background service worker for Modern New Tab Extension

// Installation handler
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Extension installed');
    chrome.tabs.create({
      url: chrome.runtime.getURL('newtab.html')
    });
  } else if (details.reason === 'update') {
    console.log('Extension updated');
  }
});
