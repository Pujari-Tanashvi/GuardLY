// Enhanced content script for GuardLY extension
console.log('🛡️ GuardLY Content Script Loaded on:', window.location.href);

// Enhanced personal data detection patterns with improved accuracy
function extractPersonalData(text) {
  const patterns = {
    // More precise name detection - only detect real names in proper context
    fullName: /\b(?:Mr\.|Mrs\.|Ms\.|Dr\.|Prof\.|Rev\.|Capt\.|Lt\.|Col\.|Gen\.)\s+[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,}){1,2}(?:\s+(?:Jr\.|Sr\.|III|IV|V))?\b/g,
    initials: /\b[A-Z]\.\s[A-Z]\.(?:\s[A-Z]\.)?\b/g,
    // Additional name patterns for better coverage
    lastNameFirst: /\b[A-Z][a-z]{2,},\s*[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,})?\b/g,
    quotedName: /"[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,}){1,2}"/g,
    // Names in specific contexts
    nameInContext: /\b(?:Name|Contact|Author|Writer|Director|Manager|CEO|President|Founder|Coach|Teacher|Professor|Doctor|Nurse|Lawyer|Judge|Officer|Agent|Representative|Spokesperson):\s*([A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,}){1,2})\b/g,
    
    // Phone number patterns (enhanced) - catch more formats
    phone: /\b(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})\b/g,
    internationalPhone: /\b\+\d{1,3}[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}\b/g,
    
    // Email patterns (enhanced) - more flexible
    email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    
    // More precise location detection - only detect real locations in proper context
    address: /\b\d{1,5}\s+[A-Za-z0-9\s]{3,50}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Circle|Cir|Court|Ct|Place|Pl|Highway|Hwy|Parkway|Pkwy|Crescent|Cres|Terrace|Terr|Square|Sq|Commons|Common)\b/g,
    city: /\b(?:[A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})*)\s+(?:City|Town|Village|Borough|Municipality|Metro|Metropolitan)\b/g,
    // Additional location patterns
    neighborhood: /\b(?:[A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})*)\s+(?:Neighborhood|District|Area|Region|Zone)\b/g,
    landmark: /\b(?:[A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})*)\s+(?:Airport|Station|Hospital|University|College|School|Mall|Center|Centre|Park|Garden|Museum|Library|Theater|Theatre)\b/g,
    // Locations in specific contexts
    locationInContext: /\b(?:Address|Location|Based|Located|Headquartered|Situated|Found|Present|Available|Operating|Serving|Covering|Including|Spanning|Across|Throughout|Within|Near|Around|Close|Adjacent|Bordering|Surrounding|Encompassing):\s*([A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})*)\b/g,
    state: /\b(?:Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming)\b/g,
    country: /\b(?:United States|USA|US|Canada|Mexico|United Kingdom|UK|France|Germany|Italy|Spain|Japan|China|India|Australia|Brazil|Russia|South Korea|Netherlands|Sweden|Norway|Denmark|Finland|Switzerland|Austria|Belgium|Poland|Czech Republic|Hungary|Portugal|Greece|Turkey|Israel|Saudi Arabia|United Arab Emirates|South Africa|Egypt|Nigeria|Kenya|Morocco|Argentina|Chile|Colombia|Peru|Venezuela|Thailand|Vietnam|Philippines|Indonesia|Malaysia|Singapore|New Zealand)\b/g,
    zipCode: /\b\d{5}(?:-\d{4})?\b/g,
    
    // Additional sensitive patterns - improved
    ssn: /\b\d{3}-?\d{2}-?\d{4}\b/g,
    ssnPartial: /\b\d{3}-?\d{2}-?XXXX\b/g, // For partial SSNs like "128-09-XXXX"
    creditCard: /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g,
    dateOfBirth: /\b(?:\d{1,2}[\/\-\.]){2}\d{2,4}\b/g,
    
    // Geo coordinates
    coordinates: /\b-?\d+\.\d+,\s*-?\d+\.\d+\b/g,
    
    // Mother's maiden name
    maidenName: /\b(?:Mother'?s?\s+maiden\s+name|Maiden\s+name):\s*([A-Z][a-z]+)\b/gi
  };

  const found = {};
  for (const [key, regex] of Object.entries(patterns)) {
    const matches = text.match(regex);
    found[key] = matches ? [...new Set(matches)] : []; // Remove duplicates
    console.log(`🔍 Raw ${key} matches:`, found[key]);
  }
  
  // Apply context-aware filtering to reduce false positives
  found.fullName = filterNameFalsePositives(found.fullName || [], text);
  found.lastNameFirst = filterNameFalsePositives(found.lastNameFirst || [], text);
  found.quotedName = filterNameFalsePositives(found.quotedName || [], text);
  found.nameInContext = filterNameFalsePositives(found.nameInContext || [], text);
  found.city = filterLocationFalsePositives(found.city || [], text);
  found.neighborhood = filterLocationFalsePositives(found.neighborhood || [], text);
  found.landmark = filterLocationFalsePositives(found.landmark || [], text);
  found.locationInContext = filterLocationFalsePositives(found.locationInContext || [], text);
  found.address = filterAddressFalsePositives(found.address || [], text);
  
  // Filter email and phone false positives (but be less aggressive)
  found.email = filterEmailFalsePositives(found.email || [], text);
  found.phone = filterPhoneFalsePositives(found.phone || [], text);
  
  console.log('🔍 Filtered results:', found);
  
  // Special handling for maiden name extraction
  if (found.maidenName && found.maidenName.length > 0) {
    found.maidenName = found.maidenName.map(match => {
      const parts = match.split(':');
      return parts.length > 1 ? parts[1].trim() : match;
    });
  }
  
  return found;
}

