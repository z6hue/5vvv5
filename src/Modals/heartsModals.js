const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} = require('discord.js');

function donateHeartsModal(clanId) {
  const modal = new ModalBuilder()
    .setCustomId(`modal:donate_hearts:${clanId}`)
    .setTitle('❤️ تبرع بالقلوب');

  const amount = new TextInputBuilder()
    .setCustomId('hearts_amount')
    .setLabel('عدد القلوب')
    .setPlaceholder('مثال: 5')
    .setStyle(TextInputStyle.Short)
    .setMinLength(1)
    .setMaxLength(5)
    .setRequired(true);

  const note = new TextInputBuilder()
    .setCustomId('hearts_note')
    .setLabel('ملاحظة (اختياري)')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(100)
    .setRequired(false);

  return modal.addComponents(
    new ActionRowBuilder().addComponents(amount),
    new ActionRowBuilder().addComponents(note)
  );
}

function addHeartsModal(clanId) {
  const modal = new ModalBuilder()
    .setCustomId(`modal:add_hearts:${clanId}`)
    .setTitle('💚 إضافة قلوب للكلان');

  const amount = new TextInputBuilder()
    .setCustomId('hearts_amount')
    .setLabel('عدد القلوب')
    .setPlaceholder('مثال: 10')
    .setStyle(TextInputStyle.Short)
    .setMinLength(1)
    .setMaxLength(5)
    .setRequired(true);

  const note = new TextInputBuilder()
    .setCustomId('hearts_note')
    .setLabel('السبب')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(100)
    .setRequired(false);

  return modal.addComponents(
    new ActionRowBuilder().addComponents(amount),
    new ActionRowBuilder().addComponents(note)
  );
}

function removeHeartsModal(clanId) {
  const modal = new ModalBuilder()
    .setCustomId(`modal:remove_hearts:${clanId}`)
    .setTitle('💔 خصم قلوب من الكلان');

  const amount = new TextInputBuilder()
    .setCustomId('hearts_amount')
    .setLabel('عدد القلوب')
    .setPlaceholder('مثال: 3')
    .setStyle(TextInputStyle.Short)
    .setMinLength(1)
    .setMaxLength(5)
    .setRequired(true);

  const note = new TextInputBuilder()
    .setCustomId('hearts_note')
    .setLabel('السبب')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(100)
    .setRequired(false);

  return modal.addComponents(
    new ActionRowBuilder().addComponents(amount),
    new ActionRowBuilder().addComponents(note)
  );
}

function transferHeartsModal(fromClanId, toClanId) {
  const modal = new ModalBuilder()
    .setCustomId(`modal:transfer_hearts:${fromClanId}:${toClanId}`)
    .setTitle('🔁 تحويل قلوب');

  const amount = new TextInputBuilder()
    .setCustomId('hearts_amount')
    .setLabel('عدد القلوب')
    .setPlaceholder('مثال: 5')
    .setStyle(TextInputStyle.Short)
    .setMinLength(1)
    .setMaxLength(5)
    .setRequired(true);

  const note = new TextInputBuilder()
    .setCustomId('hearts_note')
    .setLabel('ملاحظة (اختياري)')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(100)
    .setRequired(false);

  return modal.addComponents(
    new ActionRowBuilder().addComponents(amount),
    new ActionRowBuilder().addComponents(note)
  );
}

module.exports = { donateHeartsModal, addHeartsModal, removeHeartsModal, transferHeartsModal };
