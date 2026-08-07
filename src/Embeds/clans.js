const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { resolveColor } = require('../Utils/colors');

function clansPanel(clans, settings, page = 0) {
  const perPage = 5;
  const totalPages = Math.max(1, Math.ceil(clans.length / perPage));
  const pageClans = clans.slice(page * perPage, page * perPage + perPage);

  const embed = new EmbedBuilder()
    .setColor(resolveColor(settings.brandColor))
    .setTitle('🏰 إدارة الكلانات')
    .setDescription(
      pageClans.length === 0
        ? 'لا توجد كلانات مسجلة بعد. اضغط **➕ إنشاء كلان** للبدء.'
        : pageClans
            .map((c, i) => {
              const idx = page * perPage + i + 1;
              return `**${idx}.** ${c.logo || '🏰'} **${c.name}**\n    👑 <@${c.leaderId}> • 👥 ${c.memberIds.length} عضو • ⭐ Lv.${c.level} (${c.reputation}) • ❤️ ${c.hearts}`;
            })
            .join('\n\n')
    )
    .setFooter({ text: `${settings.footerText} • صفحة ${page + 1}/${totalPages}` })
    .setTimestamp();

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('clans:create').setLabel('إنشاء كلان').setEmoji('➕').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('clans:select_view').setLabel('عرض / تعديل').setEmoji('🔍').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('clans:delete_select').setLabel('حذف كلان').setEmoji('🗑️').setStyle(ButtonStyle.Danger)
  );

  const navRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`clans:page:${Math.max(0, page - 1)}`).setLabel('السابق').setEmoji('◀️').setStyle(ButtonStyle.Secondary).setDisabled(page === 0),
    new ButtonBuilder().setCustomId('dashboard:home').setLabel('الرئيسية').setEmoji('🏠').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`clans:page:${Math.min(totalPages - 1, page + 1)}`).setLabel('التالي').setEmoji('▶️').setStyle(ButtonStyle.Secondary).setDisabled(page >= totalPages - 1)
  );

  return { embeds: [embed], components: [row1, navRow] };
}

function clanDetail(clan, settings, isLeader = false) {
  const embed = new EmbedBuilder()
    .setColor(resolveColor(clan.color || settings.brandColor))
    .setTitle(`${clan.logo || '🏰'} ${clan.name}`)
    .addFields(
      { name: '👑 القائد', value: `<@${clan.leaderId}>`, inline: true },
      { name: '⭐ المستوى', value: `${clan.level}`, inline: true },
      { name: '🌟 السمعة', value: `${clan.reputation}/100`, inline: true },
      { name: '❤️ القلوب', value: `${clan.hearts}`, inline: true },
      { name: '🏆 الانتصارات', value: `${clan.wins}`, inline: true },
      { name: '👥 الأعضاء', value: `${clan.memberIds.length}`, inline: true },
      {
        name: '🛡️ النواب',
        value:
          clan.coLeaderIds.length > 0
            ? clan.coLeaderIds.map((id) => `<@${id}>`).join(', ')
            : 'لا يوجد',
        inline: false,
      }
    )
    .setFooter({ text: settings.footerText })
    .setTimestamp();

  if (clan.tag) {
    embed.setDescription(`**الوسم:** \`[${clan.tag}]\``);
  }

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`clans:rename:${clan._id}`).setLabel('تغيير الاسم').setEmoji('✏️').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId(`clans:logo:${clan._id}`).setLabel('الشعار').setEmoji('🖼️').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId(`clans:color:${clan._id}`).setLabel('اللون').setEmoji('🎨').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId(`clans:leader:${clan._id}`).setLabel('تغيير القائد').setEmoji('👑').setStyle(ButtonStyle.Secondary)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`clans:members:${clan._id}`).setLabel('الأعضاء').setEmoji('👥').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`clans:add_member:${clan._id}`).setLabel('إضافة عضو').setEmoji('➕').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(`clans:remove_member:${clan._id}`).setLabel('حذف عضو').setEmoji('➖').setStyle(ButtonStyle.Danger)
  );

  const row3 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('dashboard:clans').setLabel('رجوع').setEmoji('⬅️').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`clans:delete_confirm:${clan._id}`).setLabel('حذف الكلان').setEmoji('🗑️').setStyle(ButtonStyle.Danger)
  );

  return { embeds: [embed], components: [row1, row2, row3] };
}

function deleteConfirmation(clan, settings) {
  const embed = new EmbedBuilder()
    .setColor(0xed4245)
    .setTitle('⚠️ تأكيد حذف الكلان')
    .setDescription(
      `هل أنت متأكد من حذف كلان **${clan.name}**؟\n\n` +
        `سيتم:\n` +
        `• حذف بيانات الكلان نهائياً\n` +
        `• إزالة رتبة الكلان من جميع الأعضاء\n` +
        `• حذف جميع طلبات الانضمام المعلقة\n\n` +
        `**لا يمكن التراجع عن هذه العملية!**`
    )
    .setFooter({ text: settings.footerText });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`clans:delete_yes:${clan._id}`).setLabel('نعم، احذف').setEmoji('✅').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId(`clans:view:${clan._id}`).setLabel('إلغاء').setEmoji('❌').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row] };
}

module.exports = { clansPanel, clanDetail, deleteConfirmation };
