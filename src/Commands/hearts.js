const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { Clan, Member, Settings, HeartTransaction } = require('../Database');
const { resolveColor } = require('../Utils/colors');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('hearts')
    .setDescription('عرض رصيد قلوبك وقلوب كلانك'),

  async execute(interaction) {
    await interaction.deferReply();

    const settings = await Settings.getOrCreate(interaction.guildId);
    const member = await Member.findOne({
      guildId: interaction.guildId,
      userId: interaction.user.id,
    });

    let clan = null;
    if (member?.clanId) {
      clan = await Clan.findById(member.clanId);
    }

    const embed = new EmbedBuilder()
      .setColor(0xed4245)
      .setTitle('❤️ رصيد القلوب')
      .addFields(
        { name: '👤 قلوبك', value: `${member?.hearts || 0} ❤️`, inline: true },
        {
          name: '🏰 قلوب الكلان',
          value: clan ? `${clan.hearts} ❤️` : '—',
          inline: true,
        }
      )
      .setFooter({ text: settings.footerText })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
