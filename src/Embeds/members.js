const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { resolveColor } = require('../Utils/colors');

function membersPanel(clans, settings) {
  const embed = new EmbedBuilder()
    .setColor(resolveColor(settings.brandColor))
    .setTitle('👥 إدارة الأعضاء')
    .setDescription('اختر كلاناً لعرض أعضائه وإدارتهم، أو استخدم الأزرار أدناه.')
    .setFooter({ text: settings.footerText })
    .setTimestamp();

  if (clans.length === 0) {
    embed.setDescription('⚠️ لا توجد كلانات مسجلة بعد.');
  }

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('members:select_clan').setLabel('اختيار كلان').setEmoji('🏰').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('members:transfer_select').setLabel('نقل عضو').setEmoji('🔄').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('dashboard:home').setLabel('الرئيسية').setEmoji('🏠').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row] };
}

function clanMembersList(clan, members, settings) {
  const memberList = members
    .map((m, i) => {
      const prefix = m.role === 'leader' ? '👑' : m.role === 'coleader' ? '🛡️' : '👤';
      return `**${i + 1}.** ${prefix} <@${m.userId}> • ❤️ ${m.hearts}`;
    })
    .join('\n');

  const embed = new EmbedBuilder()
    .setColor(resolveColor(clan.color || settings.brandColor))
    .setTitle(`👥 أعضاء ${clan.name}`)
    .setDescription(memberList || 'لا يوجد أعضاء.')
    .setFooter({ text: settings.footerText })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`clans:add_member:${clan._id}`).setLabel('إضافة عضو').setEmoji('➕').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(`clans:remove_member:${clan._id}`).setLabel('حذف عضو').setEmoji('➖').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId(`clans:leader:${clan._id}`).setLabel('تغيير القائد').setEmoji('👑').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('dashboard:members').setLabel('رجوع').setEmoji('⬅️').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row] };
}

module.exports = { membersPanel, clanMembersList };
