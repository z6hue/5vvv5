const { Clan, Member, JoinRequest, Settings } = require('../Database');
const { logAction } = require('../Utils/actionLogger');
const logger = require('../Utils/logger');

/**
 * Create a new clan with a Discord role.
 */
async function createClan(guild, { name, tag, logo, color, leaderId, moderatorId }) {
  // Check duplicate
  const existing = await Clan.findOne({
    guildId: guild.id,
    name: { $regex: new RegExp(`^${escapeRegex(name)}$`, 'i') },
    active: true,
  });
  if (existing) {
    throw new Error('يوجد كلان بنفس الاسم بالفعل.');
  }

  // Check leader is not in another clan
  const leaderMember = await Member.findOne({ guildId: guild.id, userId: leaderId });
  if (leaderMember?.clanId) {
    throw new Error('هذا اللاعب منضم إلى كلان آخر بالفعل.');
  }

  // Create Discord role
  const role = await guild.roles.create({
    name: tag ? `[${tag}] ${name}` : name,
    color: color ? parseInt(color.replace('#', ''), 16) : 0x5865f2,
    reason: `Clan created for ${name}`,
  });

  // Assign role to leader
  const leaderDiscord = await guild.members.fetch(leaderId).catch(() => null);
  if (leaderDiscord) {
    await leaderDiscord.roles.add(role).catch((e) => logger.warn(`Failed to add role: ${e.message}`));
  }

  const clan = await Clan.create({
    guildId: guild.id,
    name,
    tag: tag || '',
    logo: logo || '',
    color: color || '5865F2',
    leaderId,
    memberIds: [leaderId],
    roleId: role.id,
  });

  // Update leader member record
  await Member.findOneAndUpdate(
    { guildId: guild.id, userId: leaderId },
    {
      $set: { clanId: clan._id, role: 'leader', joinedAt: new Date() },
      $setOnInsert: { guildId: guild.id, userId: leaderId },
    },
    { upsert: true, new: true }
  );

  await logAction(guild, {
    action: 'clan_create',
    moderatorId,
    targetType: 'Clan',
    targetId: clan._id,
    targetName: clan.name,
    newValue: JSON.stringify({ name, tag, leaderId }, null, 2),
  });

  return clan;
}

/**
 * Delete a clan and clean up associated data.
 */
async function deleteClan(guild, clan, moderatorId) {
  // Remove role from all members
  if (clan.roleId) {
    for (const memberId of clan.memberIds) {
      const m = await guild.members.fetch(memberId).catch(() => null);
      if (m) {
        await m.roles.remove(clan.roleId).catch(() => {});
      }
    }
    await guild.roles.delete(clan.roleId).catch((e) => logger.warn(`Failed to delete role: ${e.message}`));
  }

  // Update all members
  await Member.updateMany(
    { guildId: guild.id, clanId: clan._id },
    { $set: { clanId: null, role: 'member', joinedAt: null } }
  );

  // Delete pending requests
  await JoinRequest.updateMany(
    { guildId: guild.id, clanId: clan._id, status: 'pending' },
    { $set: { status: 'rejected', reviewedBy: moderatorId, reviewedAt: new Date() } }
  );

  clan.active = false;
  await clan.save();

  await logAction(guild, {
    action: 'clan_delete',
    moderatorId,
    targetType: 'Clan',
    targetId: clan._id,
    targetName: clan.name,
  });
}

/**
 * Add a member to a clan.
 */
async function addMember(guild, clan, userId, moderatorId) {
  if (clan.memberIds.includes(userId)) {
    throw new Error('هذا العضو موجود في الكلان بالفعل.');
  }

  const memberRecord = await Member.findOne({ guildId: guild.id, userId });
  if (memberRecord?.clanId) {
    throw new Error('هذا اللاعب منضم إلى كلان آخر.');
  }

  clan.memberIds.push(userId);
  await clan.save();

  await Member.findOneAndUpdate(
    { guildId: guild.id, userId },
    { $set: { clanId: clan._id, role: 'member', joinedAt: new Date() } },
    { upsert: true }
  );

  if (clan.roleId) {
    const discordMember = await guild.members.fetch(userId).catch(() => null);
    if (discordMember) {
      await discordMember.roles.add(clan.roleId).catch(() => {});
    }
  }

  await logAction(guild, {
    action: 'member_add',
    moderatorId,
    targetType: 'Clan',
    targetId: clan._id,
    targetName: clan.name,
    newValue: `<@${userId}>`,
  });
}

/**
 * Remove a member from a clan.
 */
async function removeMember(guild, clan, userId, moderatorId) {
  if (!clan.memberIds.includes(userId)) {
    throw new Error('هذا العضو ليس في الكلان.');
  }

  if (clan.leaderId === userId) {
    throw new Error('لا يمكن حذف القائد. انقل القيادة أولاً.');
  }

  clan.memberIds = clan.memberIds.filter((id) => id !== userId);
  clan.coLeaderIds = clan.coLeaderIds.filter((id) => id !== userId);
  await clan.save();

  await Member.findOneAndUpdate(
    { guildId: guild.id, userId },
    { $set: { clanId: null, role: 'member', joinedAt: null } }
  );

  if (clan.roleId) {
    const discordMember = await guild.members.fetch(userId).catch(() => null);
    if (discordMember) {
      await discordMember.roles.remove(clan.roleId).catch(() => {});
    }
  }

  await logAction(guild, {
    action: 'member_remove',
    moderatorId,
    targetType: 'Clan',
    targetId: clan._id,
    targetName: clan.name,
    oldValue: `<@${userId}>`,
  });
}

/**
 * Transfer a member from one clan to another.
 */
async function transferMember(guild, fromClan, toClan, userId, moderatorId) {
  if (fromClan.leaderId === userId) {
    throw new Error('لا يمكن نقل القائد.');
  }

  await removeMember(guild, fromClan, userId, moderatorId);
  await addMember(guild, toClan, userId, moderatorId);

  await logAction(guild, {
    action: 'member_transfer',
    moderatorId,
    targetType: 'Member',
    targetId: userId,
    oldValue: fromClan.name,
    newValue: toClan.name,
  });
}

/**
 * Change clan leader.
 */
async function changeLeader(guild, clan, newLeaderId, moderatorId) {
  if (!clan.memberIds.includes(newLeaderId)) {
    throw new Error('هذا العضو ليس في الكلان.');
  }

  const oldLeader = clan.leaderId;
  clan.leaderId = newLeaderId;
  clan.coLeaderIds = clan.coLeaderIds.filter((id) => id !== newLeaderId);
  if (!clan.coLeaderIds.includes(oldLeader)) {
    clan.coLeaderIds.push(oldLeader);
  }
  await clan.save();

  await Member.updateOne(
    { guildId: guild.id, userId: oldLeader },
    { $set: { role: 'coleader' } }
  );
  await Member.updateOne(
    { guildId: guild.id, userId: newLeaderId },
    { $set: { role: 'leader' } }
  );

  await logAction(guild, {
    action: 'clan_leader',
    moderatorId,
    targetType: 'Clan',
    targetId: clan._id,
    targetName: clan.name,
    oldValue: `<@${oldLeader}>`,
    newValue: `<@${newLeaderId}>`,
  });
}

function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
  createClan,
  deleteClan,
  addMember,
  removeMember,
  transferMember,
  changeLeader,
};
