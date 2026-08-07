const { Clan, ReputationLog } = require('../Database');
const { logAction } = require('../Utils/actionLogger');
const leaderboard = require('./leaderboard');

/**
 * Add reputation to a clan.
 */
async function addReputation(guild, clan, amount, reason, moderatorId) {
  const previousValue = clan.reputation;
  clan.reputation = Math.min(100, clan.reputation + amount);
  clan.recalculateLevel();
  await clan.save();

  await ReputationLog.create({
    guildId: guild.id,
    clanId: clan._id,
    amount,
    reason: reason || '',
    moderatorId,
    previousValue,
    newValue: clan.reputation,
  });

  await logAction(guild, {
    action: 'rep_add',
    moderatorId,
    targetType: 'Clan',
    targetId: clan._id,
    targetName: clan.name,
    oldValue: String(previousValue),
    newValue: String(clan.reputation),
    details: reason || '',
  });

  await leaderboard.updateLeaderboard(guild.client, guild.id).catch(() => {});

  return clan;
}

/**
 * Remove reputation from a clan.
 */
async function removeReputation(guild, clan, amount, reason, moderatorId) {
  const previousValue = clan.reputation;
  clan.reputation = Math.max(0, clan.reputation - amount);
  clan.recalculateLevel();
  await clan.save();

  await ReputationLog.create({
    guildId: guild.id,
    clanId: clan._id,
    amount: -amount,
    reason: reason || '',
    moderatorId,
    previousValue,
    newValue: clan.reputation,
  });

  await logAction(guild, {
    action: 'rep_remove',
    moderatorId,
    targetType: 'Clan',
    targetId: clan._id,
    targetName: clan.name,
    oldValue: String(previousValue),
    newValue: String(clan.reputation),
    details: reason || '',
  });

  await leaderboard.updateLeaderboard(guild.client, guild.id).catch(() => {});

  return clan;
}

module.exports = { addReputation, removeReputation };
