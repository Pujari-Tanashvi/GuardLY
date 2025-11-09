// Background script for GuardLY extension
import { encryptData, decryptData } from '../content/security.js';

class BackgroundService {
  constructor() {
    this.init();
  }

  init() {
    // Handle extension installation
    chrome.runtime.onInstalled.addListener((details) => {
      if (details.reason === 'install') {
        this.handleInstall();
      } else if (details.reason === 'update') {
        this.handleUpdate(details.previousVersion);
      }
    });

    // Handle messages from content scripts and popup
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      this.handleMessage(message, sender, sendResponse);
      return true; // Keep message channel open for async response
    });

    // Handle tab updates
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      if (changeInfo.status === 'complete' && tab.url) {
        this.handleTabUpdate(tabId, tab);
      }
    });
  }

  async handleInstall() {
    console.log('GuardLY extension installed');
    
    // Set default settings
    await chrome.storage.local.set({
      settings: {
        autoScan: true,
        notifications: true,
        encryption: true,
        dataRetention: 30 // days
      },
      installDate: Date.now()
    });

    // Open welcome page
    chrome.tabs.create({
      url: chrome.runtime.getURL('welcome.html')
    });
  }

  async handleUpdate(previousVersion) {
    console.log(`GuardLY updated from ${previousVersion}`);
    
    // Migrate settings if needed
    const { settings } = await chrome.storage.local.get(['settings']);
    if (!settings) {
      await chrome.storage.local.set({
        settings: {
          autoScan: true,
          notifications: true,
          encryption: true,
          dataRetention: 30
        }
      });
    }
  }

  async handleMessage(message, sender, sendResponse) {
    try {
      switch (message.type) {
        case 'SCAN_COMPLETE':
          await this.handleScanComplete(message.data, sender);
          sendResponse({ success: true });
          break;
          
        case 'GET_SETTINGS':
          const settings = await this.getSettings();
          sendResponse({ settings });
          break;
          
        case 'UPDATE_SETTINGS':
          await this.updateSettings(message.settings);
          sendResponse({ success: true });
          break;
          
        case 'CLEAR_DATA':
          await this.clearUserData();
          sendResponse({ success: true });
          break;
          
        case 'EXPORT_DATA':
          const exportData = await this.exportUserData();
          sendResponse({ data: exportData });
          break;
          
        default:
          sendResponse({ error: 'Unknown message type' });
      }
    } catch (error) {
      console.error('Background message handling error:', error);
      sendResponse({ error: error.message });
    }
  }

  async handleScanComplete(data, sender) {
    try {
      // Store scan data with encryption
      const encryptedData = await encryptData(data);
      
      await chrome.storage.local.set({
        [`scan_${Date.now()}`]: encryptedData,
        lastScanData: encryptedData,
        lastScanTimestamp: Date.now()
      });

      // Clean up old scan data based on retention policy
      await this.cleanupOldData();

      // Send notification if enabled
      const { settings } = await chrome.storage.local.get(['settings']);
      if (settings?.notifications && data.score < 60) {
        this.sendNotification(data);
      }

    } catch (error) {
      console.error('Error handling scan complete:', error);
    }
  }

  async getSettings() {
    const { settings } = await chrome.storage.local.get(['settings']);
    return settings || {
      autoScan: true,
      notifications: true,
      encryption: true,
      dataRetention: 30
    };
  }

  async updateSettings(newSettings) {
    const { settings } = await chrome.storage.local.get(['settings']);
    const updatedSettings = { ...settings, ...newSettings };
    await chrome.storage.local.set({ settings: updatedSettings });
  }

  async clearUserData() {
    const keys = await chrome.storage.local.get();
    const scanKeys = Object.keys(keys).filter(key => key.startsWith('scan_'));
    
    await chrome.storage.local.remove([
      ...scanKeys,
      'lastScanData',
      'lastScanTimestamp',
      'privacy_audit_data'
    ]);
  }

  async exportUserData() {
    const allData = await chrome.storage.local.get();
    const exportData = {
      exportDate: new Date().toISOString(),
      version: chrome.runtime.getManifest().version,
      data: {}
    };

    // Decrypt and include scan data
    for (const [key, value] of Object.entries(allData)) {
      if (key.startsWith('scan_') || key === 'lastScanData') {
        try {
          exportData.data[key] = await decryptData(value);
        } catch (error) {
          exportData.data[key] = value;
        }
      } else {
        exportData.data[key] = value;
      }
    }

    return exportData;
  }

  async cleanupOldData() {
    const { settings } = await chrome.storage.local.get(['settings']);
    const retentionDays = settings?.dataRetention || 30;
    const cutoffTime = Date.now() - (retentionDays * 24 * 60 * 60 * 1000);

    const allData = await chrome.storage.local.get();
    const keysToRemove = [];

    for (const [key, value] of Object.entries(allData)) {
      if (key.startsWith('scan_')) {
        try {
          const decryptedData = await decryptData(value);
          if (decryptedData.timestamp && new Date(decryptedData.timestamp).getTime() < cutoffTime) {
            keysToRemove.push(key);
          }
        } catch (error) {
          // If we can't decrypt, assume it's old and remove it
          keysToRemove.push(key);
        }
      }
    }

    if (keysToRemove.length > 0) {
      await chrome.storage.local.remove(keysToRemove);
      console.log(`Cleaned up ${keysToRemove.length} old scan records`);
    }
  }

  sendNotification(data) {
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

  async handleTabUpdate(tabId, tab) {
    // Inject content script if auto-scan is enabled
    const { settings } = await chrome.storage.local.get(['settings']);
    if (settings?.autoScan && tab.url && !tab.url.startsWith('chrome://')) {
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
  }
}

// Initialize background service
new BackgroundService();
