const { Events } = require('discord.js');
const { Settings } = require('../Database');
const logger = require('../Utils/logger');

module.exports = {
  name: Events.GuildCreate,
  async execute(guild) {
    logger.info(`Joined new guild: ${guild.name} (${guild.id})`);
    await Settings.getOrCreate(guild.id);
  },
};
