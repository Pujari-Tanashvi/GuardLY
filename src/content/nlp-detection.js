// Enhanced NLP-based personal data detection
export const extractPersonalData = async (text) => {
  const patterns = {
    // Enhanced name detection with NLP context
    fullName: /\b[A-Z][a-z]+(?:\s[A-Z][a-z]+){1,2}\b/g,
    initials: /\b[A-Z]\.\s[A-Z]\.(?:\s[A-Z]\.)?\b/g,
    
    // Phone patterns (international support)
    phone: /\b(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})\b/g,
    internationalPhone: /\b\+\d{1,3}[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}\b/g,
    
    // Email patterns
    email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    
    // Location patterns
    address: /\b\d+\s+[A-Za-z0-9\s]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Circle|Cir|Court|Ct|Place|Pl)\b/g,
    city: /\b(?:[A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\s?(?:City|Town|Village|Borough|Municipality)\b/g,
    state: /\b(?:Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming)\b/g,
    country: /\b(?:United States|USA|US|Canada|Mexico|United Kingdom|UK|France|Germany|Italy|Spain|Japan|China|India|Australia|Brazil|Russia|South Korea|Netherlands|Sweden|Norway|Denmark|Finland|Switzerland|Austria|Belgium|Poland|Czech Republic|Hungary|Portugal|Greece|Turkey|Israel|Saudi Arabia|United Arab Emirates|South Africa|Egypt|Nigeria|Kenya|Morocco|Argentina|Chile|Colombia|Peru|Venezuela|Thailand|Vietnam|Philippines|Indonesia|Malaysia|Singapore|New Zealand)\b/g,
    zipCode: /\b\d{5}(?:-\d{4})?\b/g,
    
    // Additional patterns
    ssn: /\b\d{3}-?\d{2}-?\d{4}\b/g,
    creditCard: /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g,
    dateOfBirth: /\b(?:\d{1,2}[\/\-\.]){2}\d{2,4}\b/g
  };

  const found = {};
  
  for (const [key, regex] of Object.entries(patterns)) {
    const matches = text.match(regex);
    found[key] = matches ? [...new Set(matches)] : [];
  }

  // Apply NLP-based filtering to reduce false positives
  return await filterFalsePositives(found, text);
};

const filterFalsePositives = async (found, text) => {
  const filtered = { ...found };
  
  // Filter out common false positives for names
  if (filtered.fullName) {
    filtered.fullName = filtered.fullName.filter(name => {
      const lowerName = name.toLowerCase();
      // Filter out common non-person names
      const commonWords = ['new york', 'los angeles', 'san francisco', 'las vegas', 'san diego'];
      return !commonWords.some(word => lowerName.includes(word));
    });
  }
  
  // Filter out common false positives for addresses
  if (filtered.address) {
    filtered.address = filtered.address.filter(addr => {
      // Filter out addresses that are too short or contain common non-address words
      return addr.length > 10 && !addr.toLowerCase().includes('page') && !addr.toLowerCase().includes('chapter');
    });
  }
  
  return filtered;
};

export const calculatePrivacyScore = (found) => {
  let score = 100;
  
  // Name detection penalties
  if (found.fullName?.length) score -= 15;
  if (found.initials?.length) score -= 5;
  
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
  
  // Sensitive information penalties
  if (found.ssn?.length) score -= 50;
  if (found.creditCard?.length) score -= 40;
  if (found.dateOfBirth?.length) score -= 15;
  
  return Math.max(0, score);
};
