const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} = require('discord.js');

function brandModal(settings) {
  const modal = new ModalBuilder().setCustomId('modal:brand_settings').setTitle('🎨 اللون والنص');

  const color = new TextInputBuilder()
    .setCustomId('brand_color')
    .setLabel('لون البوت (HEX)')
    .setValue(settings.brandColor || '5865F2')
    .setStyle(TextInputStyle.Short)
    .setMinLength(6)
    .setMaxLength(7)
    .setRequired(true);

  const footer = new TextInputBuilder()
    .setCustomId('brand_footer')
    .setLabel('نص التذييل')
    .setValue(settings.footerText || 'LifeSteal Clan System')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(100)
    .setRequired(false);

  return modal.addComponents(
    new ActionRowBuilder().addComponents(color),
    new ActionRowBuilder().addComponents(footer)
  );
}

module.exports = { brandModal };
