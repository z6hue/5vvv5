const Embeds = require('../Embeds');
const { Clan, Member } = require('../Database');
const { buildClanSelect, buildUserSelect } = require('../SelectMenus/clanSelect');
const sessions = require('../Utils/sessions');
const { errorEmbed, infoEmbed } = require('../Embeds/common');
const clanService = require('../Clans/clanService');

module.exports = [
  {
    customId: 'members:select_clan',
    async execute(interaction) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      const menu = buildClanSelect(clans, 'members:view_clan', 'اختر كلاناً لعرض أعضائه');
      if (!menu) {
        return interaction.update({
          embeds: [errorEmbed('لا توجد كلانات.')],
          components: [],
          ephemeral: true,
        });
      }
      await interaction.update({
        embeds: [infoEmbed('👥 عرض الأعضاء', 'اختر كلاناً من القائمة:', {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },
  {
    customId: 'members:transfer_select',
    async execute(interaction) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      if (clans.length < 2) {
        return interaction.update({
          embeds: [errorEmbed('تحتاج إلى كلانين على الأقل لنقل عضو.')],
          components: [],
          ephemeral: true,
        });
      }
      sessions.start(interaction.user.id, 'transfer_from', null);
      const menu = buildClanSelect(clans, 'members:transfer_from', 'اختر الكلان المصدر');
      await interaction.update({
        embeds: [infoEmbed('🔄 نقل عضو', 'اختر الكلان الذي تريد نقل العضو منه:', {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },
];
