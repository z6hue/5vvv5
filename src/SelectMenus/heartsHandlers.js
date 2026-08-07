const Modals = require('../Modals');
const { Clan } = require('../Database');
const { buildClanSelect } = require('./clanSelect');
const sessions = require('../Utils/sessions');
const { errorEmbed, infoEmbed } = require('../Embeds/common');

module.exports = [
  {
    customId: 'hearts:donate_select',
    async execute(interaction) {
      const clan = await Clan.findById(interaction.values[0]);
      if (!clan) return interaction.update({ embeds: [errorEmbed('الكلان غير موجود.')], components: [], ephemeral: true });
      const modal = Modals.heartsModals.donateHeartsModal(clan._id);
      await interaction.showModal(modal);
    },
  },
  {
    customId: 'hearts:add_select',
    async execute(interaction) {
      const clan = await Clan.findById(interaction.values[0]);
      if (!clan) return interaction.update({ embeds: [errorEmbed('الكلان غير موجود.')], components: [], ephemeral: true });
      const modal = Modals.heartsModals.addHeartsModal(clan._id);
      await interaction.showModal(modal);
    },
  },
  {
    customId: 'hearts:remove_select',
    async execute(interaction) {
      const clan = await Clan.findById(interaction.values[0]);
      if (!clan) return interaction.update({ embeds: [errorEmbed('الكلان غير موجود.')], components: [], ephemeral: true });
      const modal = Modals.heartsModals.removeHeartsModal(clan._id);
      await interaction.showModal(modal);
    },
  },

  // Transfer flow: select source
  {
    customId: 'hearts:transfer_from',
    async execute(interaction) {
      const fromClan = await Clan.findById(interaction.values[0]);
      if (!fromClan) return interaction.update({ embeds: [errorEmbed('الكلان غير موجود.')], components: [], ephemeral: true });

      const clans = await Clan.find({
        guildId: interaction.guildId,
        active: true,
        _id: { $ne: fromClan._id },
      });
      sessions.start(interaction.user.id, 'transfer_hearts_to', fromClan._id.toString());
      const menu = buildClanSelect(clans, 'hearts:transfer_to', 'اختر الكلان الوجهة');
      await interaction.update({
        embeds: [infoEmbed('🔁 تحويل قلوب', `اختر الكلان الذي تريد التحويل إليه من **${fromClan.name}**:`, {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },

  // Transfer flow: select destination -> show modal
  {
    customId: 'hearts:transfer_to',
    async execute(interaction) {
      const toClanId = interaction.values[0];
      const session = sessions.get(interaction.user.id);
      if (!session || session.action !== 'transfer_hearts_to') {
        return interaction.update({ embeds: [errorEmbed('انتهت الجلسة.')], components: [], ephemeral: true });
      }

      const fromClan = await Clan.findById(session.clanId);
      const toClan = await Clan.findById(toClanId);
      if (!fromClan || !toClan) {
        return interaction.update({ embeds: [errorEmbed('كلان غير موجود.')], components: [], ephemeral: true });
      }

      const modal = Modals.heartsModals.transferHeartsModal(fromClan._id, toClan._id);
      await interaction.showModal(modal);
    },
  },
];
