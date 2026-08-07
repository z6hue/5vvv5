const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { Clan, Member, Settings } = require('../Database');
const { resolveColor } = require('../Utils/colors');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clan')
    .setDescription('عرض معلومات كلان')
    .addStringOption((opt) =>
      opt.setName('name').setDescription('اسم الكلان (اتركه فارغاً لكلانك)').setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply();

    const name = interaction.options.getString('name');
    const settings = await Settings.getOrCreate(interaction.guildId);

    let clan;

    if (name) {
      clan = await Clan.findOne({
        guildId: interaction.guildId,
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        active: true,
      });
    } else {
      const member = await Member.findOne({
        guildId: interaction.guildId,
        userId: interaction.user.id,
      });
      if (member?.clanId) {
        clan = await Clan.findById(member.clanId);
      }
    }

    if (!clan) {
      return interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xed4245)
            .setTitle('❌ كلان غير موجود')
            .setDescription(name ? 'لم يتم العثور على كلان بهذا الاسم.' : 'أنت لست منضماً إلى كلان.'),
        ],
      });
    }

    const members = await Member.find({ guildId: interaction.guildId, clanId: clan._id });
    const leader = members.find((m) => m.role === 'leader');
    const coleaders = members.filter((m) => m.role === 'coleader');

    const embed = new EmbedBuilder()
      .setColor(resolveColor(clan.color || settings.brandColor))
      .setTitle(`${clan.logo || '🏰'} ${clan.name}`)
      .addFields(
        { name: '👑 القائد', value: leader ? `<@${leader.userId}>` : 'غير محدد', inline: true },
        { name: '⭐ المستوى', value: `${clan.level}`, inline: true },
        { name: '🌟 السمعة', value: `${clan.reputation}/100`, inline: true },
        { name: '❤️ القلوب', value: `${clan.hearts}`, inline: true },
        { name: '🏆 الانتصارات', value: `${clan.wins}`, inline: true },
        { name: '👥 الأعضاء', value: `${members.length}`, inline: true }
      )
      .setFooter({ text: settings.footerText })
      .setTimestamp();

    if (coleaders.length) {
      embed.addFields({
        name: '🛡️ النواب',
        value: coleaders.map((m) => `<@${m.userId}>`).join(', '),
      });
    }

    if (clan.tag) {
      embed.setDescription(`**الوسم:** \`[${clan.tag}]\``);
    }

    await interaction.editReply({ embeds: [embed] });
  },
};
