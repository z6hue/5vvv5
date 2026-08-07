const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true, index: true },
    adminRoleId: { type: String, default: null },
    leaderboardChannelId: { type: String, default: null },
    missionsChannelId: { type: String, default: null },
    requestsChannelId: { type: String, default: null },
    logsChannelId: { type: String, default: null },
    announcementsChannelId: { type: String, default: null },
    heartBankChannelId: { type: String, default: null },
    clansChannelId: { type: String, default: null },
    leaderboardMessageId: { type: String, default: null },
    dashboardMessageId: { type: String, default: null },
    joinPanelMessageId: { type: String, default: null },
    brandColor: { type: String, default: '5865F2' },
    footerText: { type: String, default: 'LifeSteal Clan System' },
    setupComplete: { type: Boolean, default: false },
  },
  { timestamps: true }
);

settingsSchema.statics.getOrCreate = async function (guildId) {
  let settings = await this.findOne({ guildId });
  if (!settings) {
    settings = await this.create({ guildId });
  }
  return settings;
};

module.exports = mongoose.model('Settings', settingsSchema);
