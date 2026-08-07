const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { resolveColor } = require('../Utils/colors');

function mainDashboard(settings) {
  const embed = new EmbedBuilder()
    .setColor(resolveColor(settings.brandColor))
    .setTitle('🏰 لوحة تحكم نظام الكلانات')
    .setDescription(
      'مرحباً بك في لوحة التحكم. اختر أحد الأقسام أدناه لإدارته.\n\n' +
        '🏰 **إدارة الكلانات** — إنشاء، تعديل، حذف\n' +
        '👥 **إدارة الأعضاء** — إضافة، نقل، حذف\n' +
        '⭐ **إدارة السمعة** — المستويات والترتيب\n' +
        '❤️ **بنك القلوب** — التبرع والتحويل\n' +
        '🎯 **إدارة المهام** — إنشاء وتتبع المهام\n' +
        '📊 **الإحصائيات** — ترتيب الكلانات\n' +
        '⚙️ **الإعدادات** — الرومات والرتب\n' +
        '📝 **السجلات** — سجل العمليات'
    )
    .setFooter({ text: settings.footerText })
    .setTimestamp();

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('dashboard:clans').setLabel('إدارة الكلانات').setEmoji('🏰').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('dashboard:members').setLabel('إدارة الأعضاء').setEmoji('👥').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('dashboard:reputation').setLabel('إدارة السمعة').setEmoji('⭐').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('dashboard:hearts').setLabel('بنك القلوب').setEmoji('❤️').setStyle(ButtonStyle.Danger)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('dashboard:missions').setLabel('إدارة المهام').setEmoji('🎯').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('dashboard:stats').setLabel('الإحصائيات').setEmoji('📊').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('dashboard:settings').setLabel('الإعدادات').setEmoji('⚙️').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('dashboard:logs').setLabel('السجلات').setEmoji('📝').setStyle(ButtonStyle.Secondary)
  );

  const row3 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('dashboard:refresh').setLabel('تحديث اللوحة').setEmoji('🔄').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('dashboard:setup_join').setLabel('نشر روم الانضمام').setEmoji('📥').setStyle(ButtonStyle.Success)
  );

  return { embeds: [embed], components: [row1, row2, row3] };
}

module.exports = { mainDashboard };
