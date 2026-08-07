const Embeds = require('../Embeds');
const { Clan } = require('../Database');
const reputationService = require('../Reputation/reputationService');
const { errorEmbed, successEmbed } = require('../Embeds/common');

module.exports = [
  {
    customId: 'modal:add_rep',
    async execute(interaction, { data }) {
      await interaction.deferReply({ ephemeral: true });
      const clan = await Clan.findById(data[0]);
      if (!clan) return interaction.editReply({ embeds: [errorEmbed('الكلان غير موجود.')] });

      const amount = parseInt(interaction.fields.getTextInputValue('rep_amount'), 10);
      const reason = interaction.fields.getTextInputValue('rep_reason') || '';

      if (isNaN(amount) || amount <= 0) {
        return interaction.editReply({ embeds: [errorEmbed('الرجاء إدخال رقم صحيح موجب.')] });
      }

      await reputationService.addReputation(interaction.guild, clan, amount, reason, interaction.user.id);
      const updated = await Clan.findById(clan._id);
      await interaction.editReply({
        embeds: [successEmbed('تمت زيادة السمعة', `**${clan.name}**: +${amount} ⭐\nالسمعة الآن: ${updated.reputation} (Lv.${updated.level})`)],
      });
    },
  },
  {
    customId: 'modal:remove_rep',
    async execute(interaction, { data }) {
      await interaction.deferReply({ ephemeral: true });
      const clan = await Clan.findById(data[0]);
      if (!clan) return interaction.editReply({ embeds: [errorEmbed('الكلان غير موجود.')] });

      const amount = parseInt(interaction.fields.getTextInputValue('rep_amount'), 10);
      const reason = interaction.fields.getTextInputValue('rep_reason') || '';

      if (isNaN(amount) || amount <= 0) {
        return interaction.editReply({ embeds: [errorEmbed('الرجاء إدخال رقم صحيح موجب.')] });
      }

      await reputationService.removeReputation(interaction.guild, clan, amount, reason, interaction.user.id);
      const updated = await Clan.findById(clan._id);
      await interaction.editReply({
        embeds: [successEmbed('تم خصم السمعة', `**${clan.name}**: -${amount} ⭐\nالسمعة الآن: ${updated.reputation} (Lv.${updated.level})`)],
      });
    },
  },
];
