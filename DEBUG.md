# GuardLY Debugging Guide

## Quick Fix for Detection Issues

The extension has been updated with enhanced detection patterns and debugging. Here's how to test and debug:

### 1. **Reload the Extension**
1. Go to `chrome://extensions/`
2. Find GuardLY extension
3. Click the refresh/reload button
4. This ensures the latest code is loaded

### 2. **Test with the Test Page**
1. Open `test-page.html` in your browser
2. This page contains various personal information to test detection
3. Click the GuardLY icon to see if it detects the data

### 3. **Use the Manual Scan Button**
1. Click the GuardLY icon
2. Click the blue "🔍 Scan Now" button
3. This triggers a manual scan of the current page

### 4. **Check Browser Console**
1. Press F12 to open Developer Tools
2. Go to the Console tab
3. Look for GuardLY messages:
   - `🛡️ GuardLY Content Script Loaded on: [URL]`
   - `🔍 Scanning page text length: [number]`
   - `📊 Detected data: [object]`
   - `🎯 Privacy score: [number]`

### 5. **Debug Steps**

#### If Content Script Isn't Loading:
- Check console for errors
- Verify extension permissions
- Try refreshing the page

#### If Detection Isn't Working:
- Check if content script loaded (look for console messages)
- Try the "Scan Now" button
- Check if text is being extracted (look for "Scanning page text length")

#### If Popup Shows 0 Counts:
- Check console for "Detected data" messages
- Verify the data is being sent to popup
- Try manual scan button

### 6. **Enhanced Detection Patterns**

The extension now detects:
- **Names**: Full names, initials, maiden names
- **Contact**: Emails, phone numbers (US and international)
- **Location**: Addresses, cities, states, countries, ZIP codes, coordinates
- **Sensitive**: SSNs (full and partial), credit cards, dates of birth

### 7. **Expected Results on Test Page**

When scanning `test-page.html`, you should see:
- **Names**: 4 (Robert T. Johnson, Sarah Elizabeth Smith, J. D. Smith, Cabe)
- **Emails**: 1 (robert.johnson@example.com)
- **Phones**: 2 (555-123-4567, +1-555-987-6543)
- **Locations**: 6 (address, city, state, country, ZIP, coordinates)

### 8. **Troubleshooting Commands**

Open browser console and try:
```javascript
// Check if content script is loaded
console.log(window.privacyScanner);

// Manual scan
window.privacyScanner.scanPage();

// Check stored data
chrome.storage.local.get(['privacy_audit_data']).then(console.log);
```

### 9. **Common Issues & Solutions**

| Issue | Solution |
|-------|----------|
| Extension not loading | Reload extension in chrome://extensions/ |
| Content script not running | Check console for errors, refresh page |
| Detection not working | Use "Scan Now" button, check console logs |
| Popup shows 0 counts | Check if data is being detected in console |
| Permission errors | Ensure extension has proper permissions |

### 10. **Success Indicators**

✅ **Working correctly when you see:**
- Console shows "GuardLY Content Script Loaded"
- Console shows "Scanning page text length: [number]"
- Console shows "Detected data: [object with data]"
- Popup shows non-zero counts
- Privacy score is calculated correctly

The extension should now properly detect personal information on web pages!
