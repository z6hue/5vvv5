const { Clan } = require('../Database');
const joinService = require('../JoinRequests/joinService');
const { errorEmbed, successEmbed } = require('../Embeds/common');

module.exports = [
  {
    customId: 'join:select_clan',
    async execute(interaction) {
      const clan = await Clan.findById(interaction.values[0]);
      if (!clan) {
        return interaction.update({
          embeds: [errorEmbed('الكلان غير موجود.')],
          components: [],
          ephemeral: true,
        });
      }

      try {
        await joinService.createJoinRequest(interaction.guild, interaction.user, clan, interaction.client);
        await interaction.update({
          embeds: [successEmbed('تم إرسال الطلب', `تم إرسال طلب انضمام إلى **${clan.name}** بنجاح!\nسيتم إشعارك عند مراجعة الطلب.`)],
          components: [],
          ephemeral: true,
        });
      } catch (err) {
        await interaction.update({
          embeds: [errorEmbed(err.message)],
          components: [],
          ephemeral: true,
        });
      }
    },
  },
];
