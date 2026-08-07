const Embeds = require('../Embeds');
const Modals = require('../Modals');
const { Clan } = require('../Database');
const reputationService = require('../Reputation/reputationService');
const { errorEmbed } = require('../Embeds/common');

module.exports = [
  {
    customId: 'rep:add_select',
    async execute(interaction) {
      const clan = await Clan.findById(interaction.values[0]);
      if (!clan) return interaction.update({ embeds: [errorEmbed('الكلان غير موجود.')], components: [], ephemeral: true });
      const modal = Modals.reputationModals.addReputationModal(clan._id);
      await interaction.showModal(modal);
    },
  },
  {
    customId: 'rep:remove_select',
    async execute(interaction) {
      const clan = await Clan.findById(interaction.values[0]);
      if (!clan) return interaction.update({ embeds: [errorEmbed('الكلان غير موجود.')], components: [], ephemeral: true });
      const modal = Modals.reputationModals.removeReputationModal(clan._id);
      await interaction.showModal(modal);
    },
  },
  {
    customId: 'rep:view_select',
    async execute(interaction, { settings }) {
      const clan = await Clan.findById(interaction.values[0]);
      if (!clan) return interaction.update({ embeds: [errorEmbed('الكلان غير موجود.')], components: [], ephemeral: true });
      await interaction.update({ ...Embeds.clans.clanDetail(clan, settings), ephemeral: true });
    },
  },
];
