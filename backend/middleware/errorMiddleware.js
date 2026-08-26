const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = 'Resource not found - invalid ID';
  }

  if (err.code === 11000) {
    statusCode = 400;
    const keyPattern = Object.keys(err.keyPattern || {});
    const keyValue = keyPattern.length > 0 ? keyPattern.join(', ') : 'field';
    if (keyPattern.includes('student') && keyPattern.includes('date')) {
      message = 'Attendance already recorded for this student today';
    } else if (keyPattern.includes('studentId')) {
      message = 'Student ID already exists';
    } else if (keyPattern.includes('email')) {
      message = 'Email already exists';
    } else {
      message = `Duplicate field value: ${keyValue}`;
    }
  }

  if (err.name === 'ValidationError') {
    statusCode = 400;
    const messages = Object.values(err.errors).map((val) => val.message);
    message = messages.join(', ');
  }

  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  res.status(statusCode).json({
    message: message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
