import Queue from 'bull';
import redis from '../config/redis.js';
import { crawlDomain } from './crawler.js';

const crawlQueue = new Queue('domain-crawl', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000
    },
    removeOnComplete: true,
    removeOnFail: false
  }
});

// Process crawl jobs
crawlQueue.process(async (job) => {
  const { domain } = job.data;
  console.log(`Processing crawl for: ${domain}`);

  try {
    await crawlDomain(domain);
    return { success: true, domain };
  } catch (error) {
    console.error(`Crawl failed for ${domain}:`, error.message);
    throw error;
  }
});

// Event handlers
crawlQueue.on('completed', (job, result) => {
  console.log(`✅ Crawl completed for ${result.domain}`);
});

crawlQueue.on('failed', (job, err) => {
  console.error(`❌ Crawl failed for ${job.data.domain}:`, err.message);
});

export async function addToQueue(domain, priority = 0) {
  const job = await crawlQueue.add(
    { domain },
    { priority }
  );
  return job;
}

export async function getQueueStatus() {
  const [waiting, active, completed, failed] = await Promise.all([
    crawlQueue.getWaitingCount(),
    crawlQueue.getActiveCount(),
    crawlQueue.getCompletedCount(),
    crawlQueue.getFailedCount()
  ]);

  return { waiting, active, completed, failed };
}

export default crawlQueue;
