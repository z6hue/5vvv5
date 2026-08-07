const { PermissionsBitField } = require('discord.js');
const Embeds = require('../Embeds');
const Modals = require('../Modals');
const { Clan, Member } = require('../Database');
const clanService = require('../Clans/clanService');
const { buildClanSelect, buildUserSelect } = require('../SelectMenus/clanSelect');
const sessions = require('../Utils/sessions');
const { errorEmbed, successEmbed, infoEmbed } = require('../Embeds/common');
const { logAction } = require('../Utils/actionLogger');

function reply(interaction, payload, ephemeral = true) {
  payload.ephemeral = ephemeral;
  return interaction.update(payload).catch(() =>
    interaction.reply(payload)
  );
}

function replyEphemeral(interaction, payload) {
  payload.ephemeral = true;
  if (interaction.deferred || interaction.replied) {
    return interaction.editReply(payload);
  }
  return interaction.reply(payload);
}

module.exports = [
  // Pagination
  {
    customId: 'clans:page',
    async execute(interaction, { data, settings }) {
      const page = parseInt(data[0], 10) || 0;
      const clans = await Clan.find({ guildId: interaction.guildId, active: true }).sort({ name: 1 });
      await interaction.update({ ...Embeds.clans.clansPanel(clans, settings, page), ephemeral: true });
    },
  },

  // Create clan
  {
    customId: 'clans:create',
    async execute(interaction) {
      const modal = Modals.clanModals.createClanModal();
      await interaction.showModal(modal);
    },
  },

  // Select clan to view
  {
    customId: 'clans:select_view',
    async execute(interaction) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      const menu = buildClanSelect(clans, 'clans:view_select', 'اختر كلاناً لعرضه');
      if (!menu) {
        return replyEphemeral(interaction, { embeds: [errorEmbed('لا توجد كلانات.')] });
      }
      await interaction.update({
        embeds: [infoEmbed('🔍 عرض كلان', 'اختر الكلان من القائمة:', {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },

  // Select clan to delete
  {
    customId: 'clans:delete_select',
    async execute(interaction) {
      const clans = await Clan.find({ guildId: interaction.guildId, active: true });
      const menu = buildClanSelect(clans, 'clans:delete_select_menu', 'اختر كلاناً لحذفه');
      if (!menu) {
        return replyEphemeral(interaction, { embeds: [errorEmbed('لا توجد كلانات.')] });
      }
      await interaction.update({
        embeds: [infoEmbed('🗑️ حذف كلان', 'اختر الكلان من القائمة:', {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },

  // View specific clan (from select menu routing)
  {
    customId: 'clans:view',
    async execute(interaction, { data, settings }) {
      const clan = await Clan.findById(data[0]);
      if (!clan) return replyEphemeral(interaction, { embeds: [errorEmbed('الكلان غير موجود.')] });
      await interaction.update({ ...Embeds.clans.clanDetail(clan, settings), ephemeral: true });
    },
  },

  // Delete confirmation
  {
    customId: 'clans:delete_confirm',
    async execute(interaction, { data, settings }) {
      const clan = await Clan.findById(data[0]);
      if (!clan) return replyEphemeral(interaction, { embeds: [errorEmbed('الكلان غير موجود.')] });
      await interaction.update({ ...Embeds.clans.deleteConfirmation(clan, settings), ephemeral: true });
    },
  },

  // Confirm delete
  {
    customId: 'clans:delete_yes',
    async execute(interaction, { data, settings }) {
      const clan = await Clan.findById(data[0]);
      if (!clan) return replyEphemeral(interaction, { embeds: [errorEmbed('الكلان غير موجود.')] });

      await clanService.deleteClan(interaction.guild, clan, interaction.user.id);
      const clans = await Clan.find({ guildId: interaction.guildId, active: true }).sort({ name: 1 });
      await interaction.update({ ...Embeds.clans.clansPanel(clans, settings), ephemeral: true });
    },
  },

  // Rename
  {
    customId: 'clans:rename',
    async execute(interaction, { data }) {
      const clan = await Clan.findById(data[0]);
      if (!clan) return;
      const modal = Modals.clanModals.renameClanModal(clan);
      await interaction.showModal(modal);
    },
  },

  // Logo
  {
    customId: 'clans:logo',
    async execute(interaction, { data }) {
      const clan = await Clan.findById(data[0]);
      if (!clan) return;
      const modal = Modals.clanModals.setLogoModal(clan);
      await interaction.showModal(modal);
    },
  },

  // Color
  {
    customId: 'clans:color',
    async execute(interaction, { data }) {
      const clan = await Clan.findById(data[0]);
      if (!clan) return;
      const modal = Modals.clanModals.setColorModal(clan);
      await interaction.showModal(modal);
    },
  },

  // Change leader
  {
    customId: 'clans:leader',
    async execute(interaction, { data }) {
      const clan = await Clan.findById(data[0]);
      if (!clan) return;
      sessions.start(interaction.user.id, 'change_leader', clan._id.toString());
      const menu = buildUserSelect('clans:leader_select', 'اختر القائد الجديد');
      await interaction.update({
        embeds: [infoEmbed('👑 تغيير القائد', `اختر العضو الذي سيصبح قائداً لـ **${clan.name}**:`, {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },

  // Add member
  {
    customId: 'clans:add_member',
    async execute(interaction, { data }) {
      const clan = await Clan.findById(data[0]);
      if (!clan) return;
      sessions.start(interaction.user.id, 'add_member', clan._id.toString());
      const menu = buildUserSelect('clans:add_member_select', 'اختر العضو لإضافته');
      await interaction.update({
        embeds: [infoEmbed('➕ إضافة عضو', `اختر العضو الذي تريد إضافته إلى **${clan.name}**:`, {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },

  // Remove member
  {
    customId: 'clans:remove_member',
    async execute(interaction, { data }) {
      const clan = await Clan.findById(data[0]);
      if (!clan) return;
      sessions.start(interaction.user.id, 'remove_member', clan._id.toString());
      const menu = buildUserSelect('clans:remove_member_select', 'اختر العضو لحذفه');
      await interaction.update({
        embeds: [infoEmbed('➖ حذف عضو', `اختر العضو الذي تريد حذفه من **${clan.name}**:`, {})],
        components: [menu],
        ephemeral: true,
      });
    },
  },

  // View members
  {
    customId: 'clans:members',
    async execute(interaction, { data, settings }) {
      const clan = await Clan.findById(data[0]);
      if (!clan) return replyEphemeral(interaction, { embeds: [errorEmbed('الكلان غير موجود.')] });
      const members = await Member.find({ guildId: interaction.guildId, clanId: clan._id });
      await interaction.update({
        ...Embeds.members.clanMembersList(clan, members, settings),
        ephemeral: true,
      });
    },
  },
];
