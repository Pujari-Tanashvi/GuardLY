// LinkedIn Privacy Analysis Features

// Professional Profile Privacy Analyzer
function analyzeLinkedInProfile() {
    const profileData = {
        contactInfo: [],
        locationInfo: [],
        educationInfo: [],
        experienceInfo: []
    };

    // Detect public contact information
    document.querySelectorAll('.pv-contact-info__contact-type').forEach(section => {
        const type = section.querySelector('.pv-contact-info__header')?.textContent;
        const value = section.querySelector('.pv-contact-info__ci-container')?.textContent;
        if (type && value) {
            profileData.contactInfo.push({ type: type.trim(), value: value.trim() });
        }
    });

    // Detect location information
    document.querySelectorAll('.pv-text-details__location').forEach(location => {
        profileData.locationInfo.push(location.textContent.trim());
    });

    // Detect education information
    document.querySelectorAll('.education__item').forEach(edu => {
        const school = edu.querySelector('.education__school')?.textContent;
        const degree = edu.querySelector('.education__degree')?.textContent;
        if (school) {
            profileData.educationInfo.push({
                school: school.trim(),
                degree: degree ? degree.trim() : ''
            });
        }
    });

    // Detect experience information
    document.querySelectorAll('.experience-item').forEach(exp => {
        const company = exp.querySelector('.experience-item__company')?.textContent;
        const title = exp.querySelector('.experience-item__title')?.textContent;
        if (company) {
            profileData.experienceInfo.push({
                company: company.trim(),
                title: title ? title.trim() : ''
            });
        }
    });

    return generatePrivacyReport(profileData);
}

// Connection Privacy Checker
function checkConnectionPrivacy() {
    const connectionData = {
        mutualConnections: [],
        networkInfo: {
            size: 0,
            publicConnections: []
        }
    };

    // Check mutual connections
    document.querySelectorAll('.mutual-connection-item').forEach(connection => {
        const name = connection.querySelector('.mutual-connection-name')?.textContent;
        if (name) {
            connectionData.mutualConnections.push(name.trim());
        }
    });

    // Check network size and public connections
    const networkSize = document.querySelector('.network-size')?.textContent;
    if (networkSize) {
        connectionData.networkInfo.size = parseInt(networkSize.replace(/\D/g, '')) || 0;
    }

    document.querySelectorAll('.connection-item').forEach(connection => {
        const isPublic = connection.querySelector('.public-badge');
        const name = connection.querySelector('.connection-name')?.textContent;
        if (isPublic && name) {
            connectionData.networkInfo.publicConnections.push(name.trim());
        }
    });

    return generateConnectionReport(connectionData);
}

// Content Privacy Checker
function checkContentPrivacy() {
    const contentData = {
        posts: [],
        comments: [],
        articles: []
    };

    // Check public posts
    document.querySelectorAll('.feed-shared-update-v2').forEach(post => {
        const visibility = post.querySelector('.share-visibility')?.textContent;
        const content = post.querySelector('.feed-shared-text')?.textContent;
        if (visibility && content) {
            contentData.posts.push({
                visibility: visibility.trim(),
                content: content.trim()
            });
        }
    });

    // Check public comments
    document.querySelectorAll('.comments-comment-item').forEach(comment => {
        const text = comment.querySelector('.comments-comment-text')?.textContent;
        if (text) {
            contentData.comments.push(text.trim());
        }
    });

    // Check articles
    document.querySelectorAll('.article-item').forEach(article => {
        const title = article.querySelector('.article-title')?.textContent;
        const visibility = article.querySelector('.article-visibility')?.textContent;
        if (title && visibility) {
            contentData.articles.push({
                title: title.trim(),
                visibility: visibility.trim()
            });
        }
    });

    return generateContentReport(contentData);
}

