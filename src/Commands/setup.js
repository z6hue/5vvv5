const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { Settings } = require('../Database');
const Embeds = require('../Embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('تهيئة البوت لأول مرة')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    const settings = await Settings.getOrCreate(interaction.guildId);

    if (!settings.brandColor) {
      settings.brandColor = process.env.BRAND_COLOR || '5865F2';
      settings.footerText = process.env.FOOTER_TEXT || 'LifeSteal Clan System';
      await settings.save();
    }

    const payload = Embeds.settings.settingsPanel(settings);
    payload.ephemeral = true;

    const welcome = {
      content:
        '👋 مرحباً! ابدأ بتحديد الرتب والرومات من لوحة الإعدادات أدناه، ثم استخدم `/dashboard` لفتح لوحة التحكم.',
      ...payload,
    };

    await interaction.reply(welcome);
  },
};
