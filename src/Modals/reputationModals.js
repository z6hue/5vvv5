const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} = require('discord.js');

function addReputationModal(clanId) {
  const modal = new ModalBuilder()
    .setCustomId(`modal:add_rep:${clanId}`)
    .setTitle('⭐ زيادة سمعة');

  const amount = new TextInputBuilder()
    .setCustomId('rep_amount')
    .setLabel('عدد النقاط')
    .setPlaceholder('مثال: 5')
    .setStyle(TextInputStyle.Short)
    .setMinLength(1)
    .setMaxLength(3)
    .setRequired(true);

  const reason = new TextInputBuilder()
    .setCustomId('rep_reason')
    .setLabel('السبب')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(100)
    .setRequired(false);

  return modal.addComponents(
    new ActionRowBuilder().addComponents(amount),
    new ActionRowBuilder().addComponents(reason)
  );
}

function removeReputationModal(clanId) {
  const modal = new ModalBuilder()
    .setCustomId(`modal:remove_rep:${clanId}`)
    .setTitle('📉 خصم سمعة');

  const amount = new TextInputBuilder()
    .setCustomId('rep_amount')
    .setLabel('عدد النقاط')
    .setPlaceholder('مثال: 3')
    .setStyle(TextInputStyle.Short)
    .setMinLength(1)
    .setMaxLength(3)
    .setRequired(true);

  const reason = new TextInputBuilder()
    .setCustomId('rep_reason')
    .setLabel('السبب')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(100)
    .setRequired(false);

  return modal.addComponents(
    new ActionRowBuilder().addComponents(amount),
    new ActionRowBuilder().addComponents(reason)
  );
}

module.exports = { addReputationModal, removeReputationModal };
