const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { resolveColor } = require('../Utils/colors');

function statsPanel(clans, settings) {
  const sortedRep = [...clans].sort((a, b) => b.reputation - a.reputation);
  const sortedLevel = [...clans].sort((a, b) => b.level - a.level);
  const sortedMembers = [...clans].sort((a, b) => b.memberIds.length - a.memberIds.length);
  const sortedWins = [...clans].sort((a, b) => b.wins - a.wins);

  const top3 = (arr, formatter) =>
    arr
      .slice(0, 3)
      .map((c, i) => {
        const medal = ['🥇', '🥈', '🥉'][i];
        return `${medal} ${formatter(c)}`;
      })
      .join('\n') || '—';

  const embed = new EmbedBuilder()
    .setColor(resolveColor(settings.brandColor))
    .setTitle('📊 إحصائيات الكلانات')
    .addFields(
      {
        name: '🏆 ترتيب الكلانات',
        value: top3(sortedRep, (c) => `${c.logo || '🏰'} **${c.name}** — ${c.reputation} سمعة`),
        inline: false,
      },
      {
        name: '⭐ أعلى مستوى',
        value: top3(sortedLevel, (c) => `${c.logo || '🏰'} **${c.name}** — Lv.${c.level}`),
        inline: false,
      },
      {
        name: '👥 أكثر أعضاء',
        value: top3(sortedMembers, (c) => `${c.logo || '🏰'} **${c.name}** — ${c.memberIds.length} عضو`),
        inline: false,
      },
      {
        name: '🏅 أكثر انتصارات',
        value: top3(sortedWins, (c) => `${c.logo || '🏰'} **${c.name}** — ${c.wins} فوز`),
        inline: false,
      },
      {
        name: '📈 إجمالي',
        value: `**${clans.length}** كلان • **${clans.reduce((s, c) => s + c.memberIds.length, 0)}** عضو • **${clans.reduce((s, c) => s + c.hearts, 0)}** قلب`,
        inline: false,
      }
    )
    .setFooter({ text: settings.footerText })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('dashboard:stats_refresh').setLabel('تحديث').setEmoji('🔄').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('dashboard:home').setLabel('الرئيسية').setStyle(ButtonStyle.Secondary).setEmoji('🏠')
  );

  return { embeds: [embed], components: [row] };
}

module.exports = { statsPanel };
