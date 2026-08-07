const Embeds = require('../Embeds');
const { Clan, JoinRequest } = require('../Database');
const joinService = require('../JoinRequests/joinService');
const { errorEmbed, infoEmbed } = require('../Embeds/common');
const { hasAdminPermission, canReviewRequests } = require('../Utils/permissions');

module.exports = [
  // Player: open join panel (shows clan list)
  {
    customId: 'join:panel',
    async execute(interaction) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      if (!clans.length) {
        return interaction.reply({
          embeds: [errorEmbed('لا توجد كلانات متاحة للانضمام حالياً.')],
          ephemeral: true,
        });
      }

      const menu = Embeds.join.clanSelectMenu(clans);
      await interaction.reply({
        embeds: [infoEmbed('📥 اختر كلاناً', 'اختر الكلان الذي تريد الانضمام إليه من القائمة:', {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },

  // Admin/clan staff: accept request
  {
    customId: 'request:accept',
    async execute(interaction, { data, settings, client }) {
      const request = await JoinRequest.findById(data[0]);
      if (!request) {
        return interaction.reply({ embeds: [errorEmbed('الطلب غير موجود.')], ephemeral: true });
      }

      const clan = await Clan.findById(request.clanId);
      if (!canReviewRequests(interaction.member, clan, settings)) {
        return interaction.reply({
          embeds: [errorEmbed('ليس لديك صلاحية لمراجعة هذا الطلب.')],
          ephemeral: true,
        });
      }

      try {
        await joinService.acceptRequest(interaction.guild, request, interaction.user.id, interaction.client);
        await interaction.reply({
          content: `✅ تم قبول <@${request.userId}> في **${clan.name}**`,
          ephemeral: true,
        });
      } catch (err) {
        await interaction.reply({ embeds: [errorEmbed(err.message)], ephemeral: true });
      }
    },
  },

  // Admin/clan staff: reject request
  {
    customId: 'request:reject',
    async execute(interaction, { data, settings }) {
      const request = await JoinRequest.findById(data[0]);
      if (!request) {
        return interaction.reply({ embeds: [errorEmbed('الطلب غير موجود.')], ephemeral: true });
      }

      const clan = await Clan.findById(request.clanId);
      if (!canReviewRequests(interaction.member, clan, settings)) {
        return interaction.reply({
          embeds: [errorEmbed('ليس لديك صلاحية لمراجعة هذا الطلب.')],
          ephemeral: true,
        });
      }

      try {
        await joinService.rejectRequest(interaction.guild, request, interaction.user.id, interaction.client);
        await interaction.reply({
          content: `❌ تم رفض طلب <@${request.userId}>`,
          ephemeral: true,
        });
      } catch (err) {
        await interaction.reply({ embeds: [errorEmbed(err.message)], ephemeral: true });
      }
    },
  },
];
