const mongoose = require('mongoose');

const reputationLogSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    clanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clan', required: true, index: true },
    amount: { type: Number, required: true },
    reason: { type: String, default: '' },
    moderatorId: { type: String, required: true },
    previousValue: { type: Number, required: true },
    newValue: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ReputationLog', reputationLogSchema);
