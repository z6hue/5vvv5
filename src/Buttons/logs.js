const Embeds = require('../Embeds');
const { Log } = require('../Database');
const { ACTION_NAMES } = require('../Utils/actionLogger');
const { errorEmbed, infoEmbed } = require('../Embeds/common');
const {
  StringSelectMenuBuilder,
  ActionRowBuilder,
} = require('discord.js');

module.exports = [
  {
    customId: 'logs:page',
    async execute(interaction, { data, settings }) {
      const filter = data[0] || 'all';
      const page = parseInt(data[1], 10) || 0;
      const allLogs = await Log.find({ guildId: interaction.guildId }).sort({ createdAt: -1 }).limit(500);
      await interaction.update({
        ...Embeds.logs.logsPanel(allLogs, settings, page, filter),
        ephemeral: true,
      });
    },
  },
  {
    customId: 'logs:filter',
    async execute(interaction) {
      const options = [
        { label: 'الكل', value: 'all', emoji: '📋' },
        { label: 'إنشاء كلان', value: 'clan_create', emoji: '🏰' },
        { label: 'حذف كلان', value: 'clan_delete', emoji: '🗑️' },
        { label: 'إضافة عضو', value: 'member_add', emoji: '➕' },
        { label: 'حذف عضو', value: 'member_remove', emoji: '➖' },
        { label: 'نقل عضو', value: 'member_transfer', emoji: '🔄' },
        { label: 'السمعة', value: 'rep_add', emoji: '⭐' },
        { label: 'القلوب', value: 'hearts_add', emoji: '❤️' },
        { label: 'المهام', value: 'mission_create', emoji: '🎯' },
        { label: 'الإعدادات', value: 'settings_change', emoji: '⚙️' },
      ];

      const menu = new StringSelectMenuBuilder()
        .setCustomId('logs:filter_select')
        .setPlaceholder('اختر نوع السجل')
        .addOptions(options);

      await interaction.update({
        embeds: [infoEmbed('🔍 تصفية السجلات', 'اختر نوع العملية:', {})],
        components: [new ActionRowBuilder().addComponents(menu)],
        ephemeral: true,
      });
    },
  },
  {
    customId: 'logs:filter_select',
    async execute(interaction, { settings }) {
      const filter = interaction.values[0];
      const allLogs = await Log.find({ guildId: interaction.guildId }).sort({ createdAt: -1 }).limit(500);
      await interaction.update({
        ...Embeds.logs.logsPanel(allLogs, settings, 0, filter),
        ephemeral: true,
      });
    },
  },
];
