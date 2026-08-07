const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { resolveColor } = require('../Utils/colors');

function reputationPanel(clans, settings) {
  const embed = new EmbedBuilder()
    .setColor(resolveColor(settings.brandColor))
    .setTitle('⭐ إدارة السمعة')
    .setDescription('اختر كلاناً لتعديل سمعته، أو انشر لوحة الترتيب.')
    .setFooter({ text: settings.footerText })
    .setTimestamp();

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('rep:select_add').setLabel('زيادة سمعة').setEmoji('⬆️').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('rep:select_remove').setLabel('خصم سمعة').setEmoji('⬇️').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('rep:select_view').setLabel('عرض كلان').setEmoji('🔍').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('rep:publish_board').setLabel('نشر لوحة الترتيب').setEmoji('📊').setStyle(ButtonStyle.Secondary)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('rep:refresh_board').setLabel('تحديث اللوحة الآن').setEmoji('🔄').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('dashboard:home').setLabel('الرئيسية').setEmoji('🏠').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row1, row2] };
}

function reputationLeaderboard(clans, settings) {
  const sorted = [...clans].sort((a, b) => b.reputation - a.reputation || b.level - a.level);
  const medals = ['🥇', '🥈', '🥉'];

  const description = sorted
    .slice(0, 25)
    .map((c, i) => {
      const medal = medals[i] || `**#${i + 1}**`;
      const bar = renderProgressBar(c.reputation % 10, 10);
      return `${medal} ${c.logo || '🏰'} **${c.name}**\n    Lv.${c.level} ${bar} ${c.reputation}/100`;
    })
    .join('\n\n');

  const embed = new EmbedBuilder()
    .setColor(resolveColor(settings.brandColor))
    .setTitle('🏆 لوحة ترتيب السمعة')
    .setDescription(description || 'لا توجد كلانات بعد.')
    .setFooter({ text: `🔄 يتم التحديث تلقائياً • ${settings.footerText}` })
    .setTimestamp();

  return embed;
}

function renderProgressBar(value, max) {
  const filled = Math.round((value / max) * 10);
  return '█'.repeat(filled) + '░'.repeat(10 - filled);
}

module.exports = { reputationPanel, reputationLeaderboard };
