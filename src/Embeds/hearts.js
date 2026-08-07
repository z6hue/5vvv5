const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { resolveColor } = require('../Utils/colors');

function heartsPanel(settings) {
  const embed = new EmbedBuilder()
    .setColor(0xed4245)
    .setTitle('❤️ بنك القلوب')
    .setDescription('إدارة قلوب الكلانات. اختر العملية المطلوبة:')
    .setFooter({ text: settings.footerText })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('hearts:select_donate').setLabel('تبرع بالقلوب').setEmoji('❤️').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('hearts:select_add').setLabel('إضافة قلوب').setEmoji('💚').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('hearts:select_remove').setLabel('خصم قلوب').setEmoji('💔').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('hearts:select_transfer').setLabel('تحويل قلوب').setEmoji('🔁').setStyle(ButtonStyle.Primary)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('hearts:history').setLabel('السجل').setEmoji('📜').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('dashboard:home').setLabel('الرئيسية').setEmoji('🏠').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row, row2] };
}

function heartsHistoryEmbed(transactions, settings, page = 0) {
  const perPage = 8;
  const totalPages = Math.max(1, Math.ceil(transactions.length / perPage));
  const items = transactions.slice(page * perPage, page * perPage + perPage);

  const typeIcons = {
    donate: '❤️ تبرع',
    add: '💚 إضافة',
    remove: '💔 خصم',
    transfer_in: '🔁 وارد',
    transfer_out: '🔁 صادر',
    mission_reward: '🎯 مكافأة',
  };

  const description = items
    .map((t) => {
      const time = Math.floor(new Date(t.createdAt).getTime() / 1000);
      const from = t.fromId ? `<@${t.fromId}>` : t.fromClanId ? 'كلان' : '—';
      const to = t.toId ? `<@${t.toId}>` : t.toClanId ? 'كلان' : '—';
      return `**${typeIcons[t.type] || t.type}** • \`${t.amount}\` ❤️\n👤 من: ${from} → إلى: ${to}\n🕐 <t:${time}:R>${t.note ? `\n📝 ${t.note}` : ''}`;
    })
    .join('\n\n');

  const embed = new EmbedBuilder()
    .setColor(0xed4245)
    .setTitle('📜 سجل عمليات القلوب')
    .setDescription(description || 'لا توجد عمليات بعد.')
    .setFooter({ text: `${settings.footerText} • صفحة ${page + 1}/${totalPages}` })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`hearts:history:${Math.max(0, page - 1)}`).setLabel('السابق').setEmoji('◀️').setStyle(ButtonStyle.Secondary).setDisabled(page === 0),
    new ButtonBuilder().setCustomId('dashboard:hearts').setLabel('رجوع').setEmoji('⬅️').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`hearts:history:${Math.min(totalPages - 1, page + 1)}`).setLabel('التالي').setEmoji('▶️').setStyle(ButtonStyle.Secondary).setDisabled(page >= totalPages - 1)
  );

  return { embeds: [embed], components: [row] };
}

module.exports = { heartsPanel, heartsHistoryEmbed };
