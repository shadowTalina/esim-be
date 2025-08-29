// const winston = require('winston');
// const { config } = require('../config');

// // Define log format
// const logFormat = winston.format.combine(
//   winston.format.timestamp(),
//   winston.format.errors({ stack: true }),
//   winston.format.splat(),
//   winston.format.json()
// );

// // Create logger instance
// const logger = winston.createLogger({
//   level: config.logLevel,
//   format: logFormat,
//   transports: [
//     // Write all logs to console
//     new winston.transports.Console({
//       format: winston.format.combine(
//         winston.format.colorize(),
//         winston.format.simple()
//       ),
//     }),
//     // Commented out file logging to stop writing to files
//     // Write all logs with level 'error' and below to error.log
//     // new winston.transports.File({
//     //   filename: 'logs/error.log',
//     //   level: 'error',
//     // }),
//     // Write all logs with level 'info' and below to combined.log
//     // new winston.transports.File({
//     //   filename: 'logs/combined.log',
//     // }),
//   ],
// });

// // Create a stream object for Morgan
// const stream = {
//   write: (message) => {
//     logger.info(message.trim());
//   },
// };

// module.exports = { logger, stream }; 