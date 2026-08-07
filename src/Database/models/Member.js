const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    clanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clan', default: null, index: true },
    role: {
      type: String,
      enum: ['member', 'coleader', 'leader'],
      default: 'member',
    },
    hearts: { type: Number, default: 0, min: 0 },
    totalDonated: { type: Number, default: 0, min: 0 },
    totalEarned: { type: Number, default: 0, min: 0 },
    joinedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

memberSchema.index({ guildId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('Member', memberSchema);
