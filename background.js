// Background script for GuardLY extension
console.log('GuardLY Background Script Loaded');

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
  console.log('GuardLY extension installed/updated:', details.reason);
  
  if (details.reason === 'install') {
    // Set default settings
    chrome.storage.local.set({
      settings: {
        autoScan: true,
        notifications: true,
        encryption: true,
        dataRetention: 30
      },
      installDate: Date.now()
    });
  }
});

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received message:', message.type);
  
  switch (message.type) {
    case 'SCAN_COMPLETE':
      handleScanComplete(message.data, sender);
      sendResponse({ success: true });
      break;
      
    case 'GET_SETTINGS':
      chrome.storage.local.get(['settings']).then(({ settings }) => {
        sendResponse({ settings: settings || {
          autoScan: true,
          notifications: true,
          encryption: true,
          dataRetention: 30
        }});
      });
      break;
      
    case 'UPDATE_SETTINGS':
      chrome.storage.local.set({ settings: message.settings }).then(() => {
        sendResponse({ success: true });
      });
      break;
      
    case 'CLEAR_DATA':
      clearUserData().then(() => {
        sendResponse({ success: true });
      });
      break;
      
    default:
      sendResponse({ error: 'Unknown message type' });
  }
  
  return true; // Keep message channel open for async response
});

// Handle tab updates
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && !tab.url.startsWith('chrome://')) {
    console.log('Tab updated:', tab.url);
    // Auto-inject content script if enabled
    chrome.storage.local.get(['settings']).then(({ settings }) => {
      if (settings?.autoScan) {
        injectContentScript(tabId);
      }
    });
  }
});

async function handleScanComplete(data, sender) {
  try {
    console.log('Handling scan complete:', data);
    
    // Store scan data
    await chrome.storage.local.set({
      privacy_audit_data: data,
      lastScanData: data,
      lastScanTimestamp: Date.now()
    });

    // Send notification if enabled and score is low
    const { settings } = await chrome.storage.local.get(['settings']);
    if (settings?.notifications && data.score < 60) {
      sendNotification(data);
    }

  } catch (error) {
    console.error('Error handling scan complete:', error);
  }
}

async function clearUserData() {
  const keys = await chrome.storage.local.get();
  const scanKeys = Object.keys(keys).filter(key => key.startsWith('scan_'));
  
  await chrome.storage.local.remove([
    ...scanKeys,
    'lastScanData',
    'lastScanTimestamp',
    'privacy_audit_data'
  ]);
}

function sendNotification(data) {
  const message = data.score < 30 
    ? `High privacy risk detected! Score: ${data.score}%`
    : `Privacy concerns found. Score: ${data.score}%`;

  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'assets/icon/icon.png',
    title: 'GuardLY Privacy Alert',
    message: message
  });
}

async function injectContentScript(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js']
    });
  } catch (error) {
    // Ignore errors for pages where we can't inject
    console.log('Could not inject content script:', error);
  }
}
