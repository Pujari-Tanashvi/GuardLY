import { extractPersonalData, calculatePrivacyScore } from './nlp-detection.js';
import { encryptData, decryptData } from './security.js';

class PrivacyScanner {
  constructor() {
    this.scanTimeout = null;
    this.observer = null;
    this.isScanning = false;
    this.lastScanData = null;
    
    this.init();
  }

  init() {
    // Initial scan when page loads
    this.scanPage();
    
    // Set up automatic scanning for dynamic content
    this.setupMutationObserver();
    
    // Scan when page becomes visible again
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.scanPage();
      }
    });

    // Listen for messages from popup
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.type === 'REQUEST_SCAN') {
        const data = this.scanPage();
        sendResponse(data);
      }
    });
  }

  // --- LinkedIn-Specific Extraction START ---
  function isLinkedInProfilePage() {
    return /https:\/\/www\.linkedin\.com\/in\//.test(window.location.href);
  }

  function plausibleName(value) {
    const blacklist = ['followers', 'connections', 'open to work', 'premium', 'job', 'school', 'engineer', 'developer', 'intern', 'company', 'student', 'founder'];
    if (!value) return false;
    if (value.length < 3 || value.length > 40) return false;
    const lower = value.trim().toLowerCase();
    return !blacklist.some(bad => lower.includes(bad)) &&
           /^[A-Z][a-z]+( [A-Z][a-z]+)+$/.test(value.trim()); // At least two words, capitalized
  }
  function plausibleLocation(value) {
    if (!value) return false;
    if (value.length < 2 || value.length > 40) return false;
    // Exclude words not likely to be a location
    const blacklist = ['school', 'academy', 'intern', 'followers', 'connections', 'open to work', 'student', 'job', 'hiring', 'premium', 'linkedin', 'company', 'group'];
    const lower = value.trim().toLowerCase();
    return !blacklist.some(bad => lower.includes(bad));
  }
  async function extractLinkedInProfileData() {
    // Debug info
    console.log('[GuardLY] LinkedIn extraction started');
    // Name extraction
    const nameSelectors = [
      '.text-heading-xlarge',
      'h1',
      '[data-test-profile-name]',
      '.pv-text-details__left-panel h1',
      '.text-heading-large',
      '.top-card-layout__title',
      '.ph5.pb5 .text-heading-xlarge'
    ];
    let name = '';
    for (const sel of nameSelectors) {
      const elem = document.querySelector(sel);
      console.log(`[GuardLY] Name selector tried:`, sel, 'Value:', elem ? elem.textContent.trim() : '[not found]');
      if (elem && plausibleName(elem.textContent.trim())) {
        name = elem.textContent.trim();
        console.log(`[GuardLY] Name PASSED plausibility:`, name);
        break;
      }
    }
    if (!name) console.log('[GuardLY] No plausible name found.');
    // Location extraction
    const locSelectors = [
      '.text-body-small.inline.t-black--light.break-words',
      '.pv-text-details__left-panel .text-body-small',
      '.pv-top-card--list-bullet .text-body-small',
      '[data-test-region]',
      '.top-card-layout__entity-info .text-body-small',
      '.text-body-medium.break-words',
      '.inline-flex.align-items-center.text-body-small'
    ];
    let location = '';
    for (const sel of locSelectors) {
      const elem = document.querySelector(sel);
      console.log(`[GuardLY] Location selector tried:`, sel, 'Value:', elem ? elem.textContent.trim() : '[not found]');
      if (elem && plausibleLocation(elem.textContent.trim())) {
        location = elem.textContent.trim();
        console.log(`[GuardLY] Location PASSED plausibility:`, location);
        break;
      }
    }
    if (!location) console.log('[GuardLY] No plausible location found.');
    // Email extraction
    let email = '';
    const mailLinks = Array.from(document.querySelectorAll('a[href^="mailto:"]'));
    if (mailLinks.length) {
      const unique = Array.from(new Set(mailLinks.map(a => a.href.replace('mailto:', '').trim())));
      email = unique[0] || '';
      console.log(`[GuardLY] Found mailto: links:`, unique);
    }
    if (!email) {
      // Backup: search all visible texts
      const textNodes = Array.from(document.querySelectorAll('body,body *')).map(el => el.innerText).filter(Boolean);
      for (let textChunk of textNodes) {
        const match = textChunk.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
        if (match) {
          email = match[0];
          console.log(`[GuardLY] Email found by regex scan:`, email);
          break;
        }
      }
    }
    if (!email) console.log('[GuardLY] No email found.');
    console.log('[GuardLY] Extraction result:', { fullName: name, location, email });
    return {
      fullName: name ? [name] : [],
      location: location ? [location] : [],
      email: email ? [email] : []
    };
  }
  // --- LinkedIn-Specific Extraction END ---

  // PATCH scanPage to use exact LinkedIn structure if possible
  async scanPage() {
    if (this.isScanning) return this.lastScanData;
    this.isScanning = true;
    try {
      let found;
      if (isLinkedInProfilePage()) {
        found = await extractLinkedInProfileData();
      } else {
        const bodyText = document.body.innerText;
        found = await extractPersonalData(bodyText);
      }
      const score = calculatePrivacyScore(found);
      // Store the data with timestamp and page URL
      const auditData = {
        found,
        score,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        title: document.title,
        domain: window.location.hostname
      };
      // Encrypt sensitive data before storing
      const encryptedData = await encryptData(auditData);
      // Store in Chrome storage
      await chrome.storage.local.set({ 
        privacy_audit_data: encryptedData,
        last_scan_timestamp: Date.now()
      });
      // Send message to popup if it's open
      chrome.runtime.sendMessage({
        type: 'SCAN_COMPLETE',
        data: auditData
      });
      this.lastScanData = auditData;
      return auditData;
    } catch (error) {
      console.error('Error during privacy scan:', error);
      return null;
    } finally {
      this.isScanning = false;
    }
  }

  setupMutationObserver() {
    this.observer = new MutationObserver(() => {
      // Debounce scanning to avoid excessive processing
      clearTimeout(this.scanTimeout);
      this.scanTimeout = setTimeout(() => {
        this.scanPage();
      }, 1000);
    });
    
    // Start observing changes to the document
    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  destroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
    if (this.scanTimeout) {
      clearTimeout(this.scanTimeout);
    }
  }
}

// Initialize the privacy scanner
const privacyScanner = new PrivacyScanner();

// Clean up when page unloads
window.addEventListener('beforeunload', () => {
  privacyScanner.destroy();
});
