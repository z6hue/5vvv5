const { Log, Settings } = require('../Database');
const { EmbedBuilder } = require('discord.js');
const { resolveColor } = require('./colors');
const logger = require('./logger');

const ACTION_ICONS = {
  clan_create: '🏰',
  clan_delete: '🗑️',
  clan_rename: '✏️',
  clan_logo: '🖼️',
  clan_color: '🎨',
  clan_leader: '👑',
  member_add: '➕',
  member_remove: '➖',
  member_transfer: '🔄',
  rep_add: '⭐',
  rep_remove: '📉',
  hearts_donate: '❤️',
  hearts_add: '💚',
  hearts_remove: '💔',
  hearts_transfer: '🔁',
  mission_create: '🎯',
  mission_accept: '✅',
  mission_complete: '🏆',
  mission_cancel: '❌',
  request_accept: '📥',
  request_reject: '🚫',
  settings_change: '⚙️',
  backup: '💾',
  error: '⚠️',
};

const ACTION_NAMES = {
  clan_create: 'إنشاء كلان',
  clan_delete: 'حذف كلان',
  clan_rename: 'تغيير اسم الكلان',
  clan_logo: 'تغيير شعار الكلان',
  clan_color: 'تغيير لون الكلان',
  clan_leader: 'تغيير قائد الكلان',
  member_add: 'إضافة عضو',
  member_remove: 'حذف عضو',
  member_transfer: 'نقل عضو',
  rep_add: 'زيادة سمعة',
  rep_remove: 'خصم سمعة',
  hearts_donate: 'تبرع بالقلوب',
  hearts_add: 'إضافة قلوب',
  hearts_remove: 'خصم قلوب',
  hearts_transfer: 'تحويل قلوب',
  mission_create: 'إنشاء مهمة',
  mission_accept: 'قبول مهمة',
  mission_complete: 'إنهاء مهمة',
  mission_cancel: 'إلغاء مهمة',
  request_accept: 'قبول طلب انضمام',
  request_reject: 'رفض طلب انضمام',
  settings_change: 'تغيير الإعدادات',
  backup: 'نسخ احتياطي',
  error: 'خطأ',
};

async function logAction(guild, data) {
  const {
    action,
    moderatorId = null,
    targetType = null,
    targetId = null,
    targetName = null,
    oldValue = null,
    newValue = null,
    details = '',
  } = data;

  // Save to database
  try {
    await Log.create({
      guildId: guild.id,
      action,
      moderatorId,
      targetType,
      targetId: targetId ? String(targetId) : null,
      targetName,
      oldValue,
      newValue,
      details,
    });
  } catch (err) {
    logger.error(`Failed to save log to DB: ${err.message}`);
  }

  // Send to log channel
  try {
    const settings = await Settings.getOrCreate(guild.id);
    if (!settings.logsChannelId) return;

    const channel = await guild.channels.fetch(settings.logsChannelId).catch(() => null);
    if (!channel || !channel.isTextBased()) return;

    const icon = ACTION_ICONS[action] || '📋';
    const moderator = moderatorId ? `<@${moderatorId}>` : 'النظام';
    const time = Math.floor(Date.now() / 1000);

    const embed = new EmbedBuilder()
      .setColor(resolveColor(settings.brandColor))
      .setTitle(`${icon} ${ACTION_NAMES[action] || action}`)
      .addFields(
        { name: '👤 بواسطة', value: moderator, inline: true },
        { name: '🕐 الوقت', value: `<t:${time}:R>`, inline: true }
      )
      .setFooter({ text: settings.footerText })
      .setTimestamp();

    if (targetName) {
      embed.addFields({ name: '🎯 الهدف', value: String(targetName).slice(0, 1024), inline: true });
    }

    if (oldValue !== null && oldValue !== undefined && oldValue !== '') {
      embed.addFields({
        name: '📤 القيمة القديمة',
        value: `\`\`\`${String(oldValue).slice(0, 1000)}\`\`\``,
      });
    }

    if (newValue !== null && newValue !== undefined && newValue !== '') {
      embed.addFields({
        name: '📥 القيمة الجديدة',
        value: `\`\`\`${String(newValue).slice(0, 1000)}\`\`\``,
      });
    }

    if (details) {
      embed.setDescription(String(details).slice(0, 2000));
    }

    await channel.send({ embeds: [embed] });
  } catch (err) {
    logger.error(`Failed to send log embed: ${err.message}`);
  }
}

module.exports = { logAction, ACTION_NAMES, ACTION_ICONS };
