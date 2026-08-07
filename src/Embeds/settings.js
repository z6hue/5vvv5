const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelSelectMenuBuilder,
  RoleSelectMenuBuilder,
  ChannelType,
} = require('discord.js');
const { resolveColor } = require('../Utils/colors');

function settingsPanel(settings) {
  const channelLine = (id) => (id ? `<#${id}>` : '`غير محدد`');
  const roleLine = (id) => (id ? `<@&${id}>` : '`غير محدد`');

  const embed = new EmbedBuilder()
    .setColor(resolveColor(settings.brandColor))
    .setTitle('⚙️ الإعدادات')
    .setDescription('اختر العنصر المراد تعديله من الأسفل. جميع الاختيارات تتم عبر القوائم.')
    .addFields(
      { name: '🛡️ رتبة الإدارة', value: roleLine(settings.adminRoleId), inline: true },
      { name: '📊 روم السمعة', value: channelLine(settings.leaderboardChannelId), inline: true },
      { name: '🎯 روم المهام', value: channelLine(settings.missionsChannelId), inline: true },
      { name: '📥 روم الطلبات', value: channelLine(settings.requestsChannelId), inline: true },
      { name: '📝 روم السجلات', value: channelLine(settings.logsChannelId), inline: true },
      { name: '📢 روم الإعلانات', value: channelLine(settings.announcementsChannelId), inline: true },
      { name: '❤️ روم بنك القلوب', value: channelLine(settings.heartBankChannelId), inline: true },
      { name: '🏰 روم الكلانات', value: channelLine(settings.clansChannelId), inline: true }
    )
    .setFooter({ text: settings.footerText })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('settings:admin_role').setLabel('رتبة الإدارة').setEmoji('🛡️').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('settings:channels').setLabel('الرومات').setEmoji('📺').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('settings:brand').setLabel('اللون والنص').setEmoji('🎨').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('settings:backup').setLabel('نسخة احتياطية').setEmoji('💾').setStyle(ButtonStyle.Success)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('dashboard:home').setLabel('الرئيسية').setEmoji('🏠').setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [row, row2] };
}

function channelSelectMenu() {
  const menu = new ChannelSelectMenuBuilder()
    .setCustomId('settings:channel_select')
    .setPlaceholder('اختر الروم المراد تعيينه...')
    .setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
    .setMinValues(1)
    .setMaxValues(1);

  // Note: which channel to set is tracked via session; we'll use a separate approach
  return new ActionRowBuilder().addComponents(menu);
}

function roleSelectMenu() {
  const menu = new RoleSelectMenuBuilder()
    .setCustomId('settings:role_select')
    .setPlaceholder('اختر رتبة الإدارة...')
    .setMinValues(1)
    .setMaxValues(1);

  return new ActionRowBuilder().addComponents(menu);
}

module.exports = { settingsPanel, channelSelectMenu, roleSelectMenu };
