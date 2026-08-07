const mongoose = require('mongoose');

const logSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    action: { type: String, required: true, index: true },
    moderatorId: { type: String, default: null },
    targetType: { type: String, default: null },
    targetId: { type: String, default: null },
    targetName: { type: String, default: null },
    oldValue: { type: mongoose.Schema.Types.Mixed, default: null },
    newValue: { type: mongoose.Schema.Types.Mixed, default: null },
    details: { type: String, default: '' },
  },
  { timestamps: true }
);

logSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Log', logSchema);
