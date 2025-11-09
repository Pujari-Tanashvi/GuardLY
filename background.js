<<<<<<< HEAD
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
=======
import * as script from "./script.js";

// Main extension logic
window.onload = async () => {
    //Execute getData() after page load
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Define the getData function in the content script context
    chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
            function getData() {
                const body = document.querySelector('body');
                const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
                const strictPhoneRegex = /(?<!\d)(?:\(\d{3}\)|\d{3})[-\s]?\d{3}[-\s]?\d{4}(?!\d)/g;
                
                // Location regex patterns
                const addressRegex = /\b\d+\s+[A-Za-z\s,]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Circle|Cir|Way|Place|Pl)\b,?\s*[A-Za-z\s]+,?\s*[A-Z]{2}\s*\d{5}(?:-\d{4})?\b/gi;
                const cityStateRegex = /\b(?:[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*,\s*[A-Z]{2})\b/g;
                const coordinatesRegex = /\b[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)\b/g;

                let textNode, emails = [], phones = [], locations = [];
                let ele = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
                while (textNode = ele.nextNode()) {
                    let textContent = textNode.textContent;

                    let foundEmail = textContent.match(emailRegex);
                    let foundPhone = textContent.match(strictPhoneRegex)?.filter(num => {
                        return /[-\s()]/.test(num);
                    });
                    
                    // Find locations
                    let foundAddress = textContent.match(addressRegex) || [];
                    let foundCityState = textContent.match(cityStateRegex) || [];
                    let foundCoordinates = textContent.match(coordinatesRegex) || [];
                    let foundLocations = [...foundAddress, ...foundCityState, ...foundCoordinates];

                    if (foundEmail) emails = [...emails, ...foundEmail];
                    if (foundPhone) phones = [...phones, ...foundPhone];
                    if (foundLocations.length > 0) locations = [...locations, ...foundLocations];
                }

                // Remove duplicates
                emails = [...new Set(emails)];
                phones = [...new Set(phones)];
                locations = [...new Set(locations)];

                // Send data
                chrome.runtime.sendMessage({ emails, phones, locations });
            }
            
            // Execute the function
            getData();
        }
    });

    //Set selected mode & update some styles
    script.selectMode();
    
    // Listen for messages from content script
    chrome.runtime.onMessage.addListener((data) => {
        const mode = localStorage.getItem('mode') || 'emails';
        if (mode === 'emails') {
            script.updatePopup(data.emails || []);
        } else if (mode === 'phones') {
            script.updatePopup(data.phones || []);
        } else if (mode === 'locations') {
            script.updatePopup(data.locations || []);
        }
    });
}
>>>>>>> d3ead32d040ecd1d43cdbdd6e1fcee3c1d5c5d4a
