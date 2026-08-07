const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { Clan, Member, Settings } = require('../Database');
const { resolveColor } = require('../Utils/colors');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('عرض ملفك الشخصي أو ملف لاعب آخر')
    .addUserOption((opt) =>
      opt.setName('user').setDescription('اللاعب (اتركه فارغاً لملفك)').setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply();

    const targetUser = interaction.options.getUser('user') || interaction.user;
    const settings = await Settings.getOrCreate(interaction.guildId);

    const member = await Member.findOne({
      guildId: interaction.guildId,
      userId: targetUser.id,
    });

    let clanName = 'بدون كلان';
    let roleText = '—';

    if (member?.clanId) {
      const clan = await Clan.findById(member.clanId);
      if (clan) {
        clanName = `${clan.logo || '🏰'} ${clan.name}`;
        roleText =
          member.role === 'leader'
            ? '👑 قائد'
            : member.role === 'coleader'
            ? '🛡️ نائب'
            : '👤 عضو';
      }
    }

    const embed = new EmbedBuilder()
      .setColor(resolveColor(settings.brandColor))
      .setTitle(`👤 ملف ${targetUser.username}`)
      .setThumbnail(targetUser.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '🏰 الكلان', value: clanName, inline: true },
        { name: '🎭 الرتبة', value: roleText, inline: true },
        { name: '❤️ القلوب', value: `${member?.hearts || 0}`, inline: true },
        { name: '🎁 إجمالي التبرع', value: `${member?.totalDonated || 0}`, inline: true }
      )
      .setFooter({ text: settings.footerText })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