// Enhanced name filtering with better context awareness
function filterNameFalsePositives(names, text) {
  const commonFalsePositives = [
    // Geographic locations that match name pattern
    'New York', 'Los Angeles', 'San Francisco', 'New Jersey', 'New Mexico', 'New Hampshire',
    'North Carolina', 'North Dakota', 'South Carolina', 'South Dakota', 'West Virginia',
    'United States', 'United Kingdom', 'United Arab', 'South Korea', 'New Zealand',
    'San Diego', 'San Antonio', 'San Jose', 'Las Vegas', 'New Orleans', 'San Bernardino',
    'Fort Worth', 'Columbus', 'Charlotte', 'Seattle', 'Denver', 'Washington', 'Boston',
    'El Paso', 'Nashville', 'Detroit', 'Oklahoma City', 'Portland', 'Memphis', 'Louisville',
    'Baltimore', 'Milwaukee', 'Albuquerque', 'Tucson', 'Fresno', 'Sacramento', 'Mesa',
    'Kansas City', 'Atlanta', 'Long Beach', 'Colorado Springs', 'Raleigh', 'Miami',
    'Virginia Beach', 'Omaha', 'Oakland', 'Minneapolis', 'Tulsa', 'Arlington', 'Tampa',
    // Common phrases
    'Thank You', 'Best Regards', 'Kind Regards', 'Best Wishes', 'Happy Birthday',
    'Merry Christmas', 'Happy New', 'Good Morning', 'Good Afternoon', 'Good Evening',
    'Good Night', 'See You', 'Take Care', 'Have Fun', 'Good Luck', 'Well Done',
    // Technical terms
    'User Name', 'File Name', 'Domain Name', 'Server Name', 'Database Name',
    'Table Name', 'Column Name', 'Field Name', 'Variable Name', 'Function Name',
    'Class Name', 'Method Name', 'Property Name', 'Attribute Name', 'Tag Name',
    // Common UI elements
    'Button Name', 'Label Name', 'Menu Name', 'Tab Name', 'Window Name',
    'Dialog Name', 'Form Name', 'Input Name', 'Select Name', 'Checkbox Name',
    // Common business terms
    'Company Name', 'Business Name', 'Product Name', 'Brand Name', 'Service Name',
    'Account Name', 'Profile Name', 'Display Name', 'Screen Name', 'Nick Name',
    // Music/Media related false positives
    'Install App', 'Your Library', 'Playlists', 'Artists', 'Recents', 'Liked',
    'Songs', 'Playlist', 'Albums', 'Podcasts', 'All Songs', 'All Albums',
    'Batana Playlist', 'Hichkiyaa Playlist', 'Aditya Kumar', 'Tanzeel Khan',
    'Zaeden Artist', 'Wrote Lithe', 'Playlists Artists', 'Podcasts Artists',
    // Website/UI navigation false positives
    'Name Generator', 'Free Tools', 'Bulk Smiley', 'Your Randomly', 'Generated Identity',
    'Gender Random', 'Male Female', 'Name Set', 'Country United', 'States Generate',
    'Advanced Options', 'Login Sign', 'Google Plus', 'Curious What', 'Alan Means',
    'Click Here', 'Find Out', 'Logged Users', 'View Full', 'Social Security',
    'Numbers Save', 'Fake Names', 'Use Later', 'Klingon Ninja', 'Norwegian Persian',
    'Polish Russian', 'Thai Vietnamese', 'Czech Republic', 'Denmark Estonia',
    'Finland France', 'Germany Hungary', 'Italy Netherlands', 'New Zealand Norway',
    'Poland Portugal', 'Byers Lane', 'Chico Code', 'Click Shortcuts', 'Name Generator',
    'Blog Contact', 'Statistics Free', 'Tools Sims', 'Image Numbers', 'Media References',
    'Generator Premium', 'Feb Fake', 'Name Generator', 'Deutsch English', 'Espa Corban',
    'Works Fake', 'Name Generator'
  ];
  
  return names.filter(name => {
    const lowerName = name.toLowerCase();
    const lowerText = text.toLowerCase();
    
    // Check against common false positives
    if (commonFalsePositives.some(fp => fp.toLowerCase() === lowerName)) {
      return false;
    }
    
    // Check for common UI/music patterns
    const uiPatterns = [
      'install', 'library', 'playlist', 'artist', 'album', 'song', 'podcast',
      'recent', 'liked', 'favorite', 'download', 'upload', 'share', 'follow',
      'subscribe', 'unsubscribe', 'settings', 'preferences', 'account', 'profile',
      'dashboard', 'home', 'search', 'browse', 'filter', 'sort', 'view', 'edit',
      'delete', 'add', 'remove', 'create', 'new', 'save', 'cancel', 'submit',
      'login', 'logout', 'register', 'signup', 'signin', 'password', 'username',
      'generator', 'tools', 'bulk', 'smiley', 'randomly', 'generated', 'identity',
      'gender', 'random', 'male', 'female', 'name', 'set', 'country', 'united',
      'states', 'generate', 'advanced', 'options', 'google', 'plus', 'curious',
      'means', 'click', 'here', 'find', 'out', 'logged', 'users', 'view', 'full',
      'social', 'security', 'numbers', 'save', 'fake', 'names', 'use', 'later',
      'klingon', 'ninja', 'norwegian', 'persian', 'polish', 'russian', 'thai',
      'vietnamese', 'czech', 'republic', 'denmark', 'estonia', 'finland', 'france',
      'germany', 'hungary', 'italy', 'netherlands', 'zealand', 'norway', 'poland',
      'portugal', 'byers', 'lane', 'chico', 'code', 'shortcuts', 'blog', 'contact',
      'statistics', 'free', 'sims', 'image', 'media', 'references', 'premium',
      'feb', 'deutsch', 'english', 'espa', 'corban', 'works'
    ];
    
    if (uiPatterns.some(pattern => lowerName.includes(pattern))) {
      return false;
    }
    
    // Enhanced context analysis for better name detection
    const nameIndex = lowerText.indexOf(lowerName);
    if (nameIndex !== -1) {
      const before = lowerText.substring(Math.max(0, nameIndex - 50), nameIndex);
      const after = lowerText.substring(nameIndex + name.length, nameIndex + name.length + 50);
      
      // Skip if it appears in contexts that suggest it's not a person's name
      const nonNameContexts = [
        'name:', 'name is', 'name of', 'name for', 'name with', 'name at',
        'called', 'titled', 'labeled', 'named', 'entitled', 'designated',
        'username', 'filename', 'domain', 'server', 'database', 'table',
        'column', 'field', 'variable', 'function', 'class', 'method',
        'property', 'attribute', 'tag', 'button', 'label', 'menu',
        'tab', 'window', 'dialog', 'form', 'input', 'select', 'checkbox',
        'company', 'business', 'product', 'brand', 'service', 'account',
        'profile', 'display', 'screen', 'nick', 'playlist', 'album',
        'artist', 'song', 'track', 'music', 'audio', 'video', 'media',
        'library', 'collection', 'favorite', 'recent', 'liked', 'followed',
        'subscribed', 'download', 'upload', 'share', 'install', 'app',
        'city', 'town', 'village', 'borough', 'municipality', 'state',
        'country', 'region', 'area', 'district', 'neighborhood', 'zone',
        'street', 'avenue', 'road', 'boulevard', 'drive', 'lane', 'way',
        'circle', 'court', 'place', 'highway', 'parkway', 'crescent',
        'terrace', 'square', 'commons', 'airport', 'station', 'hospital',
        'university', 'college', 'school', 'mall', 'center', 'centre',
        'park', 'garden', 'museum', 'library', 'theater', 'theatre'
      ];
      
      const context = (before + ' ' + after).toLowerCase();
      if (nonNameContexts.some(ctx => context.includes(ctx))) {
        return false;
      }
      
      // Check for positive name indicators
      const nameIndicators = [
        'mr.', 'mrs.', 'ms.', 'dr.', 'prof.', 'rev.', 'capt.', 'lt.', 'col.', 'gen.',
        'jr.', 'sr.', 'iii', 'iv', 'v', 'esq.', 'phd', 'md', 'dds', 'dvm',
        'author', 'writer', 'director', 'manager', 'ceo', 'president', 'founder',
        'coach', 'teacher', 'professor', 'doctor', 'nurse', 'lawyer', 'judge',
        'officer', 'agent', 'representative', 'spokesperson', 'spokesman', 'spokeswoman',
        'contact', 'reach', 'call', 'email', 'phone', 'address', 'location',
        'born', 'died', 'age', 'years old', 'birthday', 'anniversary'
      ];
      
      // If we find positive indicators, it's more likely to be a real name
      if (nameIndicators.some(indicator => context.includes(indicator))) {
        return true;
      }
    }
    
    // More strict length requirement for names
    if (name.length < 8) {
      return false;
    }
    
    // Skip if it contains numbers or special characters (except spaces, hyphens, and periods)
    if (/[0-9@#$%^&*()_+=\[\]{}|\\:";'<>?,/]/.test(name)) {
      return false;
    }
    
    // Skip if it's all uppercase (likely not a person's name)
    if (name === name.toUpperCase() && name.length > 3) {
      return false;
    }
    
    // Check for common name patterns
    const nameParts = name.split(/\s+/);
    if (nameParts.length < 2) {
      return false; // Must have at least first and last name
    }
    
    // Check if each part looks like a name (starts with capital, rest lowercase)
    const validNameParts = nameParts.filter(part => 
      part.length >= 2 && 
      /^[A-Z][a-z]+$/.test(part) && 
      !['The', 'And', 'Or', 'But', 'For', 'Nor', 'Yet', 'So', 'Of', 'In', 'On', 'At', 'To', 'From', 'With', 'By'].includes(part)
    );
    
    if (validNameParts.length < 2) {
      return false;
    }
    
    // Additional check: skip if it looks like a website/UI element
    if (name.includes('Generator') || name.includes('Tools') || name.includes('Free') || 
        name.includes('Bulk') || name.includes('Smiley') || name.includes('Randomly') ||
        name.includes('Generated') || name.includes('Identity') || name.includes('Gender') ||
        name.includes('Random') || name.includes('Male') || name.includes('Female') ||
        name.includes('Name') || name.includes('Set') || name.includes('Country') ||
        name.includes('United') || name.includes('States') || name.includes('Generate') ||
        name.includes('Advanced') || name.includes('Options') || name.includes('Google') ||
        name.includes('Plus') || name.includes('Curious') || name.includes('Means') ||
        name.includes('Click') || name.includes('Here') || name.includes('Find') ||
        name.includes('Out') || name.includes('Logged') || name.includes('Users') ||
        name.includes('View') || name.includes('Full') || name.includes('Social') ||
        name.includes('Security') || name.includes('Numbers') || name.includes('Save') ||
        name.includes('Fake') || name.includes('Names') || name.includes('Use') ||
        name.includes('Later') || name.includes('Klingon') || name.includes('Ninja') ||
        name.includes('Norwegian') || name.includes('Persian') || name.includes('Polish') ||
        name.includes('Russian') || name.includes('Thai') || name.includes('Vietnamese') ||
        name.includes('Czech') || name.includes('Republic') || name.includes('Denmark') ||
        name.includes('Estonia') || name.includes('Finland') || name.includes('France') ||
        name.includes('Germany') || name.includes('Hungary') || name.includes('Italy') ||
        name.includes('Netherlands') || name.includes('Zealand') || name.includes('Norway') ||
        name.includes('Poland') || name.includes('Portugal') || name.includes('Byers') ||
        name.includes('Lane') || name.includes('Chico') || name.includes('Code') ||
        name.includes('Shortcuts') || name.includes('Blog') || name.includes('Contact') ||
        name.includes('Statistics') || name.includes('Free') || name.includes('Sims') ||
        name.includes('Image') || name.includes('Media') || name.includes('References') ||
        name.includes('Premium') || name.includes('Feb') || name.includes('Deutsch') ||
        name.includes('English') || name.includes('Espa') || name.includes('Corban') ||
        name.includes('Works')) {
      return false;
    }
    
    return true;
  });
}

// Enhanced location filtering with better geographic context
function filterLocationFalsePositives(locations, text) {
  const commonFalsePositives = [
    'New York City', 'Los Angeles City', 'San Francisco City', 'Chicago City',
    'Houston City', 'Phoenix City', 'Philadelphia City', 'San Antonio City',
    'San Diego City', 'Dallas City', 'San Jose City', 'Austin City',
    'Jacksonville City', 'Fort Worth City', 'Columbus City', 'Charlotte City',
    'Seattle City', 'Denver City', 'Washington City', 'Boston City',
    'El Paso City', 'Nashville City', 'Detroit City', 'Oklahoma City',
    'Portland City', 'Las Vegas City', 'Memphis City', 'Louisville City',
    'Baltimore City', 'Milwaukee City', 'Albuquerque City', 'Tucson City',
    'Fresno City', 'Sacramento City', 'Mesa City', 'Kansas City',
    'Atlanta City', 'Long Beach City', 'Colorado Springs City', 'Raleigh City',
    'Miami City', 'Virginia Beach City', 'Omaha City', 'Oakland City',
    'Minneapolis City', 'Tulsa City', 'Arlington City', 'Tampa City',
    // Common non-geographic false positives
    'Page City', 'Chapter City', 'Section City', 'Part City', 'Book City',
    'Document City', 'File City', 'Folder City', 'Directory City', 'Path City',
    'Link City', 'URL City', 'Website City', 'Domain City', 'Server City',
    'Database City', 'Table City', 'Column City', 'Field City', 'Record City',
    'Entry City', 'Item City', 'Object City', 'Element City', 'Component City',
    'Module City', 'Package City', 'Library City', 'Framework City', 'Tool City',
    'Application City', 'Software City', 'Program City', 'System City', 'Platform City',
    // Website/UI navigation false positives
    'Name Generator', 'Free Tools', 'Bulk Smiley', 'Your Randomly', 'Generated Identity',
    'Gender Random', 'Male Female', 'Name Set', 'Country United', 'States Generate',
    'Advanced Options', 'Login Sign', 'Google Plus', 'Curious What', 'Alan Means',
    'Click Here', 'Find Out', 'Logged Users', 'View Full', 'Social Security',
    'Numbers Save', 'Fake Names', 'Use Later', 'Klingon Ninja', 'Norwegian Persian',
    'Polish Russian', 'Thai Vietnamese', 'Czech Republic', 'Denmark Estonia',
    'Finland France', 'Germany Hungary', 'Italy Netherlands', 'New Zealand Norway',
    'Poland Portugal', 'Byers Lane', 'Chico Code', 'Click Shortcuts', 'Name Generator',
    'Blog Contact', 'Statistics Free', 'Tools Sims', 'Image Numbers', 'Media References',
    'Generator Premium', 'Feb Fake', 'Name Generator', 'Deutsch English', 'Espa Corban',
    'Works Fake', 'Name Generator', 'Company Lionel', 'Kiddie City'
  ];
  
  return locations.filter(location => {
    const lowerLocation = location.toLowerCase();
    
    // Check against common false positives
    if (commonFalsePositives.some(fp => fp.toLowerCase() === lowerLocation)) {
      return false;
    }
    
    // Skip if it's clearly part of a larger address or location context
    const lowerText = text.toLowerCase();
    const locationIndex = lowerText.indexOf(lowerLocation);
    if (locationIndex !== -1) {
      const before = lowerText.substring(Math.max(0, locationIndex - 50), locationIndex);
      const after = lowerText.substring(locationIndex + location.length, locationIndex + location.length + 50);
      
      // Skip if it appears in contexts that suggest it's not a standalone location
      const nonLocationContexts = [
        'city of', 'city in', 'city at', 'city near', 'city around',
        'downtown', 'uptown', 'midtown', 'suburb', 'neighborhood',
        'district', 'area', 'region', 'county', 'state', 'country',
        'address', 'location', 'place', 'venue', 'site', 'spot',
        'page', 'chapter', 'section', 'part', 'book', 'document',
        'file', 'folder', 'directory', 'path', 'link', 'url',
        'website', 'domain', 'server', 'database', 'table', 'column',
        'field', 'record', 'entry', 'item', 'object', 'element',
        'component', 'module', 'package', 'library', 'framework',
        'tool', 'application', 'software', 'program', 'system', 'platform'
      ];
      
      const context = (before + ' ' + after).toLowerCase();
      if (nonLocationContexts.some(ctx => context.includes(ctx))) {
        return false;
      }
      
      // Check for positive location indicators
      const locationIndicators = [
        'located in', 'based in', 'headquartered in', 'situated in',
        'found in', 'present in', 'available in', 'operating in',
        'serving', 'covering', 'including', 'spanning', 'across',
        'throughout', 'within', 'near', 'around', 'close to',
        'adjacent to', 'bordering', 'surrounding', 'encompassing'
      ];
      
      // If we find positive indicators, it's more likely to be a real location
      if (locationIndicators.some(indicator => context.includes(indicator))) {
        return true;
      }
    }
    
    // Require minimum length for locations
    if (location.length < 4) {
      return false;
    }
    
    // Additional check: skip if it looks like a website/UI element
    if (location.includes('Generator') || location.includes('Tools') || location.includes('Free') || 
        location.includes('Bulk') || location.includes('Smiley') || location.includes('Randomly') ||
        location.includes('Generated') || location.includes('Identity') || location.includes('Gender') ||
        location.includes('Random') || location.includes('Male') || location.includes('Female') ||
        location.includes('Name') || location.includes('Set') || location.includes('Country') ||
        location.includes('United') || location.includes('States') || location.includes('Generate') ||
        location.includes('Advanced') || location.includes('Options') || location.includes('Google') ||
        location.includes('Plus') || location.includes('Curious') || location.includes('Means') ||
        location.includes('Click') || location.includes('Here') || location.includes('Find') ||
        location.includes('Out') || location.includes('Logged') || location.includes('Users') ||
        location.includes('View') || location.includes('Full') || location.includes('Social') ||
        location.includes('Security') || location.includes('Numbers') || location.includes('Save') ||
        location.includes('Fake') || location.includes('Names') || location.includes('Use') ||
        location.includes('Later') || location.includes('Klingon') || location.includes('Ninja') ||
        location.includes('Norwegian') || location.includes('Persian') || location.includes('Polish') ||
        location.includes('Russian') || location.includes('Thai') || location.includes('Vietnamese') ||
        location.includes('Czech') || location.includes('Republic') || location.includes('Denmark') ||
        location.includes('Estonia') || location.includes('Finland') || location.includes('France') ||
        location.includes('Germany') || location.includes('Hungary') || location.includes('Italy') ||
        location.includes('Netherlands') || location.includes('Zealand') || location.includes('Norway') ||
        location.includes('Poland') || location.includes('Portugal') || location.includes('Byers') ||
        location.includes('Lane') || location.includes('Chico') || location.includes('Code') ||
        location.includes('Shortcuts') || location.includes('Blog') || location.includes('Contact') ||
        location.includes('Statistics') || location.includes('Free') || location.includes('Sims') ||
        location.includes('Image') || location.includes('Media') || location.includes('References') ||
        location.includes('Premium') || location.includes('Feb') || location.includes('Deutsch') ||
        location.includes('English') || location.includes('Espa') || location.includes('Corban') ||
        location.includes('Works') || location.includes('Company') || location.includes('Lionel') ||
        location.includes('Kiddie')) {
      return false;
    }
    
    return true;
  });
}

// Filter out common false positives for addresses
function filterAddressFalsePositives(addresses, text) {
  return addresses.filter(address => {
    const lowerAddress = address.toLowerCase();
    const lowerText = text.toLowerCase();
    
    // Skip if it's clearly part of a larger context that suggests it's not a real address
    const addressIndex = lowerText.indexOf(lowerAddress);
    if (addressIndex !== -1) {
      const before = lowerText.substring(Math.max(0, addressIndex - 50), addressIndex);
      const after = lowerText.substring(addressIndex + address.length, addressIndex + address.length + 50);
      
      // Skip if it appears in contexts that suggest it's not a real address
      const nonAddressContexts = [
        'example', 'sample', 'template', 'placeholder', 'dummy', 'test',
        'fictional', 'fake', 'mock', 'demo', 'tutorial', 'guide',
        'pattern', 'format', 'structure', 'layout', 'design',
        'address:', 'address is', 'address of', 'address for',
        'mailing address', 'billing address', 'shipping address',
        'contact address', 'business address', 'office address'
      ];
      
      const context = (before + ' ' + after).toLowerCase();
      if (nonAddressContexts.some(ctx => context.includes(ctx))) {
        return false;
      }
    }
    
    // Require minimum length for addresses (at least 10 characters)
    if (address.length < 10) {
      return false;
    }
    
    return true;
  });
}

// Filter out common false positives for emails
function filterEmailFalsePositives(emails, text) {
  return emails.filter(email => {
    const lowerEmail = email.toLowerCase();
    const lowerText = text.toLowerCase();
    
    // Skip common example/test emails
    const exampleEmails = [
      'example@example.com', 'test@test.com', 'sample@sample.com',
      'demo@demo.com', 'placeholder@placeholder.com', 'dummy@dummy.com',
      'user@example.com', 'admin@example.com', 'info@example.com',
      'contact@example.com', 'support@example.com', 'help@example.com'
    ];
    
    if (exampleEmails.some(ex => ex === lowerEmail)) {
      console.log('🚫 Filtered example email:', email);
      return false;
    }
    
    // Skip if it appears in contexts that suggest it's not a real email
    const emailIndex = lowerText.indexOf(lowerEmail);
    if (emailIndex !== -1) {
      const before = lowerText.substring(Math.max(0, emailIndex - 30), emailIndex);
      const after = lowerText.substring(emailIndex + email.length, emailIndex + email.length + 30);
      
      const nonEmailContexts = [
        'example', 'sample', 'template', 'placeholder', 'dummy', 'test',
        'fictional', 'fake', 'mock', 'demo', 'tutorial', 'guide',
        'pattern', 'format', 'structure', 'layout', 'design'
      ];
      
      const context = (before + ' ' + after).toLowerCase();
      if (nonEmailContexts.some(ctx => context.includes(ctx))) {
        console.log('🚫 Filtered email by context:', email, 'Context:', context);
        return false;
      }
    }
    
    console.log('✅ Keeping email:', email);
    return true;
  });
}

// Filter out common false positives for phone numbers
function filterPhoneFalsePositives(phones, text) {
  return phones.filter(phone => {
    const lowerText = text.toLowerCase();
    
    // Skip common example/test phone numbers
    const examplePhones = [
      '123-456-7890', '555-123-4567', '000-000-0000', '111-111-1111',
      '999-999-9999', '1234567890', '5551234567', '0000000000'
    ];
    
    if (examplePhones.some(ex => ex === phone)) {
      return false;
    }
    
    // Skip if it appears in contexts that suggest it's not a real phone number
    const phoneIndex = lowerText.indexOf(phone);
    if (phoneIndex !== -1) {
      const before = lowerText.substring(Math.max(0, phoneIndex - 30), phoneIndex);
      const after = lowerText.substring(phoneIndex + phone.length, phoneIndex + phone.length + 30);
      
      const nonPhoneContexts = [
        'example', 'sample', 'template', 'placeholder', 'dummy', 'test',
        'fictional', 'fake', 'mock', 'demo', 'tutorial', 'guide',
        'pattern', 'format', 'structure', 'layout', 'design',
        'phone:', 'phone is', 'phone of', 'phone for', 'phone number',
        'contact phone', 'support phone', 'help phone', 'info phone'
      ];
      
      const context = (before + ' ' + after).toLowerCase();
      if (nonPhoneContexts.some(ctx => context.includes(ctx))) {
        return false;
      }
    }
    
    return true;
  });
}

function calculatePrivacyScore(found) {
  let score = 100;
  
  // Name detection penalties
  if (found.fullName?.length) score -= 15;
  if (found.initials?.length) score -= 5;
  if (found.maidenName?.length) score -= 10;
  
  // Contact information penalties
  if (found.phone?.length) score -= 20;
  if (found.internationalPhone?.length) score -= 25;
  if (found.email?.length) score -= 25;
  
  // Location information penalties
  if (found.address?.length) score -= 20;
  if (found.city?.length) score -= 10;
  if (found.state?.length) score -= 8;
  if (found.country?.length) score -= 5;
  if (found.zipCode?.length) score -= 12;
  if (found.coordinates?.length) score -= 15;
  
  // Sensitive information penalties
  if (found.ssn?.length) score -= 50;
  if (found.ssnPartial?.length) score -= 30; // Partial SSN is still sensitive
  if (found.creditCard?.length) score -= 40;
  if (found.dateOfBirth?.length) score -= 15;
  
  return Math.max(0, score);
}

function scanPage() {
  try {
    const bodyText = document.body.innerText;
    console.log('🔍 Scanning page text length:', bodyText.length);
    
    const found = extractPersonalData(bodyText);
    console.log('📊 Detected data:', found);
    
    const score = calculatePrivacyScore(found);
    console.log('🎯 Privacy score:', score);
    
    // Store the data with timestamp and page URL
    const auditData = {
      found,
      score,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      title: document.title,
      domain: window.location.hostname
    };
    
    console.log('💾 Storing audit data:', auditData);
    
    // Store in Chrome storage with error handling
    try {
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({ 
          privacy_audit_data: auditData,
          last_scan_timestamp: Date.now()
        });
        
        // Send message to popup if it's open
        chrome.runtime.sendMessage({
          type: 'SCAN_COMPLETE',
          data: auditData
        });
      }
    } catch (storageError) {
      console.warn('⚠️ Could not store data in Chrome storage:', storageError);
    }
    
    return auditData;
  } catch (error) {
    console.error('❌ Error in scanPage function:', error);
    throw error;
  }
}

