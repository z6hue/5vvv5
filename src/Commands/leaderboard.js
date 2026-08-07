const { SlashCommandBuilder } = require('discord.js');
const { Clan, Settings } = require('../Database');
const Embeds = require('../Embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('عرض ترتيب الكلانات حسب السمعة'),

  async execute(interaction) {
    await interaction.deferReply();
    const settings = await Settings.getOrCreate(interaction.guildId);
    const clans = await Clan.find({ guildId: interaction.guildId, active: true });
    const embed = Embeds.reputation.reputationLeaderboard(clans, settings);
    await interaction.editReply({ embeds: [embed] });
  },
};
