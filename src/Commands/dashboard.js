const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { Settings } = require('../Database');
const Embeds = require('../Embeds');
const { hasAdminPermission } = require('../Utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dashboard')
    .setDescription('فتح لوحة تحكم الإدارة')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const settings = await Settings.getOrCreate(interaction.guildId);

    if (!hasAdminPermission(interaction.member, settings)) {
      return interaction.reply({
        content: '🚫 ليس لديك صلاحية لفتح لوحة الإدارة.',
        ephemeral: true,
      });
    }

    const payload = Embeds.dashboard.mainDashboard(settings);
    payload.ephemeral = true;
    await interaction.reply(payload);
  },
};
