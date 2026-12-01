# Telegram Crypto Price Bot

> A Telegram bot for crypto prices from the free CoinGecko API: /price btc shows the price and the 24-hour change (pick a display currency like eur or sar), /top lists the 10 biggest coins, and price alerts like /alert btc above 70000 message you when the condition is met. It has a 30-second cache to reduce requests. For information only, not investment advice. Built with grammY.

[🌐 Live page / صفحة المشروع](https://ahmadds.qzz.io/w/telegram-crypto-bot) · [⬇️ Download / تحميل](https://ahmadds.qzz.io/files/telegram_crypto_bot.zip)

**Version:** 1.0.0  
**Language:** JavaScript  
`Telegram` `Bot` `JavaScript` `Node.js` `grammY` `Crypto` `CoinGecko` `Price Alerts` `Finance`

## 🚀 Setup
1. From Telegram, talk to @BotFather, send /newbot and copy the token
2. Download the project and extract it, then install Node.js (18 or newer) on your PC, or make sure it's on your hosting
3. Copy `.env.example` to `.env` and put the token in `BOT_TOKEN`
4. Open a terminal in the project folder, then install the packages with the {{Install packages command}}
5. Start it with the {{Run command}}
6. Optional: put a free CoinGecko Demo key in `COINGECKO_KEY` to raise the request limit
7. Commands: `/price btc` or `/price eth eur` for a coin price, `/top` for the 10 biggest coins, `/alert btc above 70000` for a price alert (in USD, in the private chat), `/alerts` to list them and `/delalert` to delete
8. Note: the information is for reference only, not investment advice

```bash
# Install packages command
npm install
# Run command
node index.js
```

## 🚀 طريقة التشغيل
1. من تلجرام كلم @BotFather واكتب /newbot، وانسخ التوكن
2. نزّل المشروع وفك الضغط عنه، وثبّت Node.js (الإصدار 18 أو أحدث) على جهازك أو تأكد إنه مثبت على الاستضافة
3. انسخ ملف `.env.example` إلى `.env` وضع التوكن في `BOT_TOKEN`
4. افتح الـ cmd داخل مجلد المشروع، ثم نزّل الحزم عن طريق {{أمر تثبيت الحزم}}
5. شغّل المشروع عن طريق {{أمر التشغيل}}
6. اختياري: ضع مفتاح CoinGecko Demo المجاني في `COINGECKO_KEY` لرفع حد الطلبات
7. الأوامر: `/price btc` أو `/price eth eur` لسعر عملة، و`/top` لأكبر 10 عملات، و`/alert btc above 70000` لتنبيه سعر (بالدولار، بالمحادثة الخاصة)، و`/alerts` لعرضها و`/delalert` للحذف
8. ملاحظة: المعلومات للاطلاع فقط وليست نصيحة استثمارية

## 📝 بالعربي

**بوت أسعار العملات الرقمية لتلجرام**

بوت تلجرام لأسعار العملات الرقمية من CoinGecko المجاني: /price btc يعرض السعر ونسبة التغير خلال 24 ساعة (وتقدر تختار عملة العرض مثل eur أو sar)، و/top لأكبر 10 عملات، وتنبيهات سعر بـ /alert btc above 70000 يرسل لك رسالة لما يتحقق الشرط. فيه كاش 30 ثانية لتخفيف الطلبات. للمعلومات فقط وليس نصيحة استثمارية. مكتوب بمكتبة grammY.

---
Made with ❤️ — more projects at https://ahmadds.qzz.io

📦 [All versions / كل الإصدارات](https://github.com/lnmx7/telegram-crypto-bot/releases)
