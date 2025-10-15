import * as script from "./script.js";

// Main extension logic
window.onload = async () => {
    //Execute getData() after page load
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Define the getData function in the content script context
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

    //Set selected mode & update some styles
    script.selectMode();
    
    // Listen for messages from content script
    chrome.runtime.onMessage.addListener((data) => {
        const mode = localStorage.getItem('mode') || 'emails';
        if (mode === 'emails') {
            script.updatePopup(data.emails || []);
        } else if (mode === 'phones') {
            script.updatePopup(data.phones || []);
        } else if (mode === 'locations') {
            script.updatePopup(data.locations || []);
        }
    });
}
