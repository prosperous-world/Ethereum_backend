const Joi = require('joi');
const logger = require('../utils/logger');

// Ethereum address validation schema
const ethereumAddressSchema = Joi.string()
  .pattern(/^0x[a-fA-F0-9]{40}$/)
  .required()
  .messages({
    'string.pattern.base': 'Invalid Ethereum address format. Must be a 42-character hex string starting with 0x.',
    'any.required': 'Ethereum address is required.'
  });

// Validation middleware factory
const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.params);
    
    if (error) {
      logger.warn('Validation error', {
        path: req.path,
        params: req.params,
        error: error.details[0].message
      });
      
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: error.details[0].message
      });
    }
    
    next();
  };
};

// Specific validation schemas
const validateEthereumAddress = validateRequest(
  Joi.object({
    address: ethereumAddressSchema
  })
);

const validateAccountHistory = validateRequest(
  Joi.object({
    address: ethereumAddressSchema
  }).unknown(true) // Allow query parameters
);

// Query parameter validation for pagination
const validatePagination = (req, res, next) => {
  const schema = Joi.object({
    limit: Joi.number().integer().min(1).max(100).default(10),
    offset: Joi.number().integer().min(0).default(0)
  });

  const { error } = schema.validate(req.query);
  
  if (error) {
    logger.warn('Pagination validation error', {
      query: req.query,
      error: error.details[0].message
    });
    
    return res.status(400).json({
      success: false,
      error: 'Invalid pagination parameters',
      message: error.details[0].message
    });
  }
  
  next();
};

// Custom Ethereum address validator
const isValidEthereumAddress = (address) => {
  if (!address || typeof address !== 'string') {
    return false;
  }
  
  // Check if it's a valid hex string starting with 0x
  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return false;
  }
  
  return true;
};

// Sanitize Ethereum address (convert to lowercase)
const sanitizeEthereumAddress = (address) => {
  if (isValidEthereumAddress(address)) {
    return address.toLowerCase();
  }
  return address;
};

module.exports = {
  validateEthereumAddress,
  validateAccountHistory,
  validatePagination,
  isValidEthereumAddress,
  sanitizeEthereumAddress
};
