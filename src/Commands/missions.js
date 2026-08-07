const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { Mission, Clan, Settings } = require('../Database');
const Embeds = require('../Embeds');
const { resolveColor } = require('../Utils/colors');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('missions')
    .setDescription('عرض المهام المتاحة'),

  async execute(interaction) {
    await interaction.deferReply();
    const settings = await Settings.getOrCreate(interaction.guildId);
    const missions = await Mission.find({
      guildId: interaction.guildId,
      status: { $in: ['open', 'accepted'] },
    }).sort({ createdAt: -1 });

    if (!missions.length) {
      return interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(resolveColor(settings.brandColor))
            .setDescription('📭 لا توجد مهام متاحة حالياً.'),
        ],
      });
    }

    // Show the first active open mission with accept/decline buttons, plus a list embed
    const openMission = missions.find((m) => m.status === 'open');
    const embed = new EmbedBuilder()
      .setColor(resolveColor(settings.brandColor))
      .setTitle('🎯 المهام المتاحة')
      .setDescription(
        missions
          .slice(0, 10)
          .map((m, i) => {
            const icon = m.status === 'open' ? '🟢' : '🟡';
            return `**${i + 1}.** ${icon} **${m.title}** — 🎁 ${m.reward}`;
          })
          .join('\n')
      )
      .setFooter({ text: settings.footerText });

    const components = [];
    if (openMission) {
      const payload = Embeds.missions.missionEmbed(openMission, settings);
      return interaction.editReply({ embeds: [embed, payload.embeds[0]], components: payload.components });
    }

    await interaction.editReply({ embeds: [embed] });
  },
};
