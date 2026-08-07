const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(process.cwd(), 'logs');

function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

function timestamp() {
  return new Date().toISOString();
}

function formatMessage(level, message) {
  return `[${timestamp()}] [${level.toUpperCase()}] ${message}`;
}

function writeToFile(level, message) {
  try {
    ensureLogDir();
    const file = path.join(LOG_DIR, `${level}.log`);
    fs.appendFileSync(file, formatMessage(level, message) + '\n');
  } catch {
    // Silently fail if logs can't be written
  }
}

module.exports = {
  info(message) {
    const formatted = formatMessage('info', message);
    console.log(`\x1b[36m${formatted}\x1b[0m`);
    writeToFile('info', message);
  },

  success(message) {
    const formatted = formatMessage('info', message);
    console.log(`\x1b[32m${formatted}\x1b[0m`);
    writeToFile('info', message);
  },

  warn(message) {
    const formatted = formatMessage('warn', message);
    console.warn(`\x1b[33m${formatted}\x1b[0m`);
    writeToFile('warn', message);
  },

  error(message) {
    const formatted = formatMessage('error', message);
    console.error(`\x1b[31m${formatted}\x1b[0m`);
    writeToFile('error', message);
  },

  debug(message) {
    if (process.env.NODE_ENV === 'development') {
      const formatted = formatMessage('debug', message);
      console.debug(`\x1b[90m${formatted}\x1b[0m`);
    }
  },
};
