import React from 'react';
import { motion } from 'framer-motion';

const ActionButtons = () => {
  const handleAction = async (action) => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      switch (action) {
        case 'highlight':
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: highlightPersonalData
          });
          break;
        case 'redact':
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: redactPersonalData
          });
          break;
        case 'mask':
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: maskPersonalData
          });
          break;
        case 'unmask':
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => window.location.reload()
          });
          break;
        case 'export':
          await exportReport();
          break;
      }
    } catch (error) {
      console.error('Error executing action:', error);
    }
  };

  const exportReport = async () => {
    try {
      const data = await chrome.storage.local.get(['privacy_audit_data']);
      if (data.privacy_audit_data) {
        const report = {
          timestamp: new Date().toISOString(),
          privacyScore: data.privacy_audit_data.score,
          foundData: data.privacy_audit_data.found,
          suggestions: generateSuggestions(data.privacy_audit_data.found)
        };
        
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `privacy-report-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error exporting report:', error);
    }
  };

  const generateSuggestions = (found) => {
    const suggestions = [];
    if (found.fullName?.length) suggestions.push("Consider using initials instead of full names");
    if (found.email?.length) suggestions.push("Mask your email to avoid spam and phishing");
    if (found.phone?.length) suggestions.push("Be cautious about sharing phone numbers publicly");
    if (found.address?.length) suggestions.push("Avoid sharing exact addresses on public pages");
    return suggestions;
  };

  const Button = ({ action, icon, label, color, description }) => (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => handleAction(action)}
      className={`${color} rounded-lg p-3 text-center transition-all duration-200 hover:shadow-lg`}
    >
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-sm font-semibold text-white">{label}</div>
      <div className="text-xs text-white/80 mt-1">{description}</div>
    </motion.button>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="card"
    >
      <h3 className="text-lg font-semibold text-white mb-4">Actions</h3>
      
      <div className="grid grid-cols-2 gap-3 mb-4">
        <Button
          action="highlight"
          icon="👁️"
          label="Highlight"
          color="bg-blue-600 hover:bg-blue-700"
          description="Show detected data"
        />
        <Button
          action="redact"
          icon="⚡"
          label="Redact"
          color="bg-orange-600 hover:bg-orange-700"
          description="Hide sensitive info"
        />
        <Button
          action="mask"
          icon="🔒"
          label="Mask"
          color="bg-purple-600 hover:bg-purple-700"
          description="Partially hide data"
        />
        <Button
          action="unmask"
          icon="🔓"
          label="Unmask"
          color="bg-gray-600 hover:bg-gray-700"
          description="Restore original"
        />
      </div>
      
      <Button
        action="export"
        icon="📄"
        label="Export Report"
        color="bg-green-600 hover:bg-green-700"
        description="Download privacy report"
      />
    </motion.div>
  );
};

// Functions to be injected into the page
const highlightPersonalData = () => {
  const patterns = {
    fullName: /\b[A-Z][a-z]+\s[A-Z][a-z]+(?:\s[A-Z][a-z]+)?\b/g,
    initials: /\b[A-Z]\.\s[A-Z]\.\b/g,
    phone: /\b(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})\b/g,
    email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    address: /\b\d+\s+[A-Za-z0-9\s]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Circle|Cir|Court|Ct)\b/g,
    city: /\b(?:[A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\s?(?:City|Town|Village|Borough)\b/g,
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
      const matches = text.match(pattern);
      if (matches) {
        const highlighted = text.replace(pattern, '<mark style="background: yellow; color: black; padding: 2px 4px; border-radius: 3px;">$&</mark>');
        const wrapper = document.createElement('div');
        wrapper.innerHTML = highlighted;
        textNode.parentNode.replaceChild(wrapper, textNode);
      }
    });
  });
};

const redactPersonalData = () => {
  const patterns = {
    fullName: /\b[A-Z][a-z]+\s[A-Z][a-z]+(?:\s[A-Z][a-z]+)?\b/g,
    initials: /\b[A-Z]\.\s[A-Z]\.\b/g,
    phone: /\b(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})\b/g,
    email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    address: /\b\d+\s+[A-Za-z0-9\s]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Circle|Cir|Court|Ct)\b/g,
    city: /\b(?:[A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\s?(?:City|Town|Village|Borough)\b/g,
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
};

const maskPersonalData = () => {
  const patterns = {
    fullName: /\b[A-Z][a-z]+\s[A-Z][a-z]+(?:\s[A-Z][a-z]+)?\b/g,
    initials: /\b[A-Z]\.\s[A-Z]\.\b/g,
    phone: /\b(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})\b/g,
    email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    address: /\b\d+\s+[A-Za-z0-9\s]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Circle|Cir|Court|Ct)\b/g,
    city: /\b(?:[A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\s?(?:City|Town|Village|Borough)\b/g,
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
};

export default ActionButtons;
