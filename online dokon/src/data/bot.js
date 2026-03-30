import { Telegraf, Markup } from 'telegraf';

const bot = new Telegraf('7979155526:AAGTH6gB-2OKM4qvigWqtTQbQATEvB_3ktI');

bot.start((ctx) => {
  const name = ctx.from.first_name || 'bro';
  ctx.reply(`Salom ${name}, siz hali ro'yxatdan o'tmadingiz! ProRig saytiga kirib ro'yxatdan o'ting.`, 
    Markup.inlineKeyboard([
      [Markup.button.url('ProRig saytiga oʻtish', 'https://prorig.uz')]
    ])
  );
});

bot.launch();
console.log("Bot muvaffaqiyatli ishga tushdi! ✅");