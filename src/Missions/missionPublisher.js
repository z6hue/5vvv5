const { Settings } = require('../Database');
const Embeds = require('../Embeds');
const logger = require('../Utils/logger');

/**
 * Publish a mission embed to the configured missions channel.
 */
async function publishMission(client, guild, mission) {
  const settings = await Settings.getOrCreate(guild.id);
  if (!settings.missionsChannelId) {
    logger.warn('Missions channel not configured.');
    return null;
  }

  const channel = await client.channels.fetch(settings.missionsChannelId).catch(() => null);
  if (!channel) {
    logger.warn('Missions channel not found.');
    return null;
  }

  const payload = Embeds.missions.missionEmbed(mission, settings);
  const message = await channel.send(payload);

  mission.messageId = message.id;
  await mission.save();

  return message;
}

/**
 * Update an existing mission message.
 */
async function updateMissionMessage(client, guild, mission, clan = null) {
  if (!mission.messageId) return;

  const settings = await Settings.getOrCreate(guild.id);
  if (!settings.missionsChannelId) return;

  const channel = await client.channels.fetch(settings.missionsChannelId).catch(() => null);
  if (!channel) return;

  const message = await channel.messages.fetch(mission.messageId).catch(() => null);
  if (!message) return;

  const payload = Embeds.missions.missionEmbed(mission, settings, clan);
  await message.edit(payload);
}

module.exports = { publishMission, updateMissionMessage };
