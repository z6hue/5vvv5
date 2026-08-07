const Embeds = require('../Embeds');
const { Mission } = require('../Database');
const missionService = require('../Missions/missionService');
const { errorEmbed, successEmbed } = require('../Embeds/common');

module.exports = [
  {
    customId: 'modal:create_mission',
    async execute(interaction, { client, settings }) {
      await interaction.deferReply({ ephemeral: true });

      const title = interaction.fields.getTextInputValue('mission_title').trim();
      const description = interaction.fields.getTextInputValue('mission_description').trim();
      const reward = interaction.fields.getTextInputValue('mission_reward').trim();
      const duration = interaction.fields.getTextInputValue('mission_duration')?.trim() || '';

      if (!settings.missionsChannelId) {
        return interaction.editReply({
          embeds: [errorEmbed('يرجى تحديد روم المهام أولاً من الإعدادات.')],
        });
      }

      try {
        const mission = await missionService.createMission(interaction.guild, {
          title,
          description,
          reward,
          duration,
          createdBy: interaction.user.id,
          client: interaction.client,
        });

        await interaction.editReply({
          embeds: [successEmbed('تم إنشاء المهمة', `تم إنشاء المهمة **${title}** ونشرها في روم المهام.`)],
        });
      } catch (err) {
        await interaction.editReply({ embeds: [errorEmbed(err.message)] });
      }
    },
  },
];
