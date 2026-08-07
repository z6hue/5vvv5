const Embeds = require('../Embeds');
const { Clan } = require('../Database');
const clanService = require('../Clans/clanService');
const { errorEmbed, successEmbed } = require('../Embeds/common');
const { logAction } = require('../Utils/actionLogger');
const { resolveColor } = require('../Utils/colors');

async function ephemeral(interaction, payload) {
  payload.ephemeral = true;
  if (interaction.deferred || interaction.replied) {
    await interaction.editReply(payload);
  } else {
    await interaction.reply(payload);
  }
}

module.exports = [
  // Create clan
  {
    customId: 'modal:create_clan',
    async execute(interaction, { settings }) {
      await interaction.deferReply({ ephemeral: true });

      const name = interaction.fields.getTextInputValue('clan_name').trim();
      const tag = interaction.fields.getTextInputValue('clan_tag')?.trim() || '';

      try {
        const clan = await clanService.createClan(interaction.guild, {
          name,
          tag,
          logo: '',
          color: settings.brandColor,
          leaderId: interaction.user.id,
          moderatorId: interaction.user.id,
        });

        await interaction.editReply({
          embeds: [successEmbed('تم إنشاء الكلان', `تم إنشاء كلان **${clan.name}** بنجاح!\nأنت الآن قائد الكلان 👑`)],
        });
      } catch (err) {
        await interaction.editReply({ embeds: [errorEmbed(err.message)] });
      }
    },
  },

  // Rename clan
  {
    customId: 'modal:rename_clan',
    async execute(interaction, { data, settings }) {
      const clan = await Clan.findById(data[0]);
      if (!clan) return ephemeral(interaction, { embeds: [errorEmbed('الكلان غير موجود.')] });

      const newName = interaction.fields.getTextInputValue('clan_name').trim();
      const oldName = clan.name;

      if (newName === oldName) {
        return ephemeral(interaction, { embeds: [errorEmbed('الاسم الجديد مطابق للقديم.')] });
      }

      clan.name = newName;
      await clan.save();

      // Update Discord role name
      if (clan.roleId) {
        const role = await interaction.guild.roles.fetch(clan.roleId).catch(() => null);
        if (role) {
          await role.setName(clan.tag ? `[${clan.tag}] ${newName}` : newName).catch(() => {});
        }
      }

      await logAction(interaction.guild, {
        action: 'clan_rename',
        moderatorId: interaction.user.id,
        targetType: 'Clan',
        targetId: clan._id,
        targetName: clan.name,
        oldValue: oldName,
        newValue: newName,
      });

      await ephemeral(interaction, Embeds.clans.clanDetail(clan, settings));
    },
  },

  // Set logo
  {
    customId: 'modal:set_logo',
    async execute(interaction, { data, settings }) {
      const clan = await Clan.findById(data[0]);
      if (!clan) return ephemeral(interaction, { embeds: [errorEmbed('الكلان غير موجود.')] });

      const oldLogo = clan.logo;
      const newLogo = interaction.fields.getTextInputValue('clan_logo').trim();
      clan.logo = newLogo;
      await clan.save();

      await logAction(interaction.guild, {
        action: 'clan_logo',
        moderatorId: interaction.user.id,
        targetType: 'Clan',
        targetId: clan._id,
        targetName: clan.name,
        oldValue: oldLogo,
        newValue: newLogo,
      });

      await ephemeral(interaction, Embeds.clans.clanDetail(clan, settings));
    },
  },

  // Set color
  {
    customId: 'modal:set_color',
    async execute(interaction, { data, settings }) {
      const clan = await Clan.findById(data[0]);
      if (!clan) return ephemeral(interaction, { embeds: [errorEmbed('الكلان غير موجود.')] });

      const input = interaction.fields.getTextInputValue('clan_color').replace('#', '').trim();
      if (!/^[0-9A-Fa-f]{6}$/.test(input)) {
        return ephemeral(interaction, { embeds: [errorEmbed('لون غير صالح. استخدم HEX مثل: 5865F2')] });
      }

      const oldColor = clan.color;
      clan.color = input;
      await clan.save();

      // Update Discord role color
      if (clan.roleId) {
        const role = await interaction.guild.roles.fetch(clan.roleId).catch(() => null);
        if (role) {
          await role.setColor(resolveColor(input)).catch(() => {});
        }
      }

      await logAction(interaction.guild, {
        action: 'clan_color',
        moderatorId: interaction.user.id,
        targetType: 'Clan',
        targetId: clan._id,
        targetName: clan.name,
        oldValue: oldColor,
        newValue: input,
      });

      await ephemeral(interaction, Embeds.clans.clanDetail(clan, settings));
    },
  },
];
