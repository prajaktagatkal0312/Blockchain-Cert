const rateLimit = require('express-rate-limit');

// Throttle max 10 requests per minute as requested
const verifyRateLimiter = rateLimit({
  windowMs: 60 * 1000, 
  max: 10,
  message: {
    message: 'Too many verification attempts from this IP. Please wait 1 minute before checking another certificate.'
  },
  standardHeaders: true, 
  legacyHeaders: false, 
});

module.exports = { verifyRateLimiter };
