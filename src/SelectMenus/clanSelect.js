const { StringSelectMenuBuilder, ActionRowBuilder } = require('discord.js');

/**
 * Build a string select menu listing all clans.
 * @param {Array} clans - Array of clan documents
 * @param {string} customIdPrefix - e.g. "clans:view"
 * @param {string} placeholder
 */
function buildClanSelect(clans, customIdPrefix, placeholder = 'اختر كلاناً') {
  if (!clans.length) return null;

  const options = clans.slice(0, 25).map((c) => ({
    label: c.name,
    description: `Lv.${c.level} • ${c.memberIds.length} عضو • القائد: ${c.leaderId}`,
    value: c._id.toString(),
    emoji: c.logo && c.logo.length <= 4 ? c.logo : '🏰',
  }));

  const menu = new StringSelectMenuBuilder()
    .setCustomId(customIdPrefix)
    .setPlaceholder(placeholder)
    .setMinValues(1)
    .setMaxValues(1)
    .addOptions(options);

  return new ActionRowBuilder().addComponents(menu);
}

/**
 * Build a user select menu for picking a member.
 */
function buildUserSelect(customId, placeholder = 'اختر عضواً') {
  const { UserSelectMenuBuilder } = require('discord.js');
  const menu = new UserSelectMenuBuilder()
    .setCustomId(customId)
    .setPlaceholder(placeholder)
    .setMinValues(1)
    .setMaxValues(1);
  return new ActionRowBuilder().addComponents(menu);
}

module.exports = { buildClanSelect, buildUserSelect };
