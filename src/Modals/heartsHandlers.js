const { Clan, Member } = require('../Database');
const heartService = require('../HeartBank/heartService');
const { errorEmbed, successEmbed } = require('../Embeds/common');

module.exports = [
  {
    customId: 'modal:donate_hearts',
    async execute(interaction, { data }) {
      await interaction.deferReply({ ephemeral: true });
      const clan = await Clan.findById(data[0]);
      if (!clan) return interaction.editReply({ embeds: [errorEmbed('الكلان غير موجود.')] });

      const amount = parseInt(interaction.fields.getTextInputValue('hearts_amount'), 10);
      const note = interaction.fields.getTextInputValue('hearts_note') || '';

      if (isNaN(amount) || amount <= 0) {
        return interaction.editReply({ embeds: [errorEmbed('الرجاء إدخال رقم صحيح موجب.')] });
      }

      let member = await Member.findOne({ guildId: interaction.guildId, userId: interaction.user.id });
      if (!member) {
        member = await Member.create({
          guildId: interaction.guildId,
          userId: interaction.user.id,
          hearts: 0,
        });
      }

      try {
        const result = await heartService.donateHearts(interaction.guild, member, clan, amount, note);
        await interaction.editReply({
          embeds: [
            successEmbed(
              'تم التبرع',
              `تبرعت بـ **${amount}** ❤️ إلى **${clan.name}**\nقلوبك المتبقية: **${result.member.hearts}**\nقلوب الكلان: **${result.clan.hearts}**`
            ),
          ],
        });
      } catch (err) {
        await interaction.editReply({ embeds: [errorEmbed(err.message)] });
      }
    },
  },

  {
    customId: 'modal:add_hearts',
    async execute(interaction, { data }) {
      await interaction.deferReply({ ephemeral: true });
      const clan = await Clan.findById(data[0]);
      if (!clan) return interaction.editReply({ embeds: [errorEmbed('الكلان غير موجود.')] });

      const amount = parseInt(interaction.fields.getTextInputValue('hearts_amount'), 10);
      const note = interaction.fields.getTextInputValue('hearts_note') || '';

      if (isNaN(amount) || amount <= 0) {
        return interaction.editReply({ embeds: [errorEmbed('الرجاء إدخال رقم صحيح موجب.')] });
      }

      await heartService.addHearts(interaction.guild, clan, amount, note, interaction.user.id);
      const updated = await Clan.findById(clan._id);
      await interaction.editReply({
        embeds: [successEmbed('تمت الإضافة', `تمت إضافة **${amount}** ❤️ إلى **${clan.name}**\nالرصيد: **${updated.hearts}**`)],
      });
    },
  },

  {
    customId: 'modal:remove_hearts',
    async execute(interaction, { data }) {
      await interaction.deferReply({ ephemeral: true });
      const clan = await Clan.findById(data[0]);
      if (!clan) return interaction.editReply({ embeds: [errorEmbed('الكلان غير موجود.')] });

      const amount = parseInt(interaction.fields.getTextInputValue('hearts_amount'), 10);
      const note = interaction.fields.getTextInputValue('hearts_note') || '';

      if (isNaN(amount) || amount <= 0) {
        return interaction.editReply({ embeds: [errorEmbed('الرجاء إدخال رقم صحيح موجب.')] });
      }

      try {
        await heartService.removeHearts(interaction.guild, clan, amount, note, interaction.user.id);
        const updated = await Clan.findById(clan._id);
        await interaction.editReply({
          embeds: [successEmbed('تم الخصم', `تم خصم **${amount}** ❤️ من **${clan.name}**\nالرصيد: **${updated.hearts}**`)],
        });
      } catch (err) {
        await interaction.editReply({ embeds: [errorEmbed(err.message)] });
      }
    },
  },

  {
    customId: 'modal:transfer_hearts',
    async execute(interaction, { data }) {
      await interaction.deferReply({ ephemeral: true });
      const [fromClanId, toClanId] = data;
      const fromClan = await Clan.findById(fromClanId);
      const toClan = await Clan.findById(toClanId);

      if (!fromClan || !toClan) {
        return interaction.editReply({ embeds: [errorEmbed('كلان غير موجود.')] });
      }

      const amount = parseInt(interaction.fields.getTextInputValue('hearts_amount'), 10);
      const note = interaction.fields.getTextInputValue('hearts_note') || '';

      if (isNaN(amount) || amount <= 0) {
        return interaction.editReply({ embeds: [errorEmbed('الرجاء إدخال رقم صحيح موجب.')] });
      }

      try {
        const result = await heartService.transferHearts(
          interaction.guild,
          fromClan,
          toClan,
          amount,
          note,
          interaction.user.id
        );
        sessions_end(interaction);
        await interaction.editReply({
          embeds: [
            successEmbed(
              'تم التحويل',
              `تم تحويل **${amount}** ❤️ من **${fromClan.name}** إلى **${toClan.name}**\n` +
                `${fromClan.name}: **${result.fromClan.hearts}** | ${toClan.name}: **${result.toClan.hearts}**`
            ),
          ],
        });
      } catch (err) {
        await interaction.editReply({ embeds: [errorEmbed(err.message)] });
      }
    },
  },
];

function sessions_end(interaction) {
  try {
    require('../Utils/sessions').end(interaction.user.id);
  } catch {}
}
