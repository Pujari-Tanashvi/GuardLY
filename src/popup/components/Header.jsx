import React from 'react';
import { motion } from 'framer-motion';

const Header = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex items-center justify-between"
    >
      <div className="flex items-center space-x-3">
        <motion.div
          animate={{ 
            rotate: [0, 10, -10, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            duration: 2,
            repeat: Infinity,
            repeatDelay: 3
          }}
          className="text-3xl"
        >
          🛡️
        </motion.div>
        <div>
          <h1 className="text-xl font-bold text-white">GuardLY</h1>
          <p className="text-sm text-dark-400">Privacy Protection</p>
        </div>
      </div>
      
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="bg-primary-600 text-white px-3 py-1 rounded-full text-xs font-semibold"
      >
        v2.0
      </motion.div>
    </motion.div>
  );
};

export default Header;
