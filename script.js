const downloadTextBtn = document.getElementById('download-txt-button');
const downloadCsvBtn = document.getElementById('download-csv-button');
const viewLocation = document.getElementById('view-location');
const viewButton = document.getElementById('view-button');
const dataCount = document.getElementById('counter');
const buttons = document.querySelectorAll('button');
const select = document.getElementById('select');
const email = document.getElementById('email');
const phone = document.getElementById('phone');
const location = document.getElementById('location');
const scoreAnalyzerBtn = document.getElementById('check-score-button');
const ls = localStorage;

const suggestionBox = document.createElement('p');
suggestionBox.id = 'privacy-suggestions';
suggestionBox.style.fontSize = '13px';
suggestionBox.style.margin = '10px 0';
suggestionBox.style.color = 'gray';

// Global holders for data
let allEmails = [];
let allPhones = [];
let allLocations = [];

// Add new variables at the top
const maskDataButton = document.getElementById('mask-data-button');
const riskReportButton = document.getElementById('risk-report-button');
const riskReport = document.getElementById('risk-report');
const riskIndicators = document.getElementById('risk-indicators');
const riskDetails = document.getElementById('risk-details');

// Add this at the beginning of the file, after the initial variable declarations
const linkedinFeatures = document.getElementById('linkedin-features');
const analyzeProfileButton = document.getElementById('analyze-profile-button');
const checkContentButton = document.getElementById('check-content-button');
const linkedinReport = document.getElementById('linkedin-report');

// Function to scan and update data
async function scanAndUpdate() {
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    chrome.scripting.executeScript({ 
        target: { tabId: tab.id }, 
        function: getData,
        world: "MAIN"
    });
}

// ✅ Updated: No per-mode score here, only data storing
function updatePopup(data) {
    dataCount.innerHTML = data.length;

    const mode = ls.getItem('mode');
    if (mode === 'emails') {
        allEmails = data;
    } else if (mode === 'phones') {
        allPhones = data;
    } else if (mode === 'locations') {
        allLocations = data;
    }

    // Clear any old score/suggestion
    const mid = document.querySelector('.mid');
    document.querySelectorAll('#privacy-suggestions, .score-tag').forEach(el => el.remove());

    buttons.forEach(btn => btn.style.display = 'none');

    if (data.length > 0) {
        resetStyles();
        
        // Remove existing event listeners
        downloadTextBtn.removeEventListener('click', null);
        downloadCsvBtn.removeEventListener('click', null);
        viewButton.removeEventListener('click', null);
        maskDataButton.removeEventListener('click', null);
        riskReportButton.removeEventListener('click', null);
        
        // Add new event listeners
        downloadTextBtn.addEventListener('click', () => {
            let href = `data:text/plain;charset=utf-8,${encodeURIComponent(data.join("\n"))}`;
            downloadFile(href);
        });
        
        downloadCsvBtn.addEventListener('click', () => {
            let href = `data:text/csv;charset=utf-8,${encodeURIComponent(data.join("\r\n"))}`;
            downloadFile(href);
        });
        
        viewButton.addEventListener('click', () => {
            viewLocation.innerText = data.join('\n');
            viewButton.classList.add('clicked');
        });

        maskDataButton.addEventListener('click', () => {
            maskDataButton.classList.toggle('clicked');
            if (maskDataButton.classList.contains('clicked')) {
                maskDataOnPage();
                maskDataButton.textContent = 'Unmask Data';
            } else {
                maskDataOnPage();
                maskDataButton.textContent = 'Mask Data';
            }
        });

        riskReportButton.addEventListener('click', () => {
            generateRiskReport();
            riskReportButton.classList.add('clicked');
        });
    }
}

function resetStyles() {
    buttons.forEach(btn => {
        btn.style.display = 'flex';
        btn.disabled = false;
    });
    viewLocation.innerText = '';
    viewButton.classList.remove('clicked');
    maskDataButton.classList.remove('clicked');
    riskReportButton.classList.remove('clicked');
    riskReport.style.display = 'none';
}

