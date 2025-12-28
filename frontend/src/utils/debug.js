// Debug utility for troubleshooting
export const debugLog = (component, message, data = null) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`🔍 [${component}] ${message}`, data || '');
  }
};

export const safeGet = (obj, path, defaultValue = null) => {
  if (!obj) return defaultValue;
  
  const keys = path.split('.');
  let result = obj;
  
  for (const key of keys) {
    if (result == null || typeof result !== 'object') {
      return defaultValue;
    }
    result = result[key];
  }
  
  return result !== undefined ? result : defaultValue;
};

export const validateGroup = (group) => {
  if (!group) return { isValid: false, error: 'Group is null or undefined' };
  if (!group._id) return { isValid: false, error: 'Group missing _id' };
  if (!group.name) return { isValid: false, error: 'Group missing name' };
  if (!Array.isArray(group.members)) return { isValid: false, error: 'Group members is not an array' };
  
  return { isValid: true };
};

export const validateMessage = (message) => {
  if (!message) return { isValid: false, error: 'Message is null or undefined' };
  if (!message._id) return { isValid: false, error: 'Message missing _id' };
  if (!message.senderId) return { isValid: false, error: 'Message missing senderId' };
  
  return { isValid: true };
};