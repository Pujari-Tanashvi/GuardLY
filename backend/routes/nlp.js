const express = require('express');
const natural = require('natural');
const compromise = require('compromise');
const { body, validationResult } = require('express-validator');
const router = express.Router();

// Initialize NLP tools
const tokenizer = new natural.WordTokenizer();
const stemmer = natural.PorterStemmer;

// Enhanced NLP-based personal data detection
router.post('/analyze', [
  body('text').isString().isLength({ min: 1, max: 100000 }),
  body('url').optional().isURL()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { text, url } = req.body;
    const analysis = await performNLPAnalysis(text, url);
    
    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    console.error('NLP analysis error:', error);
    res.status(500).json({ 
      error: 'Analysis failed',
      message: error.message 
    });
  }
});

async function performNLPAnalysis(text, url) {
  const startTime = Date.now();
  
  // Tokenize and process text
  const tokens = tokenizer.tokenize(text);
  const doc = compromise(text);
  
  // Extract entities using NLP
  const entities = {
    people: extractPeople(doc, tokens),
    emails: extractEmails(text),
    phones: extractPhones(text),
    addresses: extractAddresses(doc, tokens),
    locations: extractLocations(doc, tokens),
    dates: extractDates(doc),
    sensitive: extractSensitiveData(text)
  };
  
  // Calculate confidence scores
  const confidence = calculateConfidence(entities, text);
  
  // Generate privacy score
  const privacyScore = calculatePrivacyScore(entities);
  
  // Generate insights
  const insights = generateInsights(entities, privacyScore);
  
  const processingTime = Date.now() - startTime;
  
  return {
    entities,
    privacyScore,
    confidence,
    insights,
    metadata: {
      textLength: text.length,
      tokenCount: tokens.length,
      processingTime,
      url: url || null
    }
  };
}

function extractPeople(doc, tokens) {
  const people = [];
  
  // Extract named entities (people)
  const namedEntities = doc.people();
  namedEntities.forEach(person => {
    const name = person.text().trim();
    if (name.length > 2 && name.length < 50) {
      people.push({
        name,
        confidence: 0.8,
        type: 'full_name'
      });
    }
  });
  
  // Extract potential names using patterns
  const namePattern = /\b[A-Z][a-z]+(?:\s[A-Z][a-z]+){1,2}\b/g;
  const matches = doc.text().match(namePattern) || [];
  
  matches.forEach(match => {
    if (!people.some(p => p.name === match)) {
      people.push({
        name: match,
        confidence: 0.6,
        type: 'potential_name'
      });
    }
  });
  
  return people;
}

function extractEmails(text) {
  const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
  const matches = text.match(emailPattern) || [];
  
  return matches.map(email => ({
    email,
    confidence: 0.95,
    type: 'email_address'
  }));
}

function extractPhones(text) {
  const phonePatterns = [
    /\b(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})\b/g,
    /\b\+\d{1,3}[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}\b/g
  ];
  
  const phones = [];
  phonePatterns.forEach(pattern => {
    const matches = text.match(pattern) || [];
    matches.forEach(phone => {
      phones.push({
        phone,
        confidence: 0.9,
        type: 'phone_number'
      });
    });
  });
  
  return phones;
}

function extractAddresses(doc, tokens) {
  const addresses = [];
  
  // Look for address patterns
  const addressPattern = /\b\d+\s+[A-Za-z0-9\s]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Circle|Cir|Court|Ct|Place|Pl)\b/g;
  const matches = doc.text().match(addressPattern) || [];
  
  matches.forEach(address => {
    addresses.push({
      address,
      confidence: 0.8,
      type: 'street_address'
    });
  });
  
  return addresses;
}

