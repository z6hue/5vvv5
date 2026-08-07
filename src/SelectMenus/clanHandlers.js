const Embeds = require('../Embeds');
const { Clan, Member } = require('../Database');
const clanService = require('../Clans/clanService');
const sessions = require('../Utils/sessions');
const { buildUserSelect } = require('./clanSelect');
const { errorEmbed, infoEmbed, successEmbed } = require('../Embeds/common');
const { logAction } = require('../Utils/actionLogger');

async function ephemeralUpdate(interaction, payload) {
  payload.ephemeral = true;
  await interaction.update(payload);
}

module.exports = [
  // View clan from select
  {
    customId: 'clans:view_select',
    async execute(interaction, { settings }) {
      const clanId = interaction.values[0];
      const clan = await Clan.findById(clanId);
      if (!clan) return ephemeralUpdate(interaction, { embeds: [errorEmbed('الكلان غير موجود.')] });
      await ephemeralUpdate(interaction, Embeds.clans.clanDetail(clan, settings));
    },
  },

  // Delete clan from select
  {
    customId: 'clans:delete_select_menu',
    async execute(interaction, { settings }) {
      const clanId = interaction.values[0];
      const clan = await Clan.findById(clanId);
      if (!clan) return ephemeralUpdate(interaction, { embeds: [errorEmbed('الكلان غير موجود.')] });
      await ephemeralUpdate(interaction, Embeds.clans.deleteConfirmation(clan, settings));
    },
  },

  // New leader selected
  {
    customId: 'clans:leader_select',
    async execute(interaction, { settings }) {
      const userId = interaction.values[0];
      const session = sessions.get(interaction.user.id);
      if (!session || session.action !== 'change_leader') {
        return ephemeralUpdate(interaction, {
          embeds: [errorEmbed('انتهت الجلسة. يرجى المحاولة مرة أخرى.')],
        });
      }

      const clan = await Clan.findById(session.clanId);
      if (!clan) return ephemeralUpdate(interaction, { embeds: [errorEmbed('الكلان غير موجود.')] });

      try {
        await clanService.changeLeader(interaction.guild, clan, userId, interaction.user.id);
        const updated = await Clan.findById(clan._id);
        sessions.end(interaction.user.id);
        await ephemeralUpdate(interaction, {
          ...Embeds.clans.clanDetail(updated, settings),
        });
      } catch (err) {
        await ephemeralUpdate(interaction, { embeds: [errorEmbed(err.message)] });
      }
    },
  },

  // Add member select
  {
    customId: 'clans:add_member_select',
    async execute(interaction, { settings }) {
      const userId = interaction.values[0];
      const session = sessions.get(interaction.user.id);
      if (!session || session.action !== 'add_member') {
        return ephemeralUpdate(interaction, {
          embeds: [errorEmbed('انتهت الجلسة.')],
        });
      }

      const clan = await Clan.findById(session.clanId);
      if (!clan) return ephemeralUpdate(interaction, { embeds: [errorEmbed('الكلان غير موجود.')] });

      try {
        await clanService.addMember(interaction.guild, clan, userId, interaction.user.id);
        sessions.end(interaction.user.id);
        const updated = await Clan.findById(clan._id);
        const members = await Member.find({ guildId: interaction.guildId, clanId: clan._id });
        await ephemeralUpdate(interaction, Embeds.members.clanMembersList(updated, members, settings));
      } catch (err) {
        await ephemeralUpdate(interaction, { embeds: [errorEmbed(err.message)] });
      }
    },
  },

  // Remove member select
  {
    customId: 'clans:remove_member_select',
    async execute(interaction, { settings }) {
      const userId = interaction.values[0];
      const session = sessions.get(interaction.user.id);
      if (!session || session.action !== 'remove_member') {
        return ephemeralUpdate(interaction, { embeds: [errorEmbed('انتهت الجلسة.')] });
      }

      const clan = await Clan.findById(session.clanId);
      if (!clan) return ephemeralUpdate(interaction, { embeds: [errorEmbed('الكلان غير موجود.')] });

      try {
        await clanService.removeMember(interaction.guild, clan, userId, interaction.user.id);
        sessions.end(interaction.user.id);
        const updated = await Clan.findById(clan._id);
        const members = await Member.find({ guildId: interaction.guildId, clanId: clan._id });
        await ephemeralUpdate(interaction, Embeds.members.clanMembersList(updated, members, settings));
      } catch (err) {
        await ephemeralUpdate(interaction, { embeds: [errorEmbed(err.message)] });
      }
    },
  },
];
