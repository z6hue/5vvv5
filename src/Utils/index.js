// Pure utilities (no Database dependency) — safe to require eagerly
module.exports = {
  logger: require('./logger'),
  permissions: require('./permissions'),
  rateLimiter: require('./rateLimiter'),
  sessions: require('./sessions'),
  idParser: require('./idParser'),
  colors: require('./colors'),
};

// Database-dependent utilities use lazy getters to break the circular dependency
// Database/connection.js → Utils/logger → Utils/index (this file)
let _actionLogger, _errorHandler, _backup;

Object.defineProperties(module.exports, {
  actionLogger: {
    get() {
      if (!_actionLogger) _actionLogger = require('./actionLogger');
      return _actionLogger;
    },
  },
  errorHandler: {
    get() {
      if (!_errorHandler) _errorHandler = require('./errorHandler');
      return _errorHandler;
    },
  },
  backup: {
    get() {
      if (!_backup) _backup = require('./backup');
      return _backup;
    },
  },
});
