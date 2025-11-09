import React from 'react';
import { motion } from 'framer-motion';

const Suggestions = ({ detectedData }) => {
  const generateSuggestions = (data) => {
    const suggestions = [];

    if (data.fullName?.length > 0) {
      suggestions.push({
        icon: '👤',
        title: 'Name Protection',
        description: 'Consider using initials or nicknames instead of full names',
        severity: 'high'
      });
    }

    if (data.email?.length > 0) {
      suggestions.push({
        icon: '📧',
        title: 'Email Security',
        description: 'Use email masking or temporary email addresses for public sharing',
        severity: 'high'
      });
    }

    if (data.phone?.length > 0) {
      suggestions.push({
        icon: '📱',
        title: 'Phone Privacy',
        description: 'Be cautious about sharing phone numbers on public platforms',
        severity: 'medium'
      });
    }

    if (data.address?.length > 0) {
      suggestions.push({
        icon: '🏠',
        title: 'Address Protection',
        description: 'Avoid sharing exact addresses on public websites',
        severity: 'high'
      });
    }

    if (data.city?.length > 0 || data.state?.length > 0) {
      suggestions.push({
        icon: '📍',
        title: 'Location Privacy',
        description: 'Consider being less specific about your location',
        severity: 'medium'
      });
    }

    if (data.zipCode?.length > 0) {
      suggestions.push({
        icon: '📮',
        title: 'ZIP Code Caution',
        description: 'ZIP codes can reveal your general area and demographics',
        severity: 'medium'
      });
    }

    // Default suggestions if no specific issues found
    if (suggestions.length === 0) {
      suggestions.push(
        {
          icon: '🛡️',
          title: 'General Privacy',
          description: 'Keep your personal information private and secure',
          severity: 'low'
        },
        {
          icon: '🔒',
          title: 'Account Security',
          description: 'Use strong passwords and enable two-factor authentication',
          severity: 'low'
        },
        {
          icon: '📱',
          title: 'Social Media',
          description: 'Review your social media privacy settings regularly',
          severity: 'low'
        }
      );
    }

    return suggestions;
  };

  const suggestions = generateSuggestions(detectedData);

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'border-red-500 bg-red-500/10';
      case 'medium': return 'border-yellow-500 bg-yellow-500/10';
      case 'low': return 'border-green-500 bg-green-500/10';
      default: return 'border-gray-500 bg-gray-500/10';
    }
  };

  const getSeverityText = (severity) => {
    switch (severity) {
      case 'high': return 'High Priority';
      case 'medium': return 'Medium Priority';
      case 'low': return 'Low Priority';
      default: return 'Info';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="card"
    >
      <h3 className="text-lg font-semibold text-white mb-4">Privacy Suggestions</h3>
      
      <div className="space-y-3">
        {suggestions.map((suggestion, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`border-l-4 ${getSeverityColor(suggestion.severity)} rounded-r-lg p-3`}
          >
            <div className="flex items-start space-x-3">
              <div className="text-2xl">{suggestion.icon}</div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-semibold text-white text-sm">
                    {suggestion.title}
                  </h4>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    suggestion.severity === 'high' ? 'bg-red-500/20 text-red-400' :
                    suggestion.severity === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {getSeverityText(suggestion.severity)}
                  </span>
                </div>
                <p className="text-sm text-dark-300">
                  {suggestion.description}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-4 p-3 bg-primary-600/10 border border-primary-600/20 rounded-lg"
      >
        <div className="flex items-center space-x-2">
          <span className="text-primary-400">💡</span>
          <p className="text-sm text-primary-300">
            <strong>Pro Tip:</strong> Regularly review your online presence and adjust privacy settings on all platforms.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Suggestions;
