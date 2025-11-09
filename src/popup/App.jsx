import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import PrivacyScore from './components/PrivacyScore';
import DetectedInfo from './components/DetectedInfo';
import ActionButtons from './components/ActionButtons';
import Suggestions from './components/Suggestions';
import { usePrivacyData } from './hooks/usePrivacyData';
import { useChromeStorage } from './hooks/useChromeStorage';

function App() {
  const { privacyData, updatePrivacyData } = usePrivacyData();
  const { getStorageData, setStorageData } = useChromeStorage();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getStorageData('privacy_audit_data');
        if (data) {
          updatePrivacyData(data);
        }
      } catch (error) {
        console.error('Error loading privacy data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();

    // Listen for messages from content script
    const handleMessage = (message, sender, sendResponse) => {
      if (message.type === 'SCAN_COMPLETE') {
        updatePrivacyData(message.data);
        setStorageData('privacy_audit_data', message.data);
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);

    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
    };
  }, [updatePrivacyData, getStorageData, setStorageData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-900">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="p-6 space-y-6"
      >
        <Header />
        
        <AnimatePresence mode="wait">
          <motion.div
            key={privacyData?.timestamp || 'default'}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <PrivacyScore score={privacyData?.score || 100} />
            
            <DetectedInfo 
              detectedData={privacyData?.found || {}} 
              timestamp={privacyData?.timestamp}
              url={privacyData?.url}
            />
            
            <ActionButtons />
            
            <Suggestions detectedData={privacyData?.found || {}} />
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default App;
