const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
} = require('discord.js');
const { resolveColor } = require('../Utils/colors');

function joinPanelEmbed(settings) {
  const embed = new EmbedBuilder()
    .setColor(resolveColor(settings.brandColor))
    .setTitle('📥 الانضمام إلى كلان')
    .setDescription(
      'اضغط على الزر أدناه لتصفح الكلانات المتاحة وإرسال طلب انضمام.\n\n' +
        'سيتم مراجعة طلبك من قبل قائد الكلان.'
    )
    .setFooter({ text: settings.footerText })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('join:panel').setLabel('انضم إلى كلان').setEmoji('📥').setStyle(ButtonStyle.Success)
  );

  return { embeds: [embed], components: [row] };
}

function clanSelectMenu(clans) {
  const options = clans.slice(0, 25).map((c) => ({
    label: c.name,
    description: `القائد: ${c.leaderId} • الأعضاء: ${c.memberIds.length} • Lv.${c.level}`,
    value: c._id.toString(),
    emoji: c.logo || '🏰',
  }));

  const menu = new StringSelectMenuBuilder()
    .setCustomId('join:select_clan')
    .setPlaceholder('اختر الكلان الذي تريد الانضمام إليه...')
    .setMinValues(1)
    .setMaxValues(1)
    .addOptions(options);

  return new ActionRowBuilder().addComponents(menu);
}

function joinRequestEmbed(request, clan, user, settings) {
  const embed = new EmbedBuilder()
    .setColor(resolveColor(settings.brandColor))
    .setTitle('📥 طلب انضمام جديد')
    .setDescription(
      `**العضو:** <@${user.id}> (\`${user.tag}\`)\n` +
        `**الكلان:** ${clan.logo || '🏰'} ${clan.name}\n` +
        `**الحساب:** <@${user.id}>\n\n` +
        `**تاريخ الطلب:** <t:${Math.floor(Date.now() / 1000)}:R>`
    )
    .setFooter({ text: settings.footerText })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`request:accept:${request._id}`).setLabel('قبول').setEmoji('✅').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(`request:reject:${request._id}`).setLabel('رفض').setEmoji('❌').setStyle(ButtonStyle.Danger)
  );

  return { embeds: [embed], components: [row] };
}

module.exports = { joinPanelEmbed, clanSelectMenu, joinRequestEmbed };
