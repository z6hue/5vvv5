const { Mission, Clan } = require('../Database');
const { logAction } = require('../Utils/actionLogger');
const reputationService = require('../Reputation/reputationService');
const { publishMission } = require('./missionPublisher');

async function createMission(guild, { title, description, reward, duration, createdBy, client }) {
  const mission = await Mission.create({
    guildId: guild.id,
    title,
    description,
    reward,
    duration: duration || '',
    createdBy,
    status: 'open',
  });

  await logAction(guild, {
    action: 'mission_create',
    moderatorId: createdBy,
    targetType: 'Mission',
    targetId: mission._id,
    targetName: title,
    newValue: JSON.stringify({ title, description, reward, duration }, null, 2),
  });

  await publishMission(client, guild, mission);
  return mission;
}

async function acceptMission(guild, mission, clan, userId) {
  if (mission.status !== 'open') {
    throw new Error('هذه المهمة غير متاحة للقبول.');
  }

  mission.status = 'accepted';
  mission.acceptedByClanId = clan._id;
  mission.acceptedByUserId = userId;
  mission.acceptedAt = new Date();
  await mission.save();

  await logAction(guild, {
    action: 'mission_accept',
    moderatorId: userId,
    targetType: 'Mission',
    targetId: mission._id,
    targetName: mission.title,
    newValue: clan.name,
  });

  return mission;
}

async function completeMission(guild, mission, moderatorId) {
  if (mission.status !== 'accepted') {
    throw new Error('هذه المهمة ليست قيد التنفيذ.');
  }

  const clan = await Clan.findById(mission.acceptedByClanId);

  mission.status = 'completed';
  mission.completedAt = new Date();
  await mission.save();

  if (clan) {
    clan.wins += 1;
    await clan.save();

    await reputationService.addReputation(
      guild,
      clan,
      1,
      `مكافأة إنهاء المهمة: ${mission.title}`,
      moderatorId
    );
  }

  await logAction(guild, {
    action: 'mission_complete',
    moderatorId,
    targetType: 'Mission',
    targetId: mission._id,
    targetName: mission.title,
    newValue: clan?.name || 'غير معروف',
  });

  return mission;
}

async function cancelMission(guild, mission, moderatorId) {
  mission.status = 'cancelled';
  await mission.save();

  await logAction(guild, {
    action: 'mission_cancel',
    moderatorId,
    targetType: 'Mission',
    targetId: mission._id,
    targetName: mission.title,
  });

  return mission;
}

module.exports = { createMission, acceptMission, completeMission, cancelMission };
