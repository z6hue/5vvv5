const Embeds = require('../Embeds');
const { Settings } = require('../Database');
const settingsService = require('../Settings/settingsService');
const { errorEmbed } = require('../Embeds/common');

module.exports = [
  {
    customId: 'modal:brand_settings',
    async execute(interaction) {
      const color = interaction.fields.getTextInputValue('brand_color').replace('#', '').trim();
      const footerText = interaction.fields.getTextInputValue('brand_footer').trim() || 'LifeSteal Clan System';

      if (!/^[0-9A-Fa-f]{6}$/.test(color)) {
        return interaction.reply({
          embeds: [errorEmbed('لون غير صالح. استخدم HEX مثل: 5865F2')],
          ephemeral: true,
        });
      }

      await settingsService.setBrand(interaction.guild, color, footerText, interaction.user.id);
      const settings = await Settings.getOrCreate(interaction.guildId);
      await interaction.update({
        ...Embeds.settings.settingsPanel(settings),
        ephemeral: true,
      });
    },
  },
];
