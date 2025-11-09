// Setup script for GuardLY extension
const fs = require('fs');
const path = require('path');

console.log('🛡️ GuardLY Extension Setup');
console.log('========================');

// Check if required files exist
const requiredFiles = [
  'manifest.json',
  'background.js',
  'content.js',
  'popup/popup.html',
  'popup/popup.js',
  'popup/popup.css',
  'assets/icon/icon.png'
];

console.log('\n📋 Checking required files...');
let allFilesExist = true;

requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

if (allFilesExist) {
  console.log('\n🎉 All required files are present!');
  console.log('\n📦 Installation Instructions:');
  console.log('1. Open Chrome and go to chrome://extensions/');
  console.log('2. Enable "Developer mode" (toggle in top right)');
  console.log('3. Click "Load unpacked"');
  console.log('4. Select this GuardLY folder');
  console.log('5. The extension should now be loaded and ready to use!');
  
  console.log('\n🚀 Features:');
  console.log('- Automatic privacy scanning');
  console.log('- Real-time detection of personal information');
  console.log('- Privacy score calculation');
  console.log('- Highlight, redact, and mask tools');
  console.log('- Export privacy reports');
  
  console.log('\n💡 Usage:');
  console.log('- Click the GuardLY icon in your browser toolbar');
  console.log('- View your privacy score and detected information');
  console.log('- Use action buttons to protect your data');
  console.log('- Export reports for detailed analysis');
  
} else {
  console.log('\n❌ Some required files are missing. Please ensure all files are present before loading the extension.');
}

console.log('\n🔧 For advanced setup with React/Node.js backend:');
console.log('1. Run: npm install');
console.log('2. Run: npm run build');
console.log('3. Load the dist folder as an extension');
console.log('\n📚 See README.md for detailed setup instructions.');
