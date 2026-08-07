const logger = require('./logger');
const { EmbedBuilder } = require('discord.js');
const { Settings } = require('../Database');
const { resolveColor } = require('./colors');

/**
 * Handle an error from an interaction safely.
 */
async function handleInteractionError(interaction, error, context = '') {
  const errorId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

  logger.error(`[${errorId}] ${context}: ${error.message}\n${error.stack || ''}`);

  try {
    // Log to database/channel
    const guild = interaction.guild;
    if (guild) {
      const { logAction } = require('./actionLogger');
      await logAction(guild, {
        action: 'error',
        moderatorId: interaction.user?.id || null,
        details: `[${errorId}] ${context}: ${error.message}`,
      }).catch(() => {});
    }
  } catch {
    // ignore
  }

  const embed = new EmbedBuilder()
    .setColor(0xed4245)
    .setTitle('❌ حدث خطأ')
    .setDescription(
      `حدث خطأ غير متوقع أثناء تنفيذ العملية.\n` +
        `**معرف الخطأ:** \`${errorId}\`\n` +
        `يرجى التواصل مع الإدارة وتزويدهم بالمعرف.`
    )
    .setTimestamp();

  const payload = { embeds: [embed], ephemeral: true };

  try {
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(payload);
    } else {
      await interaction.reply(payload);
    }
  } catch {
    // ignore secondary error
  }
}

module.exports = { handleInteractionError };
