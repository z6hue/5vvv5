const { PermissionFlagsBits } = require('discord.js');

/**
 * Check if a member has admin permission based on configured admin role
 * or administrator permission.
 */
function hasAdminPermission(member, settings) {
  if (!member) return false;

  // Server administrators always have access
  if (member.permissions.has(PermissionFlagsBits.Administrator)) return true;

  // Configured admin role
  if (settings?.adminRoleId && member.roles.cache.has(settings.adminRoleId)) {
    return true;
  }

  return false;
}

/**
 * Check if a member is the clan leader.
 */
function isClanLeader(member, clan) {
  return clan && clan.leaderId === member.id;
}

/**
 * Check if a member is clan leader or co-leader.
 */
function isClanStaff(member, clan) {
  if (!clan) return false;
  if (clan.leaderId === member.id) return true;
  if (clan.coLeaderIds?.includes(member.id)) return true;
  return false;
}

/**
 * Check if a member can manage join requests for a clan.
 */
function canReviewRequests(member, clan, settings) {
  return hasAdminPermission(member, settings) || isClanStaff(member, clan);
}

module.exports = {
  hasAdminPermission,
  isClanLeader,
  isClanStaff,
  canReviewRequests,
};
