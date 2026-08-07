const mongoose = require('mongoose');

const clanSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 40 },
    tag: { type: String, trim: true, maxlength: 8 },
    logo: { type: String, default: '' },
    color: { type: String, default: '5865F2' },
    leaderId: { type: String, required: true, index: true },
    coLeaderIds: [{ type: String }],
    memberIds: [{ type: String }],
    hearts: { type: Number, default: 0, min: 0 },
    reputation: { type: Number, default: 0, min: 0, max: 100 },
    level: { type: Number, default: 1, min: 1, max: 10 },
    wins: { type: Number, default: 0, min: 0 },
    roleId: { type: String, default: null },
    active: { type: Boolean, default: true },
    allies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Clan' }],
    enemies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Clan' }],
  },
  { timestamps: true }
);

clanSchema.index({ guildId: 1, name: 1 }, { unique: true });

clanSchema.methods.recalculateLevel = function () {
  this.level = Math.min(10, Math.floor(this.reputation / 10) + 1);
  return this.level;
};

module.exports = mongoose.model('Clan', clanSchema);
