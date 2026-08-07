const { Events } = require('discord.js');
const { parseCustomId } = require('../Utils/idParser');
const { hasAdminPermission } = require('../Utils/permissions');
const rateLimiter = require('../Utils/rateLimiter');
const sessions = require('../Utils/sessions');
const { Settings, Member } = require('../Database');
const logger = require('../Utils/logger');
const { handleInteractionError } = require('../Utils/errorHandler');

// Modules that any guild member can interact with
const PUBLIC_MODULES = new Set(['join', 'mission']);

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    try {
      // Rate limit check
      if (!rateLimiter.check(interaction.user.id)) {
        if (interaction.isRepliable()) {
          await replySafe(interaction, {
            content: '⏳ أنت ترسل طلبات كثيرة بسرعة. حاول مرة أخرى بعد لحظات.',
            ephemeral: true,
          });
        }
        return;
      }

      // ── Slash commands ──────────────────────────────────────
      if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;

        if (interaction.inGuild()) {
          await Member.findOneAndUpdate(
            { guildId: interaction.guildId, userId: interaction.user.id },
            { $setOnInsert: { guildId: interaction.guildId, userId: interaction.user.id } },
            { upsert: true, new: true }
          );
        }

        await command.execute(interaction, client);
        return;
      }

      // ── Component interactions must be in a guild ───────────
      if (!interaction.inGuild()) {
        await replySafe(interaction, {
          content: 'هذا البوت يعمل داخل السيرفرات فقط.',
          ephemeral: true,
        });
        return;
      }

      const settings = await Settings.getOrCreate(interaction.guildId);
      const parsed = parseCustomId(interaction.customId);

      // Refresh dashboard session on activity
      if (sessions.isEditing(interaction.user.id)) {
        sessions.refresh(interaction.user.id);
      }

      const ctx = { data: parsed.data, settings, client, parsed };

      if (interaction.isButton()) {
        await routeComponent(interaction, client, parsed, settings, ctx, 'buttons');
      } else if (interaction.isAnySelectMenu()) {
        await routeComponent(interaction, client, parsed, settings, ctx, 'selectMenus');
      } else if (interaction.isModalSubmit()) {
        await routeComponent(interaction, client, parsed, settings, ctx, 'modals');
      }
    } catch (error) {
      await handleInteractionError(interaction, error, 'interactionCreate');
    }
  },
};

/**
 * Generic router that finds a handler by module:action prefix match
 * and applies the admin permission gate for non-public modules.
 */
async function routeComponent(interaction, client, parsed, settings, ctx, collectionName) {
  const { module, action } = parsed;
  const collection = client[collectionName];

  // Find handler — match "module:action" prefix so handlers can
  // ignore extra data segments (e.g. clans:rename:<id>)
  const prefix = `${module}:${action}`;
  let handler = collection.get(prefix);
  if (!handler) {
    for (const [key, h] of collection) {
      if (key === prefix || key.startsWith(prefix + ':')) {
        handler = h;
        break;
      }
    }
  }

  if (!handler) {
    logger.warn(`No ${collectionName} handler for: ${prefix} (${interaction.customId})`);
    await replySafe(interaction, { content: 'هذا العنصر غير متاح حالياً.', ephemeral: true });
    return;
  }

  // Permission gate — public modules (join, mission) are accessible to everyone
  const isPublic = PUBLIC_MODULES.has(module);
  if (!isPublic && !hasAdminPermission(interaction.member, settings)) {
    await replySafe(interaction, {
      content: '🚫 ليس لديك صلاحية لاستخدام لوحة الإدارة.',
      ephemeral: true,
    });
    return;
  }

  await handler.execute(interaction, ctx);
}

async function replySafe(interaction, payload) {
  try {
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(payload);
    } else {
      await interaction.reply(payload);
    }
  } catch {
    // ignore
  }
}
