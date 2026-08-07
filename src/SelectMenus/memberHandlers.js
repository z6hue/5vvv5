const Embeds = require('../Embeds');
const { Clan, Member } = require('../Database');
const { buildClanSelect, buildUserSelect } = require('./clanSelect');
const sessions = require('../Utils/sessions');
const { errorEmbed, infoEmbed, successEmbed } = require('../Embeds/common');
const clanService = require('../Clans/clanService');

module.exports = [
  {
    customId: 'members:view_clan',
    async execute(interaction, { settings }) {
      const clan = await Clan.findById(interaction.values[0]);
      if (!clan) return interaction.update({ embeds: [errorEmbed('الكلان غير موجود.')], components: [], ephemeral: true });
      const members = await Member.find({ guildId: interaction.guildId, clanId: clan._id });
      await interaction.update({
        ...Embeds.members.clanMembersList(clan, members, settings),
        ephemeral: true,
      });
    },
  },

  // Transfer flow: select source clan
  {
    customId: 'members:transfer_from',
    async execute(interaction) {
      const fromClan = await Clan.findById(interaction.values[0]);
      if (!fromClan) return interaction.update({ embeds: [errorEmbed('الكلان غير موجود.')], components: [], ephemeral: true });

      if (fromClan.memberIds.length <= 1) {
        return interaction.update({
          embeds: [errorEmbed('لا يوجد أعضاء قابلون للنقل في هذا الكلان.')],
          components: [],
          ephemeral: true,
        });
      }

      sessions.start(interaction.user.id, 'transfer_select_user', fromClan._id.toString());
      const menu = buildUserSelect('members:transfer_user', 'اختر العضو المراد نقله');
      await interaction.update({
        embeds: [infoEmbed('🔄 نقل عضو', `اختر العضو الذي تريد نقله من **${fromClan.name}**:`, {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },

  // Transfer flow: select user
  {
    customId: 'members:transfer_user',
    async execute(interaction) {
      const userId = interaction.values[0];
      const session = sessions.get(interaction.user.id);
      if (!session || session.action !== 'transfer_select_user') {
        return interaction.update({ embeds: [errorEmbed('انتهت الجلسة.')], components: [], ephemeral: true });
      }

      const fromClan = await Clan.findById(session.clanId);
      if (!fromClan) return interaction.update({ embeds: [errorEmbed('الكلان غير موجود.')], components: [], ephemeral: true });

      if (fromClan.leaderId === userId) {
        return interaction.update({ embeds: [errorEmbed('لا يمكن نقل القائد.')], components: [], ephemeral: true });
      }

      if (!fromClan.memberIds.includes(userId)) {
        return interaction.update({ embeds: [errorEmbed('هذا العضو ليس في الكلان المصدر.')], components: [], ephemeral: true });
      }

      const clans = await Clan.find({
        guildId: interaction.guildId,
        active: true,
        _id: { $ne: fromClan._id },
      });
      sessions.start(interaction.user.id, 'transfer_to', JSON.stringify({ fromClanId: fromClan._id.toString(), userId }));
      const menu = buildClanSelect(clans, 'members:transfer_to', 'اختر الكلان الوجهة');
      await interaction.update({
        embeds: [infoEmbed('🔄 نقل عضو', `اختر الكلان الذي تريد نقل <@${userId}> إليه:`, {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },

  // Transfer flow: select destination clan
  {
    customId: 'members:transfer_to',
    async execute(interaction, { settings }) {
      const toClanId = interaction.values[0];
      const session = sessions.get(interaction.user.id);
      if (!session || session.action !== 'transfer_to') {
        return interaction.update({ embeds: [errorEmbed('انتهت الجلسة.')], components: [], ephemeral: true });
      }

      const { fromClanId, userId } = JSON.parse(session.clanId);
      const fromClan = await Clan.findById(fromClanId);
      const toClan = await Clan.findById(toClanId);

      if (!fromClan || !toClan) {
        return interaction.update({ embeds: [errorEmbed('كلان غير موجود.')], components: [], ephemeral: true });
      }

      try {
        await clanService.transferMember(interaction.guild, fromClan, toClan, userId, interaction.user.id);
        sessions.end(interaction.user.id);
        const clans = await Clan.find({ guildId: interaction.guildId, active: true }).sort({ name: 1 });
        await interaction.update({
          ...Embeds.members.membersPanel(clans, settings),
          ephemeral: true,
        });
      } catch (err) {
        await interaction.update({ embeds: [errorEmbed(err.message)], components: [], ephemeral: true });
      }
    },
  },
];