// Privacy Scanner Class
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

  scanPage() {
    if (this.isScanning) return this.lastScanData;
    
    this.isScanning = true;
    
    try {
      // Check if Chrome runtime is still available
      if (!chrome.runtime || !chrome.runtime.id) {
        throw new Error('Extension context invalidated');
      }
      
      const data = scanPage();
      this.lastScanData = data;
      
      // Store scan data globally for highlighting
      window.privacyScanner = this;
      
      return data;
    } catch (error) {
      console.error('Error during privacy scan:', error);
      
      // Return a fallback response if extension context is invalid
      if (error.message === 'Extension context invalidated') {
        return {
          found: {},
          score: 0,
          timestamp: new Date().toISOString(),
          url: window.location.href,
          title: document.title,
          domain: window.location.hostname,
          error: 'Extension context invalidated - please reload the page'
        };
      }
      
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

// Make scanner globally accessible for debugging
window.privacyScanner = privacyScanner;

// Listen for messages from popup with error handling
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('📨 Content script received message:', message.type);
  
  try {
    if (message.type === 'REQUEST_SCAN') {
      const data = privacyScanner.scanPage();
      console.log('📊 Sending scan data to popup:', data);
      sendResponse(data);
    }
  } catch (error) {
    console.error('❌ Error handling message:', error);
    // Send error response
    sendResponse({
      error: true,
      message: error.message,
      type: 'SCAN_ERROR'
    });
  }
  
  return true; // Keep message channel open
});

// Clean up when page unloads
window.addEventListener('beforeunload', () => {
  privacyScanner.destroy();
});