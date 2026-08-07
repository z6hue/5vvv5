const fs = require('fs');
const path = require('path');
const {
  Clan,
  Member,
  Mission,
  Settings,
  Log,
  JoinRequest,
  HeartTransaction,
  ReputationLog,
} = require('../Database');
const logger = require('./logger');

const BACKUP_DIR = path.join(process.cwd(), 'backup');

function ensureBackupDir() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
}

async function createBackup(guildId) {
  ensureBackupDir();

  const data = {
    timestamp: new Date().toISOString(),
    guildId,
    clans: await Clan.find({ guildId }).lean(),
    members: await Member.find({ guildId }).lean(),
    missions: await Mission.find({ guildId }).lean(),
    settings: await Settings.find({ guildId }).lean(),
    logs: await Log.find({ guildId }).limit(5000).lean(),
    joinRequests: await JoinRequest.find({ guildId }).lean(),
    heartTransactions: await HeartTransaction.find({ guildId }).limit(5000).lean(),
    reputationLogs: await ReputationLog.find({ guildId }).limit(5000).lean(),
  };

  const filename = `backup-${guildId}-${Date.now()}.json`;
  const filepath = path.join(BACKUP_DIR, filename);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2));

  logger.success(`Backup created: ${filename}`);
  return { filepath, filename };
}

module.exports = { createBackup };
