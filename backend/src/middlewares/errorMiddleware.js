/**
 * Custom error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  // Setup standard status code mapping
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  
  res.status(statusCode);
  
  console.error(`[Error] ${err.message}`);
  if (process.env.NODE_ENV !== 'production') {
      console.error(err.stack);
  }

  res.json({
    message: err.message,
    // Provide stack trace only in development
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = { errorHandler };
