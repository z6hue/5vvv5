const mongoose = require('mongoose');

const heartTransactionSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ['donate', 'add', 'remove', 'transfer_in', 'transfer_out', 'mission_reward'],
      required: true,
    },
    fromId: { type: String, default: null },
    toId: { type: String, default: null },
    fromClanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clan', default: null },
    toClanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clan', default: null },
    amount: { type: Number, required: true },
    note: { type: String, default: '' },
    balanceAfter: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('HeartTransaction', heartTransactionSchema);