function downloadFile(hrefValue) {
    const element = document.createElement('a');
    element.setAttribute('href', hrefValue);
    element.setAttribute('download', 'data');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

function selectMode() {
    if (ls.getItem('mode') == null) ls.setItem('mode', 'emails');

    if (ls.getItem('mode') == 'emails') {
        email.classList.add('selected');
        phone.classList.remove('selected');
        location.classList.remove('selected');
    }
    else if (ls.getItem('mode') == 'phones') {
        email.classList.remove('selected');
        phone.classList.add('selected');
        location.classList.remove('selected');
    }
    else if (ls.getItem('mode') == 'locations') {
        email.classList.remove('selected');
        phone.classList.remove('selected');
        location.classList.add('selected');
    }

    select.addEventListener('click', async (e) => {
        let id = e.target.id;
        let prev = ls.getItem('mode');
        
        if (id == 'email' || id == 'phone' || id == 'location') {
            ls.setItem('mode', id + 's');
            
            // Re-run getData when mode changes
            let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            chrome.scripting.executeScript({
                target: { tabId: tab.id },
                func: () => {
                    function getData() {
                        const body = document.querySelector('body');
                        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
                        const strictPhoneRegex = /(?<!\d)(?:\(\d{3}\)|\d{3})[-\s]?\d{3}[-\s]?\d{4}(?!\d)/g;
                        
                        // Location regex patterns
                        const addressRegex = /\b\d+\s+[A-Za-z\s,]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Circle|Cir|Way|Place|Pl)\b,?\s*[A-Za-z\s]+,?\s*[A-Z]{2}\s*\d{5}(?:-\d{4})?\b/gi;
                        const cityStateRegex = /\b(?:[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*,\s*[A-Z]{2})\b/g;
                        const coordinatesRegex = /\b[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)\b/g;

                        let textNode, emails = [], phones = [], locations = [];
                        let ele = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
                        while (textNode = ele.nextNode()) {
                            let textContent = textNode.textContent;

                            let foundEmail = textContent.match(emailRegex);
                            let foundPhone = textContent.match(strictPhoneRegex)?.filter(num => {
                                return /[-\s()]/.test(num);
                            });
                            
                            // Find locations
                            let foundAddress = textContent.match(addressRegex) || [];
                            let foundCityState = textContent.match(cityStateRegex) || [];
                            let foundCoordinates = textContent.match(coordinatesRegex) || [];
                            let foundLocations = [...foundAddress, ...foundCityState, ...foundCoordinates];

                            if (foundEmail) emails = [...emails, ...foundEmail];
                            if (foundPhone) phones = [...phones, ...foundPhone];
                            if (foundLocations.length > 0) locations = [...locations, ...foundLocations];
                        }

                        // Remove duplicates
                        emails = [...new Set(emails)];
                        phones = [...new Set(phones)];
                        locations = [...new Set(locations)];

                        // Send data
                        chrome.runtime.sendMessage({ emails, phones, locations });
                    }
                    
                    // Execute the function
                    getData();
                }
            });
            
            // Update UI
            if (id == 'email') {
                email.classList.add('selected');
                phone.classList.remove('selected');
                location.classList.remove('selected');
            }
            else if (id == 'phone') {
                email.classList.remove('selected');
                phone.classList.add('selected');
                location.classList.remove('selected');
            }
            else if (id == 'location') {
                email.classList.remove('selected');
                phone.classList.remove('selected');
                location.classList.add('selected');
            }
        }
    });
}

// Update Score Analyzer with location data
scoreAnalyzerBtn.addEventListener('click', () => {
    const totalEmails = allEmails.length;
    const totalPhones = allPhones.length;
    const totalLocations = allLocations.length;

    // Combine the score
    let combinedScore = 100;
    combinedScore -= totalEmails * 15;
    combinedScore -= totalPhones * 25;
    combinedScore -= totalLocations * 20;
    combinedScore = Math.max(combinedScore, 0); // Clamp to 0 minimum

    const scoreTag = document.createElement('p');
    scoreTag.classList.add('score-tag');
    scoreTag.innerHTML = `Privacy Score: <strong>${combinedScore}/100</strong>`;
    scoreTag.style.fontSize = '14px';
    scoreTag.style.margin = '5px 0';
    scoreTag.style.color = combinedScore < 50 ? 'red' : combinedScore < 80 ? 'orange' : 'green';

    let suggestions = [];
    if (totalEmails > 0) suggestions.push("Avoid exposing email addresses.");
    if (totalPhones > 0) suggestions.push("Avoid sharing phone numbers.");
    if (totalLocations > 0) suggestions.push("Be careful with location information.");
    if (suggestions.length === 0) suggestions.push("No sensitive data detected!");
    
    suggestionBox.innerText = suggestions.join(" ");

    const mid = document.querySelector('.mid');
    document.querySelectorAll('#privacy-suggestions, .score-tag').forEach(el => el.remove()); // Clean existing
    mid.appendChild(scoreTag);
    mid.appendChild(suggestionBox);
});

// Add new functions
function maskData(data) {
    return data.map(item => {
        if (item.includes('@')) { // Email
            const [name, domain] = item.split('@');
            return `${name.charAt(0)}***@${domain}`;
        } else if (/^\d+$/.test(item.replace(/[-\s()]/g, ''))) { // Phone
            return item.replace(/\d/g, '*');
        } else { // Location
            return item.replace(/[a-zA-Z0-9]/g, '*');
        }
    });
}

function generateRiskReport() {
    const report = {
        high: {
            count: 0,
            items: [],
            description: "High-risk data includes SSNs, credit cards, and other sensitive personal information."
        },
        medium: {
            count: allPhones.length,
            items: allPhones,
            description: "Phone numbers are considered medium-risk as they can be used for identity verification."
        },
        low: {
            count: allLocations.length,
            items: allLocations,
            description: "Public addresses and locations are considered low-risk as they are often publicly available."
        }
    };

    // Update risk indicators
    riskIndicators.innerHTML = '';
    Object.entries(report).forEach(([level, data]) => {
        if (data.count > 0) {
            const indicator = document.createElement('div');
            indicator.className = `risk-indicator ${level}`;
            indicator.innerHTML = `
                <span class="count">${data.count}</span>
                <span class="type">${level.charAt(0).toUpperCase() + level.slice(1)} Risk Items</span>
            `;
            riskIndicators.appendChild(indicator);
        }
    });

    // Update risk details
    riskDetails.innerHTML = '';
    Object.entries(report).forEach(([level, data]) => {
        if (data.count > 0) {
            const detail = document.createElement('p');
            detail.innerHTML = `
                <strong>${level.charAt(0).toUpperCase() + level.slice(1)} Risk:</strong> ${data.description}
                <br>
                <small>${data.items.join(', ')}</small>
            `;
            riskDetails.appendChild(detail);
        }
    });

    riskReport.style.display = 'block';
}

function maskDataOnPage() {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        chrome.scripting.executeScript({
            target: { tabId: tabs[0].id },
            func: (currentMode) => {
                // Function to mask different types of data
                function maskText(text, mode) {
                    if (mode === 'emails') {
                        // Email masking
                        return text.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, match => {
                            const [name, domain] = match.split('@');
                            return `${name.charAt(0)}***@${domain}`;
                        });
                    } else if (mode === 'phones') {
                        // Phone number masking - improved pattern
                        return text.replace(/(\+\d{1,2}\s?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/g, match => {
                            // Keep the format but replace digits with *
                            return match.replace(/\d/g, '*');
                        });
                    } else if (mode === 'locations') {
                        // Location masking - handle multiple patterns
                        let maskedText = text;
                        
                        // Address pattern
                        maskedText = maskedText.replace(/\b\d+\s+[A-Za-z\s,]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Circle|Cir|Way|Place|Pl)\b,?\s*[A-Za-z\s]+,?\s*[A-Z]{2}\s*\d{5}(?:-\d{4})?\b/gi, match => {
                            return match.replace(/[a-zA-Z0-9]/g, '*');
                        });

                        // City, State pattern
                        maskedText = maskedText.replace(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*,\s*[A-Z]{2}\b/g, match => {
                            return match.replace(/[a-zA-Z]/g, '*');
                        });

                        // Coordinates pattern
                        maskedText = maskedText.replace(/\b[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)\b/g, match => {
                            return match.replace(/[\d.-]/g, '*');
                        });

                        return maskedText;
                    }
                    return text;
                }

                // Create a style for masked elements
                const style = document.createElement('style');
                style.textContent = `
                    .masked-content {
                        background-color: rgba(255, 75, 145, 0.1);
                        border-radius: 3px;
                        padding: 2px 4px;
                        font-family: monospace;
                    }
                `;
                document.head.appendChild(style);

                // Check if we're masking or unmasking
                const isMasking = !document.body.classList.contains('data-masked');
                
                if (isMasking) {
                    // Store original content in data attributes
                    const walker = document.createTreeWalker(
                        document.body,
                        NodeFilter.SHOW_TEXT,
                        null,
                        false
                    );

                    let node;
                    while (node = walker.nextNode()) {
                        const originalText = node.nodeValue;
                        const maskedText = maskText(originalText, currentMode);
                        
                        if (maskedText !== originalText) {
                            const span = document.createElement('span');
                            span.className = 'masked-content';
                            span.textContent = maskedText;
                            span.setAttribute('data-original', originalText);
                            node.parentNode.replaceChild(span, node);
                        }
                    }

                    document.body.classList.add('data-masked');
                } else {
                    // Restore original content
                    const maskedElements = document.querySelectorAll('.masked-content');
                    maskedElements.forEach(span => {
                        const originalText = span.getAttribute('data-original');
                        if (originalText) {
                            const textNode = document.createTextNode(originalText);
                            span.parentNode.replaceChild(textNode, span);
                        }
                    });

                    document.body.classList.remove('data-masked');
                }

                return isMasking ? "Data masked on page" : "Data unmasked on page";
            },
            args: [ls.getItem('mode')] // Pass the current mode to the content script
        });
    });
}

