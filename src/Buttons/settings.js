const Embeds = require('../Embeds');
const Modals = require('../Modals');
const { Settings } = require('../Database');
const settingsService = require('../Settings/settingsService');
const sessions = require('../Utils/sessions');
const { errorEmbed, infoEmbed, successEmbed } = require('../Embeds/common');
const { backup } = require('../Utils');
const {
  ChannelSelectMenuBuilder,
  RoleSelectMenuBuilder,
  ActionRowBuilder,
  ChannelType,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');

module.exports = [
  {
    customId: 'settings:admin_role',
    async execute(interaction) {
      const menu = new RoleSelectMenuBuilder()
        .setCustomId('settings:role_select')
        .setPlaceholder('اختر رتبة الإدارة')
        .setMinValues(1)
        .setMaxValues(1);

      await interaction.update({
        embeds: [infoEmbed('🛡️ رتبة الإدارة', 'اختر الرتبة التي ستتحكم بالبوت:', {})],
        components: [new ActionRowBuilder().addComponents(menu)],
        ephemeral: true,
      });
    },
  },

  {
    customId: 'settings:channels',
    async execute(interaction) {
      // Show a select menu to choose which channel to set
      const options = [
        { label: 'روم السمعة', value: 'leaderboard', emoji: '📊' },
        { label: 'روم المهام', value: 'missions', emoji: '🎯' },
        { label: 'روم الطلبات', value: 'requests', emoji: '📥' },
        { label: 'روم السجلات', value: 'logs', emoji: '📝' },
        { label: 'روم الإعلانات', value: 'announcements', emoji: '📢' },
        { label: 'روم بنك القلوب', value: 'heartbank', emoji: '❤️' },
        { label: 'روم الكلانات', value: 'clans', emoji: '🏰' },
      ];

      const menu = new StringSelectMenuBuilder()
        .setCustomId('settings:channel_type')
        .setPlaceholder('اختر الروم المراد تعيينه')
        .addOptions(options);

      await interaction.update({
        embeds: [infoEmbed('📺 إعدادات الرومات', 'اختر نوع الروم من القائمة:', {})],
        components: [new ActionRowBuilder().addComponents(menu)],
        ephemeral: true,
      });
    },
  },

  {
    customId: 'settings:brand',
    async execute(interaction, { settings }) {
      const modal = Modals.settingsModals.brandModal(settings);
      await interaction.showModal(modal);
    },
  },

  {
    customId: 'settings:backup',
    async execute(interaction) {
      await interaction.deferReply({ ephemeral: true });
      try {
        const result = await backup.createBackup(interaction.guildId);
        const { logAction } = require('../Utils/actionLogger');
        await logAction(interaction.guild, {
          action: 'backup',
          moderatorId: interaction.user.id,
          details: `Backup: ${result.filename}`,
        });
        await interaction.editReply({
          embeds: [successEmbed('نسخة احتياطية', `تم إنشاء النسخة الاحتياطية بنجاح.\n📁 \`${result.filename}\``)],
        });
      } catch (err) {
        await interaction.editReply({ embeds: [errorEmbed(err.message)] });
      }
    },
  },
];
