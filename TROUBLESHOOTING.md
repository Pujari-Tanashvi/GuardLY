# GuardLY Extension Troubleshooting Guide

## Common Issues and Solutions

### 1. "Could not load background script" Error

**Problem**: Extension fails to load with background script error.

**Solution**:
- ✅ **Fixed**: Background script now exists at `background.js` in root directory
- Ensure the file is not corrupted
- Check that Chrome has permission to load the script

### 2. "Could not load manifest" Error

**Problem**: Manifest file cannot be loaded.

**Solution**:
- ✅ **Fixed**: Manifest paths updated to correct file locations
- Verify `manifest.json` exists in root directory
- Check JSON syntax is valid (no trailing commas, proper quotes)

### 3. Extension Loads But Doesn't Work

**Problem**: Extension loads but popup doesn't open or scanning doesn't work.

**Solutions**:
1. **Check Console Errors**:
   - Open Chrome DevTools (F12)
   - Go to Console tab
   - Look for JavaScript errors

2. **Verify File Permissions**:
   - Ensure all files are readable
   - Check that popup files exist in `popup/` directory

3. **Test Content Script**:
   - Go to any webpage
   - Open DevTools Console
   - Look for "GuardLY Content Script Loaded" message

### 4. Popup Doesn't Show Data

**Problem**: Popup opens but shows no detected information.

**Solutions**:
1. **Check Content Script Injection**:
   - Verify content script is running
   - Check for "Privacy Scanner" messages in console

2. **Test on Different Pages**:
   - Try pages with known personal information
   - Test on simple HTML pages first

3. **Manual Scan Trigger**:
   - Refresh the page
   - Wait a few seconds for automatic scan

### 5. Action Buttons Don't Work

**Problem**: Highlight, redact, mask buttons don't function.

**Solutions**:
1. **Check Permissions**:
   - Verify extension has "scripting" permission
   - Check "activeTab" permission is granted

2. **Test on Simple Pages**:
   - Try on basic HTML pages first
   - Avoid complex SPAs initially

### 6. Storage Issues

**Problem**: Data not persisting between sessions.

**Solutions**:
1. **Check Chrome Storage**:
   - Go to `chrome://extensions/`
   - Click "Details" on GuardLY
   - Check "Storage" section

2. **Clear and Reset**:
   - Clear extension data
   - Reload the extension

## File Structure Verification

Ensure your GuardLY folder contains:

```
GuardLY/
├── manifest.json          ✅ Required
├── background.js          ✅ Required  
├── content.js             ✅ Required
├── popup/
│   ├── popup.html         ✅ Required
│   ├── popup.js           ✅ Required
│   └── popup.css          ✅ Required
├── assets/
│   └── icon/
│       └── icon.png       ✅ Required
└── setup.js               ✅ Helper script
```

## Testing Steps

1. **Load Extension**:
   - Go to `chrome://extensions/`
   - Enable Developer mode
   - Click "Load unpacked"
   - Select GuardLY folder

2. **Verify Loading**:
   - Extension should appear in list
   - No error messages should show
   - Icon should appear in toolbar

3. **Test Functionality**:
   - Click extension icon
   - Popup should open
   - Navigate to a webpage with personal info
   - Check if data is detected

4. **Test Actions**:
   - Try highlight button
   - Try redact button
   - Try mask button
   - Try export button

## Advanced Debugging

### Enable Verbose Logging

Add this to `background.js` for more detailed logs:
```javascript
console.log('Detailed logging enabled');
```

### Check Network Requests

If using backend features:
1. Open DevTools
2. Go to Network tab
3. Check for failed API requests

### Verify Permissions

Check manifest permissions:
- `scripting` - for content script injection
- `activeTab` - for current tab access
- `storage` - for data persistence
- `notifications` - for alerts

## Still Having Issues?

1. **Run Setup Script**:
   ```bash
   node setup.js
   ```

2. **Check Chrome Version**:
   - Ensure Chrome 88+ for Manifest V3 support

3. **Try Incognito Mode**:
   - Test if other extensions interfere

4. **Reset Extension**:
   - Remove and reinstall extension
   - Clear all data

5. **Check Console Logs**:
   - Look for specific error messages
   - Check both popup and background script logs

## Support

If issues persist:
- Check the main README.md for detailed setup
- Verify all dependencies are installed
- Ensure proper file permissions
- Test on a clean Chrome profile
