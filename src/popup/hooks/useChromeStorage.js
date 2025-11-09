import { useCallback } from 'react';

export const useChromeStorage = () => {
  const getStorageData = useCallback(async (key) => {
    try {
      const result = await chrome.storage.local.get([key]);
      return result[key];
    } catch (error) {
      console.error('Error getting storage data:', error);
      return null;
    }
  }, []);

  const setStorageData = useCallback(async (key, value) => {
    try {
      await chrome.storage.local.set({ [key]: value });
      return true;
    } catch (error) {
      console.error('Error setting storage data:', error);
      return false;
    }
  }, []);

  const removeStorageData = useCallback(async (key) => {
    try {
      await chrome.storage.local.remove([key]);
      return true;
    } catch (error) {
      console.error('Error removing storage data:', error);
      return false;
    }
  }, []);

  const clearAllStorage = useCallback(async () => {
    try {
      await chrome.storage.local.clear();
      return true;
    } catch (error) {
      console.error('Error clearing storage:', error);
      return false;
    }
  }, []);

  return {
    getStorageData,
    setStorageData,
    removeStorageData,
    clearAllStorage
  };
};
