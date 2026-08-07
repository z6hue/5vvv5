const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { resolveColor } = require('../Utils/colors');

function errorEmbed(message) {
  return new EmbedBuilder()
    .setColor(0xed4245)
    .setTitle('❌ خطأ')
    .setDescription(message)
    .setTimestamp();
}

function successEmbed(title, message, color = 0x57f287) {
  return new EmbedBuilder()
    .setColor(color)
    .setTitle(`✅ ${title}`)
    .setDescription(message)
    .setTimestamp();
}

function infoEmbed(title, message, settings) {
  return new EmbedBuilder()
    .setColor(resolveColor(settings?.brandColor))
    .setTitle(title)
    .setDescription(message)
    .setFooter(settings?.footerText ? { text: settings.footerText } : null)
    .setTimestamp();
}

function warningEmbed(title, message) {
  return new EmbedBuilder()
    .setColor(0xfee75c)
    .setTitle(`⚠️ ${title}`)
    .setDescription(message)
    .setTimestamp();
}

function backButton(target = 'dashboard:home', label = 'رجوع', emoji = '⬅️') {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(target).setLabel(label).setEmoji(emoji).setStyle(ButtonStyle.Secondary)
  );
}

module.exports = { errorEmbed, successEmbed, infoEmbed, warningEmbed, backButton };
