import CryptoJS from 'crypto-js';

// Security utilities for data encryption and protection
const SECRET_KEY = 'guardly-privacy-key-2024'; // In production, this should be generated per user

export const encryptData = async (data) => {
  try {
    const jsonString = JSON.stringify(data);
    const encrypted = CryptoJS.AES.encrypt(jsonString, SECRET_KEY).toString();
    return encrypted;
  } catch (error) {
    console.error('Encryption error:', error);
    return data;
  }
};

export const decryptData = async (encryptedData) => {
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
    const jsonString = decrypted.toString(CryptoJS.enc.Utf8);
    return JSON.parse(jsonString);
  } catch (error) {
    console.error('Decryption error:', error);
    return encryptedData;
  }
};

export const generateSecureToken = () => {
  return CryptoJS.lib.WordArray.random(32).toString();
};

export const hashData = (data) => {
  return CryptoJS.SHA256(data).toString();
};
