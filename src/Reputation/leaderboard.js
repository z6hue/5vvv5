const { Clan, Settings } = require('../Database');
const Embeds = require('../Embeds');
const logger = require('../Utils/logger');

/**
 * Post or update the reputation leaderboard in the configured channel.
 */
async function publishLeaderboard(client, guildId) {
  const settings = await Settings.getOrCreate(guildId);
  if (!settings.leaderboardChannelId) {
    throw new Error('لم يتم تحديد روم لوحة السمعة.');
  }

  const channel = await client.channels.fetch(settings.leaderboardChannelId).catch(() => null);
  if (!channel) throw new Error('روم لوحة السمعة غير موجود.');

  const clans = await Clan.find({ guildId, active: true });
  const embed = Embeds.reputation.reputationLeaderboard(clans, settings);

  let message;
  if (settings.leaderboardMessageId) {
    message = await channel.messages.fetch(settings.leaderboardMessageId).catch(() => null);
  }

  if (message) {
    await message.edit({ embeds: [embed] });
  } else {
    message = await channel.send({ embeds: [embed] });
    settings.leaderboardMessageId = message.id;
    await settings.save();
  }

  return message;
}

/**
 * Update leaderboard without throwing (fire and forget).
 */
async function updateLeaderboard(client, guildId) {
  try {
    await publishLeaderboard(client, guildId);
  } catch (err) {
    logger.warn(`Failed to update leaderboard: ${err.message}`);
  }
}

module.exports = { publishLeaderboard, updateLeaderboard };
