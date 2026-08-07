const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} = require('discord.js');

function createClanModal(prefillName = '') {
  const modal = new ModalBuilder().setCustomId('modal:create_clan').setTitle('🏰 إنشاء كلان جديد');

  const name = new TextInputBuilder()
    .setCustomId('clan_name')
    .setLabel('اسم الكلان')
    .setPlaceholder('مثال: المحاربون')
    .setStyle(TextInputStyle.Short)
    .setMinLength(2)
    .setMaxLength(40)
    .setRequired(true);

  if (prefillName) name.setValue(prefillName);

  const tag = new TextInputBuilder()
    .setCustomId('clan_tag')
    .setLabel('وسم الكلان (اختياري)')
    .setPlaceholder('مثال: WRR')
    .setStyle(TextInputStyle.Short)
    .setMinLength(1)
    .setMaxLength(8)
    .setRequired(false);

  const description = new TextInputBuilder()
    .setCustomId('clan_description')
    .setLabel('وصف الكلان (اختياري)')
    .setPlaceholder('نبذة عن الكلان...')
    .setStyle(TextInputStyle.Paragraph)
    .setMaxLength(500)
    .setRequired(false);

  return modal.addComponents(
    new ActionRowBuilder().addComponents(name),
    new ActionRowBuilder().addComponents(tag),
    new ActionRowBuilder().addComponents(description)
  );
}

function renameClanModal(clan) {
  const modal = new ModalBuilder().setCustomId(`modal:rename_clan:${clan._id}`).setTitle('✏️ تغيير اسم الكلان');

  const name = new TextInputBuilder()
    .setCustomId('clan_name')
    .setLabel('الاسم الجديد')
    .setValue(clan.name)
    .setStyle(TextInputStyle.Short)
    .setMinLength(2)
    .setMaxLength(40)
    .setRequired(true);

  return modal.addComponents(new ActionRowBuilder().addComponents(name));
}

function setLogoModal(clan) {
  const modal = new ModalBuilder().setCustomId(`modal:set_logo:${clan._id}`).setTitle('🖼️ شعار الكلان');

  const logo = new TextInputBuilder()
    .setCustomId('clan_logo')
    .setLabel('رابط الشعار أو إيموجي')
    .setPlaceholder('https://... أو 🏰')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(300)
    .setRequired(true);

  if (clan.logo) logo.setValue(clan.logo);

  return modal.addComponents(new ActionRowBuilder().addComponents(logo));
}

function setColorModal(clan) {
  const modal = new ModalBuilder().setCustomId(`modal:set_color:${clan._id}`).setTitle('🎨 لون الكلان');

  const color = new TextInputBuilder()
    .setCustomId('clan_color')
    .setLabel('اللون (HEX)')
    .setPlaceholder('5865F2')
    .setStyle(TextInputStyle.Short)
    .setMinLength(6)
    .setMaxLength(7)
    .setRequired(true);

  if (clan.color) color.setValue(clan.color);

  return modal.addComponents(new ActionRowBuilder().addComponents(color));
}

module.exports = { createClanModal, renameClanModal, setLogoModal, setColorModal };
