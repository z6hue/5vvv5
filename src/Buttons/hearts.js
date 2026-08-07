const Embeds = require('../Embeds');
const Modals = require('../Modals');
const { Clan, HeartTransaction } = require('../Database');
const { buildClanSelect } = require('../SelectMenus/clanSelect');
const heartService = require('../HeartBank/heartService');
const { errorEmbed, infoEmbed } = require('../Embeds/common');
const sessions = require('../Utils/sessions');

module.exports = [
  {
    customId: 'hearts:select_donate',
    async execute(interaction) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      const menu = buildClanSelect(clans, 'hearts:donate_select', 'اختر الكلان للتبرع له');
      if (!menu) return interaction.update({ embeds: [errorEmbed('لا توجد كلانات.')], components: [], ephemeral: true });
      await interaction.update({
        embeds: [infoEmbed('❤️ تبرع بالقلوب', 'اختر الكلان الذي تريد التبرع له:', {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },
  {
    customId: 'hearts:select_add',
    async execute(interaction) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      const menu = buildClanSelect(clans, 'hearts:add_select', 'اختر كلاناً لإضافة قلوب له');
      if (!menu) return interaction.update({ embeds: [errorEmbed('لا توجد كلانات.')], components: [], ephemeral: true });
      await interaction.update({
        embeds: [infoEmbed('💚 إضافة قلوب', 'اختر الكلان:', {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },
  {
    customId: 'hearts:select_remove',
    async execute(interaction) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      const menu = buildClanSelect(clans, 'hearts:remove_select', 'اختر كلاناً لخصم قلوب منه');
      if (!menu) return interaction.update({ embeds: [errorEmbed('لا توجد كلانات.')], components: [], ephemeral: true });
      await interaction.update({
        embeds: [infoEmbed('💔 خصم قلوب', 'اختر الكلان:', {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },
  {
    customId: 'hearts:select_transfer',
    async execute(interaction) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      if (clans.length < 2) {
        return interaction.update({ embeds: [errorEmbed('تحتاج إلى كلانين على الأقل.')], components: [], ephemeral: true });
      }
      sessions.start(interaction.user.id, 'transfer_hearts_from', null);
      const menu = buildClanSelect(clans, 'hearts:transfer_from', 'اختر الكلان المصدر');
      await interaction.update({
        embeds: [infoEmbed('🔁 تحويل قلوب', 'اختر الكلان الذي تريد التحويل منه:', {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },
  {
    customId: 'hearts:history',
    async execute(interaction, { settings }) {
      const transactions = await heartService.getTransactionHistory(interaction.guildId, 50);
      await interaction.update({
        ...Embeds.hearts.heartsHistoryEmbed(transactions, settings, 0),
        ephemeral: true,
      });
    },
  },
  {
    customId: 'hearts:history_page',
    async execute(interaction, { data, settings }) {
      const page = parseInt(data[0], 10) || 0;
      const transactions = await heartService.getTransactionHistory(interaction.guildId, 50);
      await interaction.update({
        ...Embeds.hearts.heartsHistoryEmbed(transactions, settings, page),
        ephemeral: true,
      });
    },
  },
];
