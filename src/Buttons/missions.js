const Embeds = require('../Embeds');
const Modals = require('../Modals');
const { Mission, Clan, Member } = require('../Database');
const missionService = require('../Missions/missionService');
const { updateMissionMessage } = require('../Missions/missionPublisher');
const { buildClanSelect } = require('../SelectMenus/clanSelect');
const { errorEmbed, infoEmbed, successEmbed } = require('../Embeds/common');
const sessions = require('../Utils/sessions');
const { hasAdminPermission, isClanStaff } = require('../Utils/permissions');

module.exports = [
  // Admin: create mission
  {
    customId: 'missions:create',
    async execute(interaction) {
      const modal = Modals.missionModals.createMissionModal();
      await interaction.showModal(modal);
    },
  },
  {
    customId: 'missions:list',
    async execute(interaction, { settings }) {
      const missions = await Mission.find({ guildId: interaction.guildId }).sort({ createdAt: -1 });
      await interaction.update({ ...Embeds.missions.missionsPanel(missions, settings), ephemeral: true });
    },
  },
  {
    customId: 'missions:cancel_select',
    async execute(interaction) {
      const missions = await Mission.find({
        guildId: interaction.guildId,
        status: { $in: ['open', 'accepted'] },
      });
      if (!missions.length) {
        return interaction.update({ embeds: [errorEmbed('لا توجد مهام نشطة.')], components: [], ephemeral: true });
      }

      const options = missions.slice(0, 25).map((m) => ({
        label: m.title,
        description: m.status === 'open' ? 'مفتوحة' : 'قيد التنفيذ',
        value: m._id.toString(),
        emoji: m.status === 'open' ? '🟢' : '🟡',
      }));

      const { StringSelectMenuBuilder, ActionRowBuilder } = require('discord.js');
      const menu = new StringSelectMenuBuilder()
        .setCustomId('missions:cancel_menu')
        .setPlaceholder('اختر مهمة لإلغائها')
        .addOptions(options);

      await interaction.update({
        embeds: [infoEmbed('❌ إلغاء مهمة', 'اختر المهمة:', {})],
        components: [new ActionRowBuilder().addComponents(menu)],
        ephemeral: true,
      });
    },
  },

  // Player: accept mission
  {
    customId: 'mission:accept',
    async execute(interaction, { data }) {
      const mission = await Mission.findById(data[0]);
      if (!mission) return interaction.reply({ embeds: [errorEmbed('المهمة غير موجودة.')], ephemeral: true });

      // Find player's clan
      const member = await Member.findOne({
        guildId: interaction.guildId,
        userId: interaction.user.id,
      }).populate('clanId');

      if (!member?.clanId) {
        return interaction.reply({ embeds: [errorEmbed('يجب أن تكون منضماً إلى كلان لقبول مهمة.')], ephemeral: true });
      }

      try {
        await missionService.acceptMission(interaction.guild, mission, member.clanId, interaction.user.id);
        const updated = await Mission.findById(mission._id);
        await updateMissionMessage(interaction.client, interaction.guild, updated, member.clanId);
        await interaction.reply({
          embeds: [successEmbed('تم قبول المهمة', `قبل كلان **${member.clanId.name}** المهمة: **${mission.title}**\nنتمنى لكم التوفيق! 🎯`)],
          ephemeral: true,
        });
      } catch (err) {
        await interaction.reply({ embeds: [errorEmbed(err.message)], ephemeral: true });
      }
    },
  },

  // Player: decline
  {
    customId: 'mission:decline',
    async execute(interaction) {
      await interaction.reply({
        content: 'تم رفض المهمة.',
        ephemeral: true,
      });
    },
  },

  // Clan staff: complete mission
  {
    customId: 'mission:complete',
    async execute(interaction, { data, settings }) {
      const mission = await Mission.findById(data[0]);
      if (!mission) return interaction.reply({ embeds: [errorEmbed('المهمة غير موجودة.')], ephemeral: true });

      const clan = await Clan.findById(mission.acceptedByClanId);
      const canComplete =
        hasAdminPermission(interaction.member, settings) ||
        (clan && isClanStaff(interaction.member, clan));

      if (!canComplete) {
        return interaction.reply({
          embeds: [errorEmbed('فقط قائد الكلان أو الإدارة يمكنها إنهاء المهمة.')],
          ephemeral: true,
        });
      }

      await interaction.deferReply({ ephemeral: true });
      try {
        const completed = await missionService.completeMission(interaction.guild, mission, interaction.user.id);
        const updatedClan = await Clan.findById(clan._id);
        await updateMissionMessage(interaction.client, interaction.guild, completed, updatedClan);
        await interaction.editReply({
          embeds: [successEmbed('تم إنهاء المهمة', `أنهى كلان **${clan.name}** المهمة بنجاح! 🏆\nحصل الكلان على +1 سمعة.`)],
        });
      } catch (err) {
        await interaction.editReply({ embeds: [errorEmbed(err.message)] });
      }
    },
  },
];
