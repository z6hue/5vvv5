const { Mission } = require('../Database');
const missionService = require('../Missions/missionService');
const { errorEmbed, successEmbed } = require('../Embeds/common');

module.exports = [
  {
    customId: 'missions:cancel_menu',
    async execute(interaction) {
      const mission = await Mission.findById(interaction.values[0]);
      if (!mission) return interaction.update({ embeds: [errorEmbed('المهمة غير موجودة.')], components: [], ephemeral: true });

      await missionService.cancelMission(interaction.guild, mission, interaction.user.id);
      await interaction.update({
        embeds: [successEmbed('تم الإلغاء', `تم إلغاء المهمة: **${mission.title}**`)],
        components: [],
        ephemeral: true,
      });
    },
  },
];