// Helper function to generate privacy report
function generatePrivacyReport(data) {
    const report = {
        summary: {
            riskLevel: 'Low',
            totalIssues: 0,
            recommendations: []
        },
        details: {
            contactInfo: {
                issues: [],
                recommendations: []
            },
            locationInfo: {
                issues: [],
                recommendations: []
            },
            educationInfo: {
                issues: [],
                recommendations: []
            },
            experienceInfo: {
                issues: [],
                recommendations: []
            }
        }
    };

    // Analyze contact information
    if (data.contactInfo.length > 0) {
        report.details.contactInfo.recommendations.push(
            "Consider using LinkedIn's messaging system instead of public contact details",
            "Use a professional email instead of personal email",
            "Remove phone numbers from public view"
        );
    }

    // Analyze location information
    if (data.locationInfo.length > 0) {
        report.details.locationInfo.recommendations.push(
            "Use region/city level location instead of specific address",
            "Consider hiding detailed location information",
            "Use company location instead of personal address"
        );
    }

    // Analyze education information
    if (data.educationInfo.length > 0) {
        report.details.educationInfo.recommendations.push(
            "Limit visibility of specific education details",
            "Consider showing only relevant educational information",
            "Remove sensitive research or thesis topics"
        );
    }

    // Analyze experience information
    if (data.experienceInfo.length > 0) {
        report.details.experienceInfo.recommendations.push(
            "Review company-specific information for sensitive details",
            "Use general job descriptions instead of specific project details",
            "Remove client names and confidential project information"
        );
    }

    return report;
}

// Helper function to generate connection report
function generateConnectionReport(data) {
    const report = {
        summary: {
            riskLevel: calculateConnectionRiskLevel(data),
            recommendations: []
        },
        details: {
            mutualConnections: {
                count: data.mutualConnections.length,
                recommendations: []
            },
            network: {
                size: data.networkInfo.size,
                publicConnectionsCount: data.networkInfo.publicConnections.length,
                recommendations: []
            }
        }
    };

    // Add recommendations based on findings
    if (data.networkInfo.publicConnections.length > 0) {
        report.summary.recommendations.push(
            "Review your connection privacy settings",
            "Consider limiting visibility of your network",
            "Regularly audit your connections"
        );
    }

    return report;
}

// Helper function to generate content report
function generateContentReport(data) {
    const report = {
        summary: {
            riskLevel: calculateContentRiskLevel(data),
            recommendations: []
        },
        details: {
            posts: {
                count: data.posts.length,
                publicCount: data.posts.filter(p => p.visibility === 'Public').length,
                recommendations: []
            },
            comments: {
                count: data.comments.length,
                recommendations: []
            },
            articles: {
                count: data.articles.length,
                publicCount: data.articles.filter(a => a.visibility === 'Public').length,
                recommendations: []
            }
        }
    };

    // Add recommendations based on findings
    if (report.details.posts.publicCount > 0) {
        report.details.posts.recommendations.push(
            "Review visibility settings of your posts",
            "Consider limiting post visibility to connections only",
            "Regularly audit your public content"
        );
    }

    return report;
}

// Helper function to calculate risk levels
function calculateConnectionRiskLevel(data) {
    const publicConnectionsPercentage = 
        (data.networkInfo.publicConnections.length / data.networkInfo.size) * 100;
    
    if (publicConnectionsPercentage > 70) return 'High';
    if (publicConnectionsPercentage > 30) return 'Medium';
    return 'Low';
}

function calculateContentRiskLevel(data) {
    const publicContentPercentage = 
        ((data.posts.filter(p => p.visibility === 'Public').length + 
          data.articles.filter(a => a.visibility === 'Public').length) / 
         (data.posts.length + data.articles.length)) * 100;
    
    if (publicContentPercentage > 50) return 'High';
    if (publicContentPercentage > 20) return 'Medium';
    return 'Low';
}

// Export functions
export {
    analyzeLinkedInProfile,
    checkConnectionPrivacy,
    checkContentPrivacy
}; 