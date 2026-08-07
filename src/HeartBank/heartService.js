const { Clan, HeartTransaction, Member } = require('../Database');
const { logAction } = require('../Utils/actionLogger');
const logger = require('../Utils/logger');

/**
 * Add hearts to a clan (admin action).
 */
async function addHearts(guild, clan, amount, note, moderatorId) {
  const previous = clan.hearts;
  clan.hearts += amount;
  await clan.save();

  await HeartTransaction.create({
    guildId: guild.id,
    type: 'add',
    toClanId: clan._id,
    amount,
    note: note || '',
    balanceAfter: clan.hearts,
  });

  await logAction(guild, {
    action: 'hearts_add',
    moderatorId,
    targetType: 'Clan',
    targetId: clan._id,
    targetName: clan.name,
    oldValue: String(previous),
    newValue: String(clan.hearts),
    details: note || '',
  });

  return clan;
}

/**
 * Remove hearts from a clan (admin action).
 */
async function removeHearts(guild, clan, amount, note, moderatorId) {
  if (clan.hearts < amount) {
    throw new Error(`الكلان يمتلك ${clan.hearts} قلوب فقط.`);
  }

  const previous = clan.hearts;
  clan.hearts -= amount;
  await clan.save();

  await HeartTransaction.create({
    guildId: guild.id,
    type: 'remove',
    fromClanId: clan._id,
    amount,
    note: note || '',
    balanceAfter: clan.hearts,
  });

  await logAction(guild, {
    action: 'hearts_remove',
    moderatorId,
    targetType: 'Clan',
    targetId: clan._id,
    targetName: clan.name,
    oldValue: String(previous),
    newValue: String(clan.hearts),
    details: note || '',
  });

  return clan;
}

/**
 * Donate hearts from a member to their clan.
 */
async function donateHearts(guild, member, clan, amount, note) {
  if (member.hearts < amount) {
    throw new Error(`لديك ${member.hearts} قلوب فقط.`);
  }

  const oldMemberHearts = member.hearts;
  const oldClanHearts = clan.hearts;

  member.hearts -= amount;
  member.totalDonated += amount;
  await member.save();

  clan.hearts += amount;
  await clan.save();

  await HeartTransaction.create({
    guildId: guild.id,
    type: 'donate',
    fromId: member.userId,
    toClanId: clan._id,
    amount,
    note: note || '',
    balanceAfter: clan.hearts,
  });

  await logAction(guild, {
    action: 'hearts_donate',
    moderatorId: member.userId,
    targetType: 'Clan',
    targetId: clan._id,
    targetName: clan.name,
    oldValue: `عضو: ${oldMemberHearts} | كلان: ${oldClanHearts}`,
    newValue: `عضو: ${member.hearts} | كلان: ${clan.hearts}`,
    details: note || '',
  });

  return { member, clan };
}

/**
 * Transfer hearts between two clans.
 */
async function transferHearts(guild, fromClan, toClan, amount, note, moderatorId) {
  if (fromClan.hearts < amount) {
    throw new Error(`الكلان المصدر يمتلك ${fromClan.hearts} قلوب فقط.`);
  }

  const oldFrom = fromClan.hearts;
  const oldTo = toClan.hearts;

  fromClan.hearts -= amount;
  toClan.hearts += amount;
  await fromClan.save();
  await toClan.save();

  await HeartTransaction.create({
    guildId: guild.id,
    type: 'transfer_out',
    fromClanId: fromClan._id,
    toClanId: toClan._id,
    amount,
    note: note || '',
    balanceAfter: fromClan.hearts,
  });

  await logAction(guild, {
    action: 'hearts_transfer',
    moderatorId,
    targetType: 'Clan',
    targetId: fromClan._id,
    targetName: `${fromClan.name} → ${toClan.name}`,
    oldValue: `${fromClan.name}: ${oldFrom} | ${toClan.name}: ${oldTo}`,
    newValue: `${fromClan.name}: ${fromClan.hearts} | ${toClan.name}: ${toClan.hearts}`,
    details: note || '',
  });

  return { fromClan, toClan };
}

/**
 * Get recent transactions for a guild.
 */
async function getTransactionHistory(guildId, limit = 50) {
  return HeartTransaction.find({ guildId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
}

module.exports = {
  addHearts,
  removeHearts,
  donateHearts,
  transferHearts,
  getTransactionHistory,
};
