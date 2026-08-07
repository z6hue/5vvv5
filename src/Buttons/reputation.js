const Embeds = require('../Embeds');
const Modals = require('../Modals');
const { Clan } = require('../Database');
const { buildClanSelect } = require('../SelectMenus/clanSelect');
const reputationService = require('../Reputation/reputationService');
const leaderboard = require('../Reputation/leaderboard');
const { errorEmbed, infoEmbed } = require('../Embeds/common');
const sessions = require('../Utils/sessions');

module.exports = [
  {
    customId: 'rep:select_add',
    async execute(interaction) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      const menu = buildClanSelect(clans, 'rep:add_select', 'اختر كلاناً لزيادة سمعته');
      if (!menu) return interaction.update({ embeds: [errorEmbed('لا توجد كلانات.')], components: [], ephemeral: true });
      await interaction.update({
        embeds: [infoEmbed('⭐ زيادة سمعة', 'اختر الكلان:', {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },
  {
    customId: 'rep:select_remove',
    async execute(interaction) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      const menu = buildClanSelect(clans, 'rep:remove_select', 'اختر كلاناً لخصم سمعته');
      if (!menu) return interaction.update({ embeds: [errorEmbed('لا توجد كلانات.')], components: [], ephemeral: true });
      await interaction.update({
        embeds: [infoEmbed('📉 خصم سمعة', 'اختر الكلان:', {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },
  {
    customId: 'rep:select_view',
    async execute(interaction, { settings }) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      const menu = buildClanSelect(clans, 'rep:view_select', 'اختر كلاناً لعرض سمعته');
      if (!menu) return interaction.update({ embeds: [errorEmbed('لا توجد كلانات.')], components: [], ephemeral: true });
      await interaction.update({
        embeds: [infoEmbed('🔍 عرض سمعة', 'اختر الكلان:', {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },
  {
    customId: 'rep:publish_board',
    async execute(interaction, { client }) {
      await interaction.deferReply({ ephemeral: true });
      try {
        await leaderboard.publishLeaderboard(client, interaction.guildId);
        await interaction.editReply({ content: '✅ تم نشر/تحديث لوحة الترتيب.' });
      } catch (err) {
        await interaction.editReply({ embeds: [errorEmbed(err.message)] });
      }
    },
  },
  {
    customId: 'rep:refresh_board',
    async execute(interaction, { client }) {
      await interaction.deferReply({ ephemeral: true });
      await leaderboard.updateLeaderboard(client, interaction.guildId);
      await interaction.editReply({ content: '🔄 تم تحديث لوحة الترتيب.' });
    },
  },
];
