const Bull = require('bull');
const logger = require('../utils/logger');

const queues = {};

const initializeQueues = async () => {
  try {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    
    // Initialize different queues for different job types
    queues.emailQueue = new Bull('email', redisUrl);
    queues.analyticsQueue = new Bull('analytics', redisUrl);
    queues.matchingQueue = new Bull('matching', redisUrl);
    queues.socialDataQueue = new Bull('social-data', redisUrl);
    
    // Set up queue event handlers
    Object.entries(queues).forEach(([name, queue]) => {
      queue.on('completed', (job) => {
        logger.info(`Job ${job.id} in ${name} completed`);
      });
      
      queue.on('failed', (job, err) => {
        logger.error(`Job ${job.id} in ${name} failed:`, err);
      });
      
      queue.on('stalled', (job) => {
        logger.warn(`Job ${job.id} in ${name} stalled`);
      });
    });
    
    // Make queues globally available
    global.jobQueues = queues;
    
    logger.info('Job queues initialized successfully');
    return queues;
  } catch (error) {
    logger.error('Failed to initialize queues:', error);
    throw error;
  }
};

const getQueue = (queueName) => {
  if (!queues[queueName]) {
    throw new Error(`Queue ${queueName} not found`);
  }
  return queues[queueName];
};

module.exports = {
  initializeQueues,
  getQueue
};