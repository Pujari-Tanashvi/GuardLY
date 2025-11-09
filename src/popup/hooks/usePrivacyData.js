import { useState, useCallback } from 'react';

export const usePrivacyData = () => {
  const [privacyData, setPrivacyData] = useState(null);

  const updatePrivacyData = useCallback((newData) => {
    setPrivacyData(newData);
  }, []);

  const clearPrivacyData = useCallback(() => {
    setPrivacyData(null);
  }, []);

  return {
    privacyData,
    updatePrivacyData,
    clearPrivacyData
  };
};
