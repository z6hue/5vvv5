const Embeds = require('../Embeds');
const { Clan, Settings, Mission, Log } = require('../Database');

function ephemeral(payload) {
  payload.ephemeral = true;
  return payload;
}

module.exports = [
  {
    customId: 'dashboard:home',
    async execute(interaction, { settings }) {
      await interaction.update(ephemeral(Embeds.dashboard.mainDashboard(settings)));
    },
  },
  {
    customId: 'dashboard:clans',
    async execute(interaction, { settings }) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true }).sort({ name: 1 });
      await interaction.update(ephemeral(Embeds.clans.clansPanel(clans, settings, 0)));
    },
  },
  {
    customId: 'dashboard:members',
    async execute(interaction, { settings }) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true }).sort({ name: 1 });
      await interaction.update(ephemeral(Embeds.members.membersPanel(clans, settings)));
    },
  },
  {
    customId: 'dashboard:reputation',
    async execute(interaction, { settings }) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      await interaction.update(ephemeral(Embeds.reputation.reputationPanel(clans, settings)));
    },
  },
  {
    customId: 'dashboard:hearts',
    async execute(interaction, { settings }) {
      await interaction.update(ephemeral(Embeds.hearts.heartsPanel(settings)));
    },
  },
  {
    customId: 'dashboard:missions',
    async execute(interaction, { settings }) {
      const missions = await Mission.find({ guildId: interaction.guildId }).sort({ createdAt: -1 });
      await interaction.update(ephemeral(Embeds.missions.missionsPanel(missions, settings)));
    },
  },
  {
    customId: 'dashboard:stats',
    async execute(interaction, { settings }) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      await interaction.update(ephemeral(Embeds.stats.statsPanel(clans, settings)));
    },
  },
  {
    customId: 'dashboard:stats_refresh',
    async execute(interaction, { settings }) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      await interaction.update(ephemeral(Embeds.stats.statsPanel(clans, settings)));
    },
  },
  {
    customId: 'dashboard:settings',
    async execute(interaction, { settings }) {
      await interaction.update(ephemeral(Embeds.settings.settingsPanel(settings)));
    },
  },
  {
    customId: 'dashboard:logs',
    async execute(interaction, { settings }) {
      const logs = await Log.find({ guildId: interaction.guildId }).sort({ createdAt: -1 }).limit(200);
      await interaction.update(ephemeral(Embeds.logs.logsPanel(logs, settings, 0, 'all')));
    },
  },
  {
    customId: 'dashboard:refresh',
    async execute(interaction, { settings }) {
      await interaction.update(ephemeral(Embeds.dashboard.mainDashboard(settings)));
    },
  },
  {
    customId: 'dashboard:setup_join',
    async execute(interaction, { settings }) {
      if (!settings.clansChannelId) {
        return interaction.reply({
          content: '⚠️ يرجى تحديد روم الكلانات أولاً من الإعدادات.',
          ephemeral: true,
        });
      }

      const channel = await interaction.guild.channels.fetch(settings.clansChannelId);
      if (!channel) {
        return interaction.reply({ content: '❌ روم الكلانات غير موجود.', ephemeral: true });
      }

      // Delete old panel if exists
      if (settings.joinPanelMessageId) {
        await channel.messages.delete(settings.joinPanelMessageId).catch(() => {});
      }

      const payload = Embeds.join.joinPanelEmbed(settings);
      const msg = await channel.send(payload);

      settings.joinPanelMessageId = msg.id;
      await settings.save();

      await interaction.reply({
        content: `✅ تم نشر لوحة الانضمام في ${channel}`,
        ephemeral: true,
      });
    },
  },
];
