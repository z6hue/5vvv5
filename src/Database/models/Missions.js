const mongoose = require('mongoose');

const missionSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    reward: { type: String, required: true },
    duration: { type: String, default: '' },
    status: {
      type: String,
      enum: ['open', 'accepted', 'completed', 'cancelled'],
      default: 'open',
    },
    acceptedByClanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clan', default: null },
    acceptedByUserId: { type: String, default: null },
    acceptedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    createdBy: { type: String, required: true },
    messageId: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Mission', missionSchema);
