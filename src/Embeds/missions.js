const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { resolveColor } = require('../Utils/colors');

function missionsPanel(missions, settings) {
  const description = missions
    .slice(0, 10)
    .map((m, i) => {
      const statusIcon = m.status === 'open' ? '🟢' : m.status === 'accepted' ? '🟡' : m.status === 'completed' ? '✅' : '❌';
      return `**${i + 1}.** ${statusIcon} **${m.title}**\n    🎁 ${m.reward} • ⏱️ ${m.duration || 'غير محدد'}`;
    })
    .join('\n\n');

  const embed = new EmbedBuilder()
    .setColor(resolveColor(settings.brandColor))
    .setTitle('🎯 إدارة المهام')
    .setDescription(description || 'لا توجد مهام بعد.')
    .setFooter({ text: settings.footerText })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('missions:create').setLabel('إنشاء مهمة').setEmoji('➕').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('missions:list').setLabel('عرض الكل').setEmoji('📋').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('missions:cancel_select').setLabel('إلغاء مهمة').setEmoji('🗑️').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('dashboard:home').setLabel('الرئيسية').setEmoji('🏠').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row] };
}

function missionEmbed(mission, settings, clan = null) {
  const statusText = {
    open: '🟢 مفتوحة',
    accepted: '🟡 قيد التنفيذ',
    completed: '✅ مكتملة',
    cancelled: '❌ ملغاة',
  };

  const embed = new EmbedBuilder()
    .setColor(resolveColor(settings.brandColor))
    .setTitle(`🎯 ${mission.title}`)
    .setDescription(mission.description)
    .addFields(
      { name: '🎁 الجائزة', value: mission.reward, inline: true },
      { name: '⏱️ المدة', value: mission.duration || 'غير محدد', inline: true },
      { name: '📊 الحالة', value: statusText[mission.status], inline: true }
    )
    .setFooter({ text: settings.footerText })
    .setTimestamp();

  if (clan) {
    embed.addFields({ name: '🏰 الكلان المنفذ', value: `${clan.logo || ''} ${clan.name}`, inline: false });
  }

  const components = [];

  if (mission.status === 'open') {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`mission:accept:${mission._id}`).setLabel('قبول المهمة').setEmoji('✅').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId(`mission:decline:${mission._id}`).setLabel('رفض').setEmoji('❌').setStyle(ButtonStyle.Secondary)
    );
    components.push(row);
  }

  if (mission.status === 'accepted') {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`mission:complete:${mission._id}`).setLabel('إنهاء المهمة').setEmoji('🏆').setStyle(ButtonStyle.Success)
    );
    components.push(row);
  }

  return { embeds: [embed], components };
}

module.exports = { missionsPanel, missionEmbed };