// Check if we're on LinkedIn
function checkLinkedInPage() {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        const currentUrl = tabs[0].url;
        if (currentUrl && currentUrl.includes('linkedin.com')) {
            linkedinFeatures.style.display = 'block';
        } else {
            linkedinFeatures.style.display = 'none';
        }
    });
}

// Add event listeners for LinkedIn buttons
if (analyzeProfileButton) {
    analyzeProfileButton.addEventListener('click', async () => {
        const report = await analyzeLinkedInProfile();
        updateLinkedInReport(report);
    });
}

if (checkContentButton) {
    checkContentButton.addEventListener('click', async () => {
        const report = await checkLinkedInContent();
        updateLinkedInReport(report);
    });
}

// LinkedIn analysis functions
async function analyzeLinkedInProfile() {
    let result = await chrome.tabs.query({active: true, currentWindow: true});
    let tab = result[0];
    
    try {
        const analysis = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => {
                // Get profile elements
                const name = document.querySelector('h1')?.innerText || 'Not found';
                const headline = document.querySelector('.text-body-medium')?.innerText || 'Not found';
                const publicIdentifier = window.location.pathname.split('/')[2] || 'Not found';
                
                // Check privacy settings
                const activitySection = document.querySelector('.pv-recent-activity-section-v2');
                const contactInfo = document.querySelector('.pv-contact-info');
                const profilePhoto = document.querySelector('.pv-top-card-profile-picture__image');
                
                // Build privacy analysis
                const privacyIssues = [];
                if (activitySection) privacyIssues.push('Recent activity is visible to public');
                if (contactInfo) privacyIssues.push('Contact information may be visible');
                if (profilePhoto) privacyIssues.push('Profile photo is public');
                
                return {
                    name,
                    headline,
                    publicIdentifier,
                    privacyIssues
                };
            }
        });
        
        const data = analysis[0].result;
        return {
            title: 'Profile Privacy Analysis',
            content: `
                Profile: ${data.name}
                Headline: ${data.headline}
                Public URL: ${data.publicIdentifier}
                
                Privacy Concerns Found:
                ${data.privacyIssues.length ? data.privacyIssues.join('\n') : 'No major privacy issues found'}
                
                Recommendations:
                - Review your profile visibility settings
                - Check who can see your contact info
                - Consider limiting activity visibility
            `
        };
    } catch (error) {
        return {
            title: 'Profile Analysis Error',
            content: 'Please make sure you are on a LinkedIn profile page and try again.'
        };
    }
}

