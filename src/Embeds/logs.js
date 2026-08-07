const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { resolveColor } = require('../Utils/colors');
const { ACTION_NAMES, ACTION_ICONS } = require('../Utils/actionLogger');

function logsPanel(logs, settings, page = 0, filter = 'all') {
  const perPage = 8;
  const filtered = filter === 'all' ? logs : logs.filter((l) => l.action === filter);
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const items = filtered.slice(page * perPage, page * perPage + perPage);

  const description = items
    .map((l) => {
      const time = Math.floor(new Date(l.createdAt).getTime() / 1000);
      const icon = ACTION_ICONS[l.action] || '📋';
      const name = ACTION_NAMES[l.action] || l.action;
      const mod = l.moderatorId ? `<@${l.moderatorId}>` : 'النظام';
      const target = l.targetName ? ` → **${l.targetName}**` : '';
      return `${icon} **${name}**${target}\n👤 ${mod} • 🕐 <t:${time}:R>`;
    })
    .join('\n\n');

  const embed = new EmbedBuilder()
    .setColor(resolveColor(settings.brandColor))
    .setTitle('📝 سجلات النظام')
    .setDescription(description || 'لا توجد سجلات.')
    .setFooter({ text: `${settings.footerText} • صفحة ${page + 1}/${totalPages}` })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`logs:page:${filter}:${Math.max(0, page - 1)}`).setLabel('السابق').setEmoji('◀️').setStyle(ButtonStyle.Secondary).setDisabled(page === 0),
    new ButtonBuilder().setCustomId('logs:filter').setLabel('تصفية').setEmoji('🔍').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId(`logs:page:${filter}:${Math.min(totalPages - 1, page + 1)}`).setLabel('التالي').setEmoji('▶️').setStyle(ButtonStyle.Secondary).setDisabled(page >= totalPages - 1)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('dashboard:home').setLabel('الرئيسية').setEmoji('🏠').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row, row2] };
}

module.exports = { logsPanel };
