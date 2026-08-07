const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { Clan, Member, Settings } = require('../Database');
const { resolveColor } = require('../Utils/colors');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('reputation')
    .setDescription('عرض سمعة كلانك'),

  async execute(interaction) {
    await interaction.deferReply();

    const settings = await Settings.getOrCreate(interaction.guildId);
    const member = await Member.findOne({
      guildId: interaction.guildId,
      userId: interaction.user.id,
    });

    if (!member?.clanId) {
      return interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xed4245)
            .setDescription('❌ أنت لست منضماً إلى كلان.'),
        ],
      });
    }

    const clan = await Clan.findById(member.clanId);
    if (!clan) {
      return interaction.editReply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription('❌ الكلان غير موجود.')],
      });
    }

    const progress = clan.reputation % 10;
    const filled = Math.round((progress / 10) * 10);
    const bar = '█'.repeat(filled) + '░'.repeat(10 - filled);

    const embed = new EmbedBuilder()
      .setColor(resolveColor(clan.color || settings.brandColor))
      .setTitle(`⭐ سمعة ${clan.name}`)
      .addFields(
        { name: 'المستوى', value: `${clan.level}`, inline: true },
        { name: 'السمعة', value: `${clan.reputation}/100`, inline: true }
      )
      .setDescription(`\`\`\`${bar}  ${progress}/10\`\`\``)
      .setFooter({ text: settings.footerText })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