function extractLocations(doc, tokens) {
  const locations = [];
  
  // Extract places
  const places = doc.places();
  places.forEach(place => {
    const location = place.text().trim();
    if (location.length > 2) {
      locations.push({
        location,
        confidence: 0.7,
        type: 'geographic_location'
      });
    }
  });
  
  // Extract cities, states, countries
  const locationPatterns = [
    /\b(?:[A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\s?(?:City|Town|Village|Borough|Municipality)\b/g,
    /\b(?:Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming)\b/g,
    /\b(?:United States|USA|US|Canada|Mexico|United Kingdom|UK|France|Germany|Italy|Spain|Japan|China|India|Australia|Brazil|Russia|South Korea|Netherlands|Sweden|Norway|Denmark|Finland|Switzerland|Austria|Belgium|Poland|Czech Republic|Hungary|Portugal|Greece|Turkey|Israel|Saudi Arabia|United Arab Emirates|South Africa|Egypt|Nigeria|Kenya|Morocco|Argentina|Chile|Colombia|Peru|Venezuela|Thailand|Vietnam|Philippines|Indonesia|Malaysia|Singapore|New Zealand)\b/g
  ];
  
  locationPatterns.forEach(pattern => {
    const matches = doc.text().match(pattern) || [];
    matches.forEach(location => {
      if (!locations.some(l => l.location === location)) {
        locations.push({
          location,
          confidence: 0.8,
          type: 'administrative_location'
        });
      }
    });
  });
  
  return locations;
}

function extractDates(doc) {
  const dates = [];
  
  // Extract dates using compromise
  const dateEntities = doc.dates();
  dateEntities.forEach(date => {
    dates.push({
      date: date.text(),
      confidence: 0.9,
      type: 'date'
    });
  });
  
  return dates;
}

function extractSensitiveData(text) {
  const sensitive = [];
  
  // SSN pattern
  const ssnPattern = /\b\d{3}-?\d{2}-?\d{4}\b/g;
  const ssnMatches = text.match(ssnPattern) || [];
  ssnMatches.forEach(ssn => {
    sensitive.push({
      data: ssn,
      confidence: 0.95,
      type: 'social_security_number'
    });
  });
  
  // Credit card pattern
  const ccPattern = /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g;
  const ccMatches = text.match(ccPattern) || [];
  ccMatches.forEach(cc => {
    sensitive.push({
      data: cc,
      confidence: 0.9,
      type: 'credit_card_number'
    });
  });
  
  return sensitive;
}

function calculateConfidence(entities, text) {
  const totalEntities = Object.values(entities).reduce((sum, arr) => sum + arr.length, 0);
  const avgConfidence = Object.values(entities).reduce((sum, arr) => {
    return sum + arr.reduce((arrSum, item) => arrSum + item.confidence, 0);
  }, 0) / totalEntities;
  
  return {
    overall: avgConfidence || 0,
    entityCount: totalEntities,
    textComplexity: text.length / 1000 // Normalize by text length
  };
}

function calculatePrivacyScore(entities) {
  let score = 100;
  
  // Penalize based on entity types and counts
  const penalties = {
    people: 15,
    emails: 25,
    phones: 20,
    addresses: 20,
    locations: 10,
    dates: 5,
    sensitive: 50
  };
  
  Object.entries(entities).forEach(([type, items]) => {
    if (items.length > 0) {
      score -= Math.min(penalties[type] || 10, penalties[type] * items.length);
    }
  });
  
  return Math.max(0, score);
}

function generateInsights(entities, privacyScore) {
  const insights = [];
  
  if (entities.sensitive.length > 0) {
    insights.push({
      type: 'critical',
      message: 'Highly sensitive data detected (SSN, Credit Cards)',
      recommendation: 'Immediately remove or encrypt this information'
    });
  }
  
  if (entities.people.length > 0) {
    insights.push({
      type: 'high',
      message: 'Personal names detected on public page',
      recommendation: 'Consider using initials or pseudonyms'
    });
  }
  
  if (entities.emails.length > 0) {
    insights.push({
      type: 'high',
      message: 'Email addresses found',
      recommendation: 'Use email masking or contact forms instead'
    });
  }
  
  if (entities.addresses.length > 0) {
    insights.push({
      type: 'high',
      message: 'Physical addresses detected',
      recommendation: 'Avoid sharing exact addresses publicly'
    });
  }
  
  if (privacyScore < 30) {
    insights.push({
      type: 'critical',
      message: 'Very low privacy score',
      recommendation: 'Review and remove personal information immediately'
    });
  }
  
  return insights;
}

module.exports = router;
