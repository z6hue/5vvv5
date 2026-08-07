const { Settings } = require('../Database');
const { logAction } = require('../Utils/actionLogger');

const CHANNEL_FIELDS = {
  leaderboard: 'leaderboardChannelId',
  missions: 'missionsChannelId',
  requests: 'requestsChannelId',
  logs: 'logsChannelId',
  announcements: 'announcementsChannelId',
  heartbank: 'heartBankChannelId',
  clans: 'clansChannelId',
};

async function setChannel(guild, channelType, channelId, moderatorId) {
  const field = CHANNEL_FIELDS[channelType];
  if (!field) throw new Error('نوع الروم غير صالح.');

  const settings = await Settings.getOrCreate(guild.id);
  const oldValue = settings[field] ? `<#${settings[field]}>` : 'غير محدد';

  settings[field] = channelId;
  settings.setupComplete = true;
  await settings.save();

  await logAction(guild, {
    action: 'settings_change',
    moderatorId,
    targetType: 'Setting',
    targetName: field,
    oldValue,
    newValue: `<#${channelId}>`,
  });

  return settings;
}

async function setAdminRole(guild, roleId, moderatorId) {
  const settings = await Settings.getOrCreate(guild.id);
  const oldValue = settings.adminRoleId ? `<@&${settings.adminRoleId}>` : 'غير محدد';

  settings.adminRoleId = roleId;
  await settings.save();

  await logAction(guild, {
    action: 'settings_change',
    moderatorId,
    targetType: 'Setting',
    targetName: 'adminRoleId',
    oldValue,
    newValue: `<@&${roleId}>`,
  });

  return settings;
}

async function setBrand(guild, color, footerText, moderatorId) {
  const settings = await Settings.getOrCreate(guild.id);
  const oldColor = settings.brandColor;
  const oldFooter = settings.footerText;

  settings.brandColor = color;
  settings.footerText = footerText;
  await settings.save();

  await logAction(guild, {
    action: 'settings_change',
    moderatorId,
    targetType: 'Setting',
    targetName: 'brand',
    oldValue: `${oldColor} | ${oldFooter}`,
    newValue: `${color} | ${footerText}`,
  });

  return settings;
}

module.exports = { setChannel, setAdminRole, setBrand, CHANNEL_FIELDS };