async function checkLinkedInContent() {
    let result = await chrome.tabs.query({active: true, currentWindow: true});
    let tab = result[0];
    
    try {
        const analysis = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => {
                // Check content visibility
                const posts = document.querySelectorAll('.artdeco-card');
                const activities = document.querySelectorAll('.pv-recent-activity-section-v2__thread');
                const articles = document.querySelectorAll('.pv-article-section__item');
                
                // Check for potentially sensitive information
                const sensitiveContent = [];
                posts.forEach(post => {
                    const text = post.textContent.toLowerCase();
                    if (text.includes('phone') || text.includes('email') || text.includes('address')) {
                        sensitiveContent.push('Post contains contact information');
                    }
                });
                
                return {
                    postsCount: posts.length,
                    activitiesCount: activities.length,
                    articlesCount: articles.length,
                    sensitiveContent
                };
            }
        });
        
        const data = analysis[0].result;
        return {
            title: 'Content Privacy Analysis',
            content: `
                Content Overview:
                - ${data.postsCount} public posts found
                - ${data.activitiesCount} recent activities visible
                - ${data.articlesCount} articles published
                
                Privacy Concerns:
                ${data.sensitiveContent.length ? data.sensitiveContent.join('\n') : 'No immediate privacy concerns found in content'}
                
                Recommendations:
                - Review old posts for sensitive information
                - Check content visibility settings
                - Consider limiting post visibility
            `
        };
    } catch (error) {
        return {
            title: 'Content Analysis Error',
            content: 'Please make sure you are on a LinkedIn profile page and try again.'
        };
    }
}

function updateLinkedInReport(report) {
    if (linkedinReport) {
        linkedinReport.innerHTML = `
            <h4 style="color: #0077b5; margin-bottom: 10px;">${report.title}</h4>
            <pre style="white-space: pre-wrap; font-family: monospace; font-size: 12px; line-height: 1.4; background: #2c3e50; color: white; padding: 15px; border-radius: 5px; margin: 0; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">${report.content}</pre>
        `;
    }
}

// Call checkLinkedInPage when the popup opens
document.addEventListener('DOMContentLoaded', () => {
    checkLinkedInPage();
    // ... rest of your existing DOMContentLoaded code ...
});

export { updatePopup, selectMode, scanAndUpdate };
