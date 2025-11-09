 document.addEventListener("DOMContentLoaded", () => {
    console.log('🛡️ GuardLY Popup Loaded');
    
    // Load privacy data and update score
    loadPrivacyData();
    
    // Listen for messages from content script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      console.log('📨 Popup received message:', message.type);
      if (message.type === 'SCAN_COMPLETE') {
        console.log('📊 Scan complete data:', message.data);
        
        // Check if the data contains an error
        if (message.data.error) {
          console.error('❌ Scan complete with error:', message.data.error);
          document.getElementById("score").innerText = "Error";
          updateDetectedInfo({});
          updateSuggestions({});
          updatePrivacyAnimations();
          return;
        }
        
        document.getElementById("score").innerText = `${message.data.score}%`;
        updateDetectedInfo(message.data.found);
        updateSuggestions(message.data.found);
        updatePrivacyAnimations();
      }
    });
    
    // Also try to get data from Chrome storage
    chrome.storage.local.get(['privacy_audit_data']).then((result) => {
      if (result.privacy_audit_data) {
        console.log('💾 Loaded data from storage:', result.privacy_audit_data);
        document.getElementById("score").innerText = `${result.privacy_audit_data.score}%`;
        updateDetectedInfo(result.privacy_audit_data.found);
        updateSuggestions(result.privacy_audit_data.found);
        updatePrivacyAnimations();
      }
    }).catch((error) => {
      console.warn('⚠️ Could not load data from storage:', error);
    });

    // Button event listeners
    document.getElementById("highlight").addEventListener("click", async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const button = document.getElementById("highlight");
      
      // Check if highlighting is currently active
      const isHighlighted = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          return document.querySelectorAll('mark[data-guardly-highlight]').length > 0;
        }
      });
      
      if (isHighlighted[0].result) {
        // Remove highlighting
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => {
            const highlights = document.querySelectorAll('mark[data-guardly-highlight]');
            highlights.forEach(highlight => {
              const parent = highlight.parentNode;
              parent.replaceChild(document.createTextNode(highlight.textContent), highlight);
              parent.normalize();
            });
          }
        });
        button.textContent = "Highlight";
        button.style.backgroundColor = "#4CAF50";
      } else {
        // Add highlighting
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => {
            // Get the detected data from the content script
            if (window.privacyScanner && window.privacyScanner.lastScanData) {
              const detectedData = window.privacyScanner.lastScanData.found;
              
              // Create a combined list of all detected items
              const allDetectedItems = [
                ...(detectedData.fullName || []),
                ...(detectedData.initials || []),
                ...(detectedData.maidenName || []),
                ...(detectedData.lastNameFirst || []),
                ...(detectedData.quotedName || []),
                ...(detectedData.nameInContext || []),
                ...(detectedData.email || []),
                ...(detectedData.phone || []),
                ...(detectedData.internationalPhone || []),
                ...(detectedData.address || []),
                ...(detectedData.city || []),
                ...(detectedData.state || []),
                ...(detectedData.country || []),
                ...(detectedData.zipCode || []),
                ...(detectedData.coordinates || []),
                ...(detectedData.neighborhood || []),
                ...(detectedData.landmark || []),
                ...(detectedData.locationInContext || [])
              ];
              
              // Remove duplicates and escape special regex characters
              const uniqueItems = [...new Set(allDetectedItems)].map(item => 
                item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
              );
              
              if (uniqueItems.length === 0) {
                console.log('No detected items to highlight');
                return;
              }
              
              // Create a regex pattern for all detected items
              const pattern = new RegExp(`\\b(${uniqueItems.join('|')})\\b`, 'gi');
              
            const walker = document.createTreeWalker(
              document.body,
              NodeFilter.SHOW_TEXT,
              null,
              false
            );
            
            const textNodes = [];
            let node;
            while (node = walker.nextNode()) {
              textNodes.push(node);
            }
            
            textNodes.forEach(textNode => {
              const text = textNode.textContent;
              const matches = text.match(pattern);
              if (matches) {
                  const highlighted = text.replace(pattern, '<mark data-guardly-highlight style="background: yellow; color: black; padding: 2px; border-radius: 3px;">$&</mark>');
                const wrapper = document.createElement('div');
                wrapper.innerHTML = highlighted;
                textNode.parentNode.replaceChild(wrapper, textNode);
              }
            });
            } else {
              console.log('No scan data available. Please scan the page first.');
            }
        }
      });
        button.textContent = "Unhighlight";
        button.style.backgroundColor = "#f44336";
      }
    });

    document.getElementById("redact").addEventListener("click", async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          // Redact personal data on the page with improved accuracy
          const patterns = {
            fullName: /\b(?:Mr\.|Mrs\.|Ms\.|Dr\.|Prof\.|Rev\.|Capt\.|Lt\.|Col\.|Gen\.)?\s*[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,}){1,2}(?:\s+(?:Jr\.|Sr\.|III|IV|V))?\b/g,
            initials: /\b[A-Z]\.\s[A-Z]\.(?:\s[A-Z]\.)?\b/g,
            lastNameFirst: /\b[A-Z][a-z]{2,},\s*[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,})?\b/g,
            quotedName: /"[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,}){1,2}"/g,
            phone: /\b(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})\b/g,
            email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
            address: /\b\d{1,5}\s+[A-Za-z0-9\s]{3,50}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Circle|Cir|Court|Ct|Place|Pl|Highway|Hwy|Parkway|Pkwy|Crescent|Cres|Terrace|Terr|Square|Sq|Commons|Common)\b/g,
            city: /\b(?:[A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})*)\s+(?:City|Town|Village|Borough|Municipality|Metro|Metropolitan)\b/g,
            neighborhood: /\b(?:[A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})*)\s+(?:Neighborhood|District|Area|Region|Zone)\b/g,
            landmark: /\b(?:[A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})*)\s+(?:Airport|Station|Hospital|University|College|School|Mall|Center|Centre|Park|Garden|Museum|Library|Theater|Theatre)\b/g,
            state: /\b(?:Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming)\b/g,
            country: /\b(?:United States|USA|US|Canada|Mexico|United Kingdom|UK|France|Germany|Italy|Spain|Japan|China|India|Australia|Brazil|Russia|South Korea|Netherlands|Sweden|Norway|Denmark|Finland|Switzerland|Austria|Belgium|Poland|Czech Republic|Hungary|Portugal|Greece|Turkey|Israel|Saudi Arabia|United Arab Emirates|South Africa|Egypt|Nigeria|Kenya|Morocco|Argentina|Chile|Colombia|Peru|Venezuela|Thailand|Vietnam|Philippines|Indonesia|Malaysia|Singapore|New Zealand)\b/g,
            zipCode: /\b\d{5}(?:-\d{4})?\b/g
          };
          
          Object.values(patterns).forEach(pattern => {
            const walker = document.createTreeWalker(
              document.body,
              NodeFilter.SHOW_TEXT,
              null,
              false
            );
            
            const textNodes = [];
            let node;
            while (node = walker.nextNode()) {
              textNodes.push(node);
            }
            
            textNodes.forEach(textNode => {
              const text = textNode.textContent;
              const redacted = text.replace(pattern, '[REDACTED]');
              if (redacted !== text) {
                textNode.textContent = redacted;
              }
            });
          });
        }
      });
    });

    document.getElementById("mask").addEventListener("click", async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          // Mask personal data on the page with improved accuracy
          const patterns = {
            fullName: /\b(?:Mr\.|Mrs\.|Ms\.|Dr\.|Prof\.|Rev\.|Capt\.|Lt\.|Col\.|Gen\.)?\s*[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,}){1,2}(?:\s+(?:Jr\.|Sr\.|III|IV|V))?\b/g,
            initials: /\b[A-Z]\.\s[A-Z]\.(?:\s[A-Z]\.)?\b/g,
            lastNameFirst: /\b[A-Z][a-z]{2,},\s*[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,})?\b/g,
            quotedName: /"[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,}){1,2}"/g,
            phone: /\b(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})\b/g,
            email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
            address: /\b\d{1,5}\s+[A-Za-z0-9\s]{3,50}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Circle|Cir|Court|Ct|Place|Pl|Highway|Hwy|Parkway|Pkwy|Crescent|Cres|Terrace|Terr|Square|Sq|Commons|Common)\b/g,
            city: /\b(?:[A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})*)\s+(?:City|Town|Village|Borough|Municipality|Metro|Metropolitan)\b/g,
            neighborhood: /\b(?:[A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})*)\s+(?:Neighborhood|District|Area|Region|Zone)\b/g,
            landmark: /\b(?:[A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})*)\s+(?:Airport|Station|Hospital|University|College|School|Mall|Center|Centre|Park|Garden|Museum|Library|Theater|Theatre)\b/g,
            state: /\b(?:Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming)\b/g,
            country: /\b(?:United States|USA|US|Canada|Mexico|United Kingdom|UK|France|Germany|Italy|Spain|Japan|China|India|Australia|Brazil|Russia|South Korea|Netherlands|Sweden|Norway|Denmark|Finland|Switzerland|Austria|Belgium|Poland|Czech Republic|Hungary|Portugal|Greece|Turkey|Israel|Saudi Arabia|United Arab Emirates|South Africa|Egypt|Nigeria|Kenya|Morocco|Argentina|Chile|Colombia|Peru|Venezuela|Thailand|Vietnam|Philippines|Indonesia|Malaysia|Singapore|New Zealand)\b/g,
            zipCode: /\b\d{5}(?:-\d{4})?\b/g
          };
          
          Object.values(patterns).forEach(pattern => {
            const walker = document.createTreeWalker(
              document.body,
              NodeFilter.SHOW_TEXT,
              null,
              false
            );
            
            const textNodes = [];
            let node;
            while (node = walker.nextNode()) {
              textNodes.push(node);
            }
            
            textNodes.forEach(textNode => {
              const text = textNode.textContent;
              const masked = text.replace(pattern, (match) => {
                if (match.includes('@')) {
                  const [user, domain] = match.split('@');
                  return user.substring(0, 2) + '***@' + domain;
                } else if (match.match(/\d/)) {
                  return match.substring(0, 3) + '***' + match.substring(match.length - 2);
                } else {
                  return match.substring(0, 2) + '***';
                }
              });
              if (masked !== text) {
                textNode.textContent = masked;
              }
            });
          });
        }
      });
    });

    document.getElementById("unmask").addEventListener("click", async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => window.location.reload()
      });
    });

    document.getElementById("scan").addEventListener("click", async () => {
      console.log('🔍 Manual scan triggered');
      const scanButton = document.getElementById("scan");
      const originalText = scanButton.textContent;
      
      try {
        // Show loading state
        scanButton.textContent = "Scanning...";
        scanButton.disabled = true;
        
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        // First, clear any existing highlights
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => {
            const highlights = document.querySelectorAll('mark[data-guardly-highlight]');
            highlights.forEach(highlight => {
              const parent = highlight.parentNode;
              parent.replaceChild(document.createTextNode(highlight.textContent), highlight);
              parent.normalize();
            });
          }
        });
        
        // Reset highlight button state
        const highlightButton = document.getElementById("highlight");
        highlightButton.textContent = "Highlight";
        highlightButton.style.backgroundColor = "#4CAF50";
        
        // Send message to content script to trigger scan
        const response = await chrome.tabs.sendMessage(tab.id, { type: 'REQUEST_SCAN' });
        console.log('📊 Scan response:', response);
        
        if (response) {
          // Check if response contains an error
          if (response.error) {
            console.error('❌ Scan error:', response.message);
            document.getElementById("score").innerText = "Error";
            updateDetectedInfo({});
            updateSuggestions({});
            updatePrivacyAnimations();
            
            // Show error message to user
            const errorMessage = response.message || 'Unknown error occurred';
            alert(`Scan failed: ${errorMessage}\n\nPlease try reloading the page and scanning again.`);
            return;
          }
          
          document.getElementById("score").innerText = `${response.score}%`;
          updateDetectedInfo(response.found);
          updateSuggestions(response.found);
          updatePrivacyAnimations();
          
          // Store the scan data for highlighting
          try {
            await chrome.storage.local.set({ 
              privacy_audit_data: response,
              last_scan_timestamp: Date.now()
            });
          } catch (storageError) {
            console.warn('⚠️ Could not store scan data:', storageError);
          }
        }
      } catch (error) {
        console.error('❌ Error triggering scan:', error);
        
        // Check if it's an extension context error
        if (error.message && error.message.includes('Extension context invalidated')) {
          alert('Extension context invalidated. Please reload the page and try again.');
          return;
        }
        
        // Fallback: try to inject content script and scan
        try {
          const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          const result = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => {
              if (window.privacyScanner) {
                return window.privacyScanner.scanPage();
              }
              return null;
            }
          });
          
          if (result && result[0] && result[0].result) {
            const response = result[0].result;
            
            // Check if response contains an error
            if (response.error) {
              console.error('❌ Fallback scan error:', response.message);
              document.getElementById("score").innerText = "Error";
              updateDetectedInfo({});
              updateSuggestions({});
              alert(`Scan failed: ${response.message}\n\nPlease try reloading the page and scanning again.`);
              return;
            }
            
            document.getElementById("score").innerText = `${response.score}%`;
            updateDetectedInfo(response.found);
            updateSuggestions(response.found);
            updatePrivacyAnimations();
            
            // Store the scan data for highlighting
            try {
              await chrome.storage.local.set({ 
                privacy_audit_data: response,
                last_scan_timestamp: Date.now()
              });
            } catch (storageError) {
              console.warn('⚠️ Could not store fallback scan data:', storageError);
            }
          }
        } catch (injectError) {
          console.error('❌ Error injecting script:', injectError);
          alert('Failed to scan the page. Please try reloading the page and scanning again.');
        }
      } finally {
        // Reset button state
        scanButton.textContent = originalText;
        scanButton.disabled = false;
      }
    });

    document.getElementById("export").addEventListener("click", async () => {
      const data = JSON.parse(localStorage.getItem("privacy_audit_data"));
      if (data) {
        const report = {
          timestamp: new Date().toISOString(),
          privacyScore: data.score,
          foundData: data.found,
          suggestions: [
            "Mask your email to avoid spam",
            "Do not share exact location publicly", 
            "Use initials instead of full name"
          ]
        };
        
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `privacy-report-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
    });

    // Details toggle functionality
    document.getElementById("detailsToggle").addEventListener("click", () => {
      const detailsContent = document.getElementById("detailsContent");
      const toggle = document.getElementById("detailsToggle");
      
      if (detailsContent.style.display === "none") {
        detailsContent.style.display = "block";
        toggle.textContent = "Hide Details";
      } else {
        detailsContent.style.display = "none";
        toggle.textContent = "Show Details";
      }
    });
  });

  // Function to load privacy data
  function loadPrivacyData() {
    try {
      const data = JSON.parse(localStorage.getItem("privacy_audit_data"));
      if (data) {
        console.log('📊 Loaded data from localStorage:', data);
        document.getElementById("score").innerText = `${data.score}%`;
        updateDetectedInfo(data.found);
        updateSuggestions(data.found);
        updatePrivacyAnimations();
      }
    } catch (error) {
      console.log('❌ Error loading data from localStorage:', error);
    }
  }

  // Function to update detected information display
  function updateDetectedInfo(found) {
    if (!found) {
      console.log('❌ No found data to display');
      return;
    }

    console.log('📊 Updating detected info with:', found);
    
    // Update animations based on privacy score
    updatePrivacyAnimations();

    // Calculate total counts - including new patterns
    const nameCount = (found.fullName?.length || 0) + (found.initials?.length || 0) + 
                     (found.maidenName?.length || 0) + (found.lastNameFirst?.length || 0) + 
                     (found.quotedName?.length || 0) + (found.nameInContext?.length || 0);
    const emailCount = found.email?.length || 0;
    const phoneCount = (found.phone?.length || 0) + (found.internationalPhone?.length || 0);
    const locationCount = (found.address?.length || 0) + (found.city?.length || 0) + 
                         (found.state?.length || 0) + (found.country?.length || 0) + 
                         (found.zipCode?.length || 0) + (found.coordinates?.length || 0) +
                         (found.neighborhood?.length || 0) + (found.landmark?.length || 0) +
                         (found.locationInContext?.length || 0);

    console.log('📈 Counts:', { nameCount, emailCount, phoneCount, locationCount });

    // Update count displays
    document.getElementById("nameCount").textContent = nameCount;
    document.getElementById("emailCount").textContent = emailCount;
    document.getElementById("phoneCount").textContent = phoneCount;
    document.getElementById("locationCount").textContent = locationCount;

    // Update detailed information
    updateDetailSection("nameDetails", "Names", [
      ...(found.fullName || []),
      ...(found.initials || []),
      ...(found.maidenName || []),
      ...(found.lastNameFirst || []),
      ...(found.quotedName || []),
      ...(found.nameInContext || [])
    ]);

    updateDetailSection("emailDetails", "Email Addresses", found.email || []);
    updateDetailSection("phoneDetails", "Phone Numbers", [
      ...(found.phone || []),
      ...(found.internationalPhone || [])
    ]);
    
    const allLocations = [
      ...(found.address || []),
      ...(found.city || []),
      ...(found.state || []),
      ...(found.country || []),
      ...(found.zipCode || []),
      ...(found.coordinates || []),
      ...(found.neighborhood || []),
      ...(found.landmark || []),
      ...(found.locationInContext || [])
    ];
    updateDetailSection("locationDetails", "Locations", allLocations);
  }

  // Function to update individual detail sections
  function updateDetailSection(elementId, title, items) {
    const element = document.getElementById(elementId);
    if (!element) return;

    if (items.length === 0) {
      element.innerHTML = `<div class="detail-title">${title}</div><div class="no-items">None detected</div>`;
      return;
    }

    const itemsHtml = items.map(item => 
      `<div class="detail-item">${escapeHtml(item)}</div>`
    ).join('');

    element.innerHTML = `
      <div class="detail-title">${title}</div>
      <div class="detail-items">${itemsHtml}</div>
    `;
  }

  // Function to update suggestions based on detected data
  function updateSuggestions(found) {
    const suggestionsList = document.getElementById("suggestionsList");
    const suggestions = [];

    if (found.fullName && found.fullName.length > 0) {
      suggestions.push("Consider using initials instead of full names");
    }
    if (found.email && found.email.length > 0) {
      suggestions.push("Mask your email to avoid spam and phishing");
    }
    if (found.phone && found.phone.length > 0) {
      suggestions.push("Be cautious about sharing phone numbers publicly");
    }
    if (found.address && found.address.length > 0) {
      suggestions.push("Avoid sharing exact addresses on public pages");
    }
    if (found.city && found.city.length > 0) {
      suggestions.push("Consider being less specific about your location");
    }
    if (found.zipCode && found.zipCode.length > 0) {
      suggestions.push("Zip codes can reveal your general area");
    }

    // Default suggestions if no specific issues found
    if (suggestions.length === 0) {
      suggestions.push("Keep your personal information private");
      suggestions.push("Review what you share on social media");
      suggestions.push("Use privacy settings on your accounts");
    }

    suggestionsList.innerHTML = suggestions.map(suggestion => 
      `<li>${suggestion}</li>`
    ).join('');
  }

  // Helper function to escape HTML
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Function to update privacy animations based on score
  function updatePrivacyAnimations() {
    const scoreElement = document.getElementById("score");
    const emojiElement = document.getElementById("privacyEmoji");
    const warningLightsContainer = document.getElementById("warningLights");
    const fallingDropsContainer = document.getElementById("fallingDrops");
    
    if (!scoreElement || !emojiElement) return;
    
    const scoreText = scoreElement.textContent;
    const score = parseInt(scoreText.replace('%', ''));
    
    // Clear existing animations
    scoreElement.className = 'score-number';
    emojiElement.className = 'privacy-emoji';
    warningLightsContainer.innerHTML = '';
    fallingDropsContainer.innerHTML = '';
    
    if (isNaN(score)) return;
    
    // Update score styling and emoji based on score
    if (score < 30) {
      // Very low score - red alert
      scoreElement.classList.add('low-score');
      emojiElement.textContent = '😭';
      emojiElement.classList.add('crying');
      createWarningLights();
      createFallingDrops('💧', 8);
    } else if (score < 60) {
      // Medium score - orange warning
      scoreElement.classList.add('medium-score');
      emojiElement.textContent = '😰';
      emojiElement.classList.add('worried');
      createWarningLights(3);
      createFallingDrops('💧', 4);
    } else if (score < 80) {
      // Good score - slight concern
      emojiElement.textContent = '😐';
      createFallingDrops('💧', 2);
    } else {
      // Excellent score - happy
      emojiElement.textContent = '😊';
    }
  }

  // Function to create warning lights
  function createWarningLights(count = 6) {
    const container = document.getElementById("warningLights");
    if (!container) return;
    
    for (let i = 0; i < count; i++) {
      const light = document.createElement('div');
      light.className = 'warning-light';
      light.style.left = Math.random() * 90 + '%';
      light.style.top = Math.random() * 90 + '%';
      light.style.animationDelay = Math.random() * 0.5 + 's';
      container.appendChild(light);
    }
  }

  // Function to create falling drops
  function createFallingDrops(emoji = '💧', count = 5) {
    const container = document.getElementById("fallingDrops");
    if (!container) return;
    
    for (let i = 0; i < count; i++) {
      const drop = document.createElement('div');
      drop.className = 'falling-drop';
      drop.textContent = emoji;
      drop.style.left = Math.random() * 90 + '%';
      drop.style.animationDelay = Math.random() * 3 + 's';
      drop.style.animationDuration = (2 + Math.random() * 2) + 's';
      container.appendChild(drop);
    }
  }
  