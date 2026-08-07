/**
 * Parse a Discord custom ID into its action and data parts.
 * Format: "module:action:data1:data2"
 *
 * We use ":" as separator because it's safe in Discord custom IDs.
 */
function parseCustomId(customId) {
  const parts = customId.split(':');
  return {
    module: parts[0] || null,
    action: parts[1] || null,
    data: parts.slice(2),
    raw: customId,
  };
}

function buildCustomId(module, action, ...data) {
  return [module, action, ...data].join(':');
}

module.exports = { parseCustomId, buildCustomId };
