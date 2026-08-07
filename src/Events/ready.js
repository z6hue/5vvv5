const { Events, ActivityType } = require('discord.js');
const logger = require('../Utils/logger');

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    logger.success(`🤖 Bot logged in as ${client.user.tag}`);
    logger.info(`Serving ${client.guilds.cache.size} guild(s)`);

    client.user.setActivity('LifeSteal Clans', { type: ActivityType.Watching });
  },
};
