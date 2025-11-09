import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

const DetectedInfo = ({ detectedData, timestamp, url }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const calculateCounts = (data) => {
    return {
      names: (data.fullName?.length || 0) + (data.initials?.length || 0),
      emails: data.email?.length || 0,
      phones: data.phone?.length || 0,
      locations: (data.address?.length || 0) + (data.city?.length || 0) + 
                (data.state?.length || 0) + (data.country?.length || 0) + 
                (data.zipCode?.length || 0)
    };
  };

  const counts = calculateCounts(detectedData);
  const totalDetected = Object.values(counts).reduce((sum, count) => sum + count, 0);

  const InfoCard = ({ label, count, color, icon }) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`${color} rounded-lg p-3 text-center`}
    >
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-sm font-medium text-white">{label}</div>
      <div className="text-lg font-bold text-white">{count}</div>
    </motion.div>
  );

  const DetailSection = ({ title, items, icon }) => (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="mb-4"
    >
      <div className="flex items-center space-x-2 mb-2">
        <span className="text-lg">{icon}</span>
        <h4 className="font-semibold text-white">{title}</h4>
        <span className="text-sm text-dark-400">({items.length})</span>
      </div>
      <div className="space-y-1">
        {items.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-dark-700 rounded-lg p-2 text-sm text-dark-200 break-all"
          >
            {item}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="card"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Detected Information</h3>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center space-x-1 text-primary-400 hover:text-primary-300 transition-colors"
        >
          <span className="text-sm">
            {isExpanded ? 'Hide Details' : 'Show Details'}
          </span>
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDownIcon className="w-4 h-4" />
          </motion.div>
        </motion.button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <InfoCard
          label="Names"
          count={counts.names}
          color="bg-blue-600"
          icon="👤"
        />
        <InfoCard
          label="Emails"
          count={counts.emails}
          color="bg-green-600"
          icon="📧"
        />
        <InfoCard
          label="Phones"
          count={counts.phones}
          color="bg-purple-600"
          icon="📱"
        />
        <InfoCard
          label="Locations"
          count={counts.locations}
          color="bg-orange-600"
          icon="📍"
        />
      </div>

      {totalDetected === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-8 text-dark-400"
        >
          <div className="text-4xl mb-2">🎉</div>
          <p className="text-sm">No personal information detected!</p>
          <p className="text-xs mt-1">Your privacy is well protected.</p>
        </motion.div>
      )}

      <AnimatePresence>
        {isExpanded && totalDetected > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-dark-700 pt-4"
          >
            {detectedData.fullName && detectedData.fullName.length > 0 && (
              <DetailSection
                title="Full Names"
                items={detectedData.fullName}
                icon="👤"
              />
            )}
            {detectedData.initials && detectedData.initials.length > 0 && (
              <DetailSection
                title="Initials"
                items={detectedData.initials}
                icon="🔤"
              />
            )}
            {detectedData.email && detectedData.email.length > 0 && (
              <DetailSection
                title="Email Addresses"
                items={detectedData.email}
                icon="📧"
              />
            )}
            {detectedData.phone && detectedData.phone.length > 0 && (
              <DetailSection
                title="Phone Numbers"
                items={detectedData.phone}
                icon="📱"
              />
            )}
            {detectedData.address && detectedData.address.length > 0 && (
              <DetailSection
                title="Addresses"
                items={detectedData.address}
                icon="🏠"
              />
            )}
            {detectedData.city && detectedData.city.length > 0 && (
              <DetailSection
                title="Cities"
                items={detectedData.city}
                icon="🏙️"
              />
            )}
            {detectedData.state && detectedData.state.length > 0 && (
              <DetailSection
                title="States"
                items={detectedData.state}
                icon="🗺️"
              />
            )}
            {detectedData.country && detectedData.country.length > 0 && (
              <DetailSection
                title="Countries"
                items={detectedData.country}
                icon="🌍"
              />
            )}
            {detectedData.zipCode && detectedData.zipCode.length > 0 && (
              <DetailSection
                title="ZIP Codes"
                items={detectedData.zipCode}
                icon="📮"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {timestamp && (
        <div className="mt-4 pt-3 border-t border-dark-700">
          <p className="text-xs text-dark-400">
            Last scanned: {new Date(timestamp).toLocaleString()}
          </p>
          {url && (
            <p className="text-xs text-dark-400 truncate">
              URL: {url}
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default DetectedInfo;
