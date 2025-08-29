const { TopUpService } = require("../services/topUpService.js");

// Simple rate limiter: process up to MAX_REQUESTS_PER_SECOND helperTopup calls each second
const MAX_REQUESTS_PER_SECOND = 10;
const processingQueue = [];
let schedulerStarted = false;

function startSchedulerIfNeeded() {
  if (schedulerStarted) return;
  schedulerStarted = true;

  setInterval(async () => {
    const batchSize = Math.min(MAX_REQUESTS_PER_SECOND, processingQueue.length);
    for (let i = 0; i < batchSize; i += 1) {
      const queued = processingQueue.shift();
      if (!queued) break;

      const { metadata, resolve, reject } = queued;
      // Execute without blocking the interval loop
      (async () => {
        try {
          const result = await TopUpService.processTopup(metadata);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      })();
    }
  }, 1000);
}

const helperTopup = (metadata) => {
  return new Promise((resolve, reject) => {
    try {
      console.log('Queueing topup with metadata:', metadata);
      processingQueue.push({ metadata, resolve, reject });
      startSchedulerIfNeeded();
    } catch (error) {
      console.error('Error queueing helperTopup:', error);
      reject(error);
    }
  });
};

module.exports = { helperTopup };