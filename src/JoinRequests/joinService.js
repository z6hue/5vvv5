const { JoinRequest, Clan, Member, Settings } = require('../Database');
const { logAction } = require('../Utils/actionLogger');
const Embeds = require('../Embeds');
const logger = require('../Utils/logger');

/**
 * Create a join request and post it to the requests channel.
 */
async function createJoinRequest(guild, user, clan, client) {
  // Check if already in a clan
  const member = await Member.findOne({ guildId: guild.id, userId: user.id });
  if (member?.clanId) {
    throw new Error('أنت منضم إلى كلان بالفعل.');
  }

  // Check for existing pending request
  const existing = await JoinRequest.findOne({
    guildId: guild.id,
    userId: user.id,
    clanId: clan._id,
    status: 'pending',
  });
  if (existing) {
    throw new Error('لديك طلب قيد المراجعة لهذا الكلان بالفعل.');
  }

  const settings = await Settings.getOrCreate(guild.id);
  if (!settings.requestsChannelId) {
    throw new Error('لم يتم تحديد روم الطلبات بعد.');
  }

  const channel = await client.channels.fetch(settings.requestsChannelId).catch(() => null);
  if (!channel) throw new Error('روم الطلبات غير موجود.');

  const request = await JoinRequest.create({
    guildId: guild.id,
    userId: user.id,
    clanId: clan._id,
    status: 'pending',
  });

  const payload = Embeds.join.joinRequestEmbed(request, clan, user, settings);
  const message = await channel.send(payload);

  request.messageId = message.id;
  await request.save();

  return request;
}

/**
 * Accept a join request.
 */
async function acceptRequest(guild, request, reviewerId, client) {
  if (request.status !== 'pending') {
    throw new Error('تمت مراجعة هذا الطلب مسبقاً.');
  }

  const clan = await Clan.findById(request.clanId);
  if (!clan) throw new Error('الكلان غير موجود.');

  // Check if user is already in a clan
  const member = await Member.findOne({ guildId: guild.id, userId: request.userId });
  if (member?.clanId) {
    request.status = 'rejected';
    request.reviewedBy = reviewerId;
    request.reviewedAt = new Date();
    await request.save();
    throw new Error('اللاعب انضم إلى كلان آخر في هذه الأثناء.');
  }

  // Add to clan
  clan.memberIds.push(request.userId);
  await clan.save();

  await Member.findOneAndUpdate(
    { guildId: guild.id, userId: request.userId },
    {
      $set: { clanId: clan._id, role: 'member', joinedAt: new Date() },
      $setOnInsert: { guildId: guild.id, userId: request.userId },
    },
    { upsert: true, new: true }
  );

  // Assign role
  if (clan.roleId) {
    const discordMember = await guild.members.fetch(request.userId).catch(() => null);
    if (discordMember) {
      await discordMember.roles.add(clan.roleId).catch(() => {});
    }
  }

  request.status = 'accepted';
  request.reviewedBy = reviewerId;
  request.reviewedAt = new Date();
  await request.save();

  // Update the request message
  await updateRequestMessage(client, guild, request, clan, true);

  // DM the user
  await sendDM(client, request.userId, {
    title: '✅ تم قبول طلبك',
    description: `تم قبولك في كلان **${clan.name}**! مرحباً بك 🏰`,
    color: 0x57f287,
  });

  await logAction(guild, {
    action: 'request_accept',
    moderatorId: reviewerId,
    targetType: 'JoinRequest',
    targetId: request._id,
    targetName: clan.name,
    newValue: `<@${request.userId}>`,
  });

  return request;
}

/**
 * Reject a join request.
 */
async function rejectRequest(guild, request, reviewerId, client) {
  if (request.status !== 'pending') {
    throw new Error('تمت مراجعة هذا الطلب مسبقاً.');
  }

  const clan = await Clan.findById(request.clanId);

  request.status = 'rejected';
  request.reviewedBy = reviewerId;
  request.reviewedAt = new Date();
  await request.save();

  await updateRequestMessage(client, guild, request, clan, false);

  await sendDM(client, request.userId, {
    title: '❌ تم رفض طلبك',
    description: `للأسف تم رفض طلب انضمامك إلى كلان **${clan?.name || ''}**.`,
    color: 0xed4245,
  });

  await logAction(guild, {
    action: 'request_reject',
    moderatorId: reviewerId,
    targetType: 'JoinRequest',
    targetId: request._id,
    targetName: clan?.name || '',
    newValue: `<@${request.userId}>`,
  });

  return request;
}

async function updateRequestMessage(client, guild, request, clan, accepted) {
  if (!request.messageId) return;

  try {
    const settings = await Settings.getOrCreate(guild.id);
    if (!settings.requestsChannelId) return;

    const channel = await client.channels.fetch(settings.requestsChannelId).catch(() => null);
    if (!channel) return;

    const message = await channel.messages.fetch(request.messageId).catch(() => null);
    if (!message) return;

    const { EmbedBuilder } = require('discord.js');
    const { resolveColor } = require('../Utils/colors');
    const user = await client.users.fetch(request.userId).catch(() => null);

    const embed = new EmbedBuilder()
      .setColor(accepted ? 0x57f287 : 0xed4245)
      .setTitle(accepted ? '✅ طلب مقبول' : '❌ طلب مرفوض')
      .setDescription(
        `**العضو:** <@${request.userId}>\n` +
          `**الكلان:** ${clan?.logo || '🏰'} ${clan?.name || ''}\n` +
          `**بواسطة:** <@${request.reviewedBy}>`
      )
      .setFooter({ text: settings.footerText })
      .setTimestamp();

    await message.edit({ embeds: [embed], components: [] });
  } catch (err) {
    logger.warn(`Failed to update request message: ${err.message}`);
  }
}

async function sendDM(client, userId, { title, description, color }) {
  try {
    const user = await client.users.fetch(userId);
    const { EmbedBuilder } = require('discord.js');
    const embed = new EmbedBuilder().setColor(color).setTitle(title).setDescription(description).setTimestamp();
    await user.send({ embeds: [embed] });
  } catch {
    // User has DMs closed
    logger.warn(`Could not DM user ${userId}`);
  }
}

module.exports = { createJoinRequest, acceptRequest, rejectRequest };
