const Embeds = require('../Embeds');
const { Settings } = require('../Database');
const settingsService = require('../Settings/settingsService');
const sessions = require('../Utils/sessions');
const { errorEmbed, infoEmbed, successEmbed } = require('../Embeds/common');
const {
  ChannelSelectMenuBuilder,
  RoleSelectMenuBuilder,
  ActionRowBuilder,
  ChannelType,
} = require('discord.js');

module.exports = [
  // Step 1: admin role selected
  {
    customId: 'settings:role_select',
    async execute(interaction) {
      const roleId = interaction.values[0];
      await settingsService.setAdminRole(interaction.guild, roleId, interaction.user.id);
      const settings = await Settings.getOrCreate(interaction.guildId);
      await interaction.update({
        ...Embeds.settings.settingsPanel(settings),
        ephemeral: true,
      });
    },
  },

  // Step 1: choose which channel to set
  {
    customId: 'settings:channel_type',
    async execute(interaction) {
      const channelType = interaction.values[0];
      sessions.start(interaction.user.id, 'setting_channel', channelType);

      const labels = {
        leaderboard: 'السمعة',
        missions: 'المهام',
        requests: 'الطلبات',
        logs: 'السجلات',
        announcements: 'الإعلانات',
        heartbank: 'بنك القلوب',
        clans: 'الكلانات',
      };

      const menu = new ChannelSelectMenuBuilder()
        .setCustomId('settings:channel_select')
        .setPlaceholder(`اختر روم ${labels[channelType]}`)
        .setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        .setMinValues(1)
        .setMaxValues(1);

      await interaction.update({
        embeds: [infoEmbed(`📺 تعيين روم ${labels[channelType]}`, 'اختر الروم من القائمة:', {})],
        components: [new ActionRowBuilder().addComponents(menu)],
        ephemeral: true,
      });
    },
  },

  // Step 2: channel selected
  {
    customId: 'settings:channel_select',
    async execute(interaction) {
      const session = sessions.get(interaction.user.id);
      if (!session || session.action !== 'setting_channel') {
        return interaction.update({
          embeds: [errorEmbed('انتهت الجلسة. يرجى المحاولة مرة أخرى.')],
          components: [],
          ephemeral: true,
        });
      }

      const channelId = interaction.values[0];
      const channelType = session.clanId; // we stored channelType there
      sessions.end(interaction.user.id);

      await settingsService.setChannel(interaction.guild, channelType, channelId, interaction.user.id);
      const settings = await Settings.getOrCreate(interaction.guildId);
      await interaction.update({
        ...Embeds.settings.settingsPanel(settings),
        ephemeral: true,
      });
    },
  },
];
