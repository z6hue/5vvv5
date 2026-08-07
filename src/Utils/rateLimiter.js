const logger = require('./logger');

class RateLimiter {
  constructor(maxRequests = 8, windowMs = 10000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.map = new Map();

    // Clean up expired entries every 60 seconds
    setInterval(() => this.cleanup(), 60_000).unref();
  }

  check(userId) {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    if (!this.map.has(userId)) {
      this.map.set(userId, [now]);
      return true;
    }

    const timestamps = this.map.get(userId).filter((t) => t > windowStart);

    if (timestamps.length >= this.maxRequests) {
      logger.warn(`Rate limit hit for user ${userId}`);
      return false;
    }

    timestamps.push(now);
    this.map.set(userId, timestamps);
    return true;
  }

  cleanup() {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    for (const [userId, timestamps] of this.map.entries()) {
      const valid = timestamps.filter((t) => t > windowStart);
      if (valid.length === 0) {
        this.map.delete(userId);
      } else {
        this.map.set(userId, valid);
      }
    }
  }
}

const maxRequests = parseInt(process.env.RATE_LIMIT_MAX, 10) || 8;
const windowSeconds = parseInt(process.env.RATE_LIMIT_WINDOW, 10) || 10;

module.exports = new RateLimiter(maxRequests, windowSeconds * 1000);
