const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} = require('discord.js');

function createMissionModal() {
  const modal = new ModalBuilder().setCustomId('modal:create_mission').setTitle('🎯 إنشاء مهمة جديدة');

  const title = new TextInputBuilder()
    .setCustomId('mission_title')
    .setLabel('اسم المهمة')
    .setPlaceholder('مثال: غارة العدو')
    .setStyle(TextInputStyle.Short)
    .setMinLength(3)
    .setMaxLength(100)
    .setRequired(true);

  const description = new TextInputBuilder()
    .setCustomId('mission_description')
    .setLabel('وصف المهمة')
    .setPlaceholder('تفاصيل المهمة...')
    .setStyle(TextInputStyle.Paragraph)
    .setMinLength(10)
    .setMaxLength(1000)
    .setRequired(true);

  const reward = new TextInputBuilder()
    .setCustomId('mission_reward')
    .setLabel('الجائزة')
    .setPlaceholder('مثال: 10 قلوب + 1 سمعة')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(200)
    .setRequired(true);

  const duration = new TextInputBuilder()
    .setCustomId('mission_duration')
    .setLabel('المدة (اختياري)')
    .setPlaceholder('مثال: 24 ساعة')
    .setStyle(TextInputStyle.Short)
    .setMaxLength(50)
    .setRequired(false);

  return modal.addComponents(
    new ActionRowBuilder().addComponents(title),
    new ActionRowBuilder().addComponents(description),
    new ActionRowBuilder().addComponents(reward),
    new ActionRowBuilder().addComponents(duration)
  );
}

module.exports = { createMissionModal };
