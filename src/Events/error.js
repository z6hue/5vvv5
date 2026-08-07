const { Events } = require('discord.js');
const logger = require('../Utils/logger');

module.exports = {
  name: Events.Error,
  execute(error) {
    logger.error(`Discord client error: ${error.message}`);
  },
};
