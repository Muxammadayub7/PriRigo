export const defaultLanguage = 'uz'

export const languages = [
  { value: 'uz', label: "O'zbekcha", flag: '\uD83C\uDDFA\uD83C\uDDFF' },
  { value: 'en', label: 'English', flag: '\uD83C\uDDFA\uD83C\uDDF8' },
  { value: 'ru', label: '\u0420\u0443\u0441\u0441\u043A\u0438\u0439', flag: '\uD83C\uDDF7\uD83C\uDDFA' },
]

export const cities = [
  { value: 'tashkent', label: { uz: 'Toshkent', en: 'Tashkent', ru: 'Tashkent' } },
  { value: 'samarkand', label: { uz: 'Samarqand', en: 'Samarkand', ru: 'Samarkand' } },
  { value: 'andijan', label: { uz: 'Andijon', en: 'Andijan', ru: 'Andijan' } },
]

export const uiText = {
  homeLabel: { uz: 'Bosh sahifa', en: 'Home', ru: '\u0413\u043B\u0430\u0432\u043D\u0430\u044F' },
  searchPlaceholder: {
    uz: 'Mahsulot qidirish...',
    en: 'Search products...',
    ru: '\u041F\u043E\u0438\u0441\u043A \u0442\u043E\u0432\u0430\u0440\u043E\u0432...',
  },
  searchResults: {
    uz: 'Qidiruv natijalari',
    en: 'Search results',
    ru: '\u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u043F\u043E\u0438\u0441\u043A\u0430',
  },
  searchEmpty: {
    uz: 'Bu qidiruv boyicha mahsulot topilmadi.',
    en: 'No products were found for this search.',
    ru: '\u041F\u043E \u044D\u0442\u043E\u043C\u0443 \u0437\u0430\u043F\u0440\u043E\u0441\u0443 \u0442\u043E\u0432\u0430\u0440\u044B \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u044B.',
  },
  cart: { uz: 'Savat', en: 'Cart', ru: '\u041A\u043E\u0440\u0437\u0438\u043D\u0430' },
  catalog: { uz: 'Katalog', en: 'Catalog', ru: '\u041A\u0430\u0442\u0430\u043B\u043E\u0433' },
  login: { uz: 'Kirish', en: 'Login', ru: '\u0412\u043E\u0439\u0442\u0438' },
  city: { uz: 'Shahar', en: 'City', ru: 'Gorod' },
  phone: { uz: 'Telefon', en: 'Phone', ru: 'Telefon' },
  telegramLinkTitle: {
    uz: 'Telegram botni ulang',
    en: 'Link the Telegram bot',
    ru: 'Podklyuchite Telegram bota',
  },
  telegramLinkText: {
    uz: 'Botni oching, start bosing va keyin saytga qayting.',
    en: 'Open the bot, press start, then return to the site.',
    ru: 'Otkroyte bota, nazhmite start i vernites na sayt.',
  },
  telegramCodeTitle: {
    uz: 'Telegram kodini kiriting',
    en: 'Enter the Telegram code',
    ru: 'Vvedite Telegram kod',
  },
  telegramPhonePrompt: {
    uz: 'Telegramga boglangan telefon raqamingizni kiriting.',
    en: 'Enter the phone number linked to Telegram.',
    ru: 'Vvedite telefon, privyazannyy k Telegram.',
  },
  telegramCodePrompt: {
    uz: 'Telegram botga yuborilgan 6 xonali kodni kiriting.',
    en: 'Enter the 6-digit code sent by the Telegram bot.',
    ru: 'Vvedite 6-znachnyy kod, otpravlennyy Telegram botom.',
  },
  openBot: {
    uz: 'Botni ochish',
    en: 'Open bot',
    ru: 'Otkryt bota',
  },
  checkLink: {
    uz: 'Ulanganini tekshirish',
    en: 'Check link',
    ru: 'Proverit svyaz',
  },
  sendTelegramCode: {
    uz: 'Telegramga kod yuborish',
    en: 'Send code to Telegram',
    ru: 'Otpravit kod v Telegram',
  },
  waitingForTelegram: {
    uz: 'Telegram ulanishi kutilmoqda...',
    en: 'Waiting for Telegram link...',
    ru: 'Ozhidaetsya privyazka Telegram...',
  },
  loggedInAs: {
    uz: 'Kirish muvaffaqiyatli',
    en: 'Signed in successfully',
    ru: 'Vkhod uspeshnyy',
  },
  newArrivals: { uz: 'Yangi kelganlar', en: 'New arrivals', ru: '\u041D\u043E\u0432\u0438\u043D\u043A\u0438' },
  details: { uz: 'Batafsil', en: 'Details', ru: '\u041F\u043E\u0434\u0440\u043E\u0431\u043D\u0435\u0435' },
  addToCart: { uz: 'Savatga', en: 'Add to cart', ru: '\u0412 \u043A\u043E\u0440\u0437\u0438\u043D\u0443' },
  allItems: { uz: 'Barchasi', en: 'All products', ru: '\u0412\u0441\u0435 \u0442\u043E\u0432\u0430\u0440\u044B' },
  regularProducts: {
    uz: 'Oddiy tovarlar',
    en: 'Everyday picks',
    ru: '\u041F\u043E\u043F\u0443\u043B\u044F\u0440\u043D\u044B\u0435 \u0442\u043E\u0432\u0430\u0440\u044B',
  },
  searchedProducts: {
    uz: 'Siz izlagan tovarlar',
    en: 'Products you searched for',
    ru: '\u0422\u043E\u0432\u0430\u0440\u044B \u043F\u043E \u0432\u0430\u0448\u0435\u043C\u0443 \u0437\u0430\u043F\u0440\u043E\u0441\u0443',
  },
  catalogTitle: {
    uz: 'Mahsulot katalogi',
    en: 'Product catalog',
    ru: '\u041A\u0430\u0442\u0430\u043B\u043E\u0433 \u0442\u043E\u0432\u0430\u0440\u043E\u0432',
  },
  catalogText: {
    uz: 'Kategoriya bo‘yicha tez toping.',
    en: 'Browse quickly by category.',
    ru: '\u0411\u044B\u0441\u0442\u0440\u043E \u0438\u0449\u0438\u0442\u0435 \u043F\u043E \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u044F\u043C.',
  },
  availableColors: {
    uz: 'Mavjud ranglar',
    en: 'Available colors',
    ru: '\u0414\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0435 \u0446\u0432\u0435\u0442\u0430',
  },
  view: { uz: "Ko'rish", en: 'View', ru: '\u0421\u043C\u043E\u0442\u0440\u0435\u0442\u044C' },
  remove: { uz: "O'chirish", en: 'Remove', ru: '\u0423\u0434\u0430\u043B\u0438\u0442\u044C' },
  total: { uz: 'Jami', en: 'Total', ru: '\u0418\u0442\u043E\u0433\u043E' },
  cartEmpty: {
    uz: "Savat hozircha bo'sh.",
    en: 'Your cart is empty for now.',
    ru: '\u041A\u043E\u0440\u0437\u0438\u043D\u0430 \u043F\u043E\u043A\u0430 \u043F\u0443\u0441\u0442\u0430.',
  },
  backToProducts: {
    uz: 'Mahsulotlarga qaytish',
    en: 'Back to products',
    ru: '\u0412\u0435\u0440\u043D\u0443\u0442\u044C\u0441\u044F \u043A \u0442\u043E\u0432\u0430\u0440\u0430\u043C',
  },
  back: { uz: 'Orqaga', en: 'Back', ru: '\u041D\u0430\u0437\u0430\u0434' },
  goToCart: {
    uz: "Savatga o'tish",
    en: 'Go to cart',
    ru: '\u041F\u0435\u0440\u0435\u0439\u0442\u0438 \u0432 \u043A\u043E\u0440\u0437\u0438\u043D\u0443',
  },
  secureAccess: {
    uz: 'Xavfsiz kirish',
    en: 'Secure access',
    ru: '\u0411\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u044B\u0439 \u0432\u0445\u043E\u0434',
  },
  loginHeroTitle: {
    uz: 'Telegram bot orqali kod tasdiqlash bilan xavfsiz kirish',
    en: 'Secure sign in with Telegram bot verification',
    ru: 'Bezopasnyy vkhod s podtverzhdeniem cherez Telegram bota',
  },
  loginHeroText: {
    uz: "Telefon raqamingizni kiriting, Telegram botga kelgan kod bilan akkauntga kiring.",
    en: 'Enter your phone number and sign in using the code from the Telegram bot.',
    ru: 'Vvedite telefon i voydite s kodom, otpravlennym Telegram botom.',
  },
  loginBenefit1: {
    uz: 'Kod Telegram botga darhol yuboriladi',
    en: 'Code is delivered instantly by the Telegram bot',
    ru: 'Kod srazu otpravlyaetsya Telegram botom',
  },
  loginBenefit2: {
    uz: "Bot ulanmasa kod yuborilmaydi",
    en: 'The code is not sent until the bot is linked',
    ru: 'Kod ne otpravitsya, poka bot ne privyazan',
  },
  loginBenefit3: {
    uz: "Telefon va Telegram orqali xavfsizroq kirish oqimi",
    en: 'A safer login flow using phone and Telegram',
    ru: 'Bolee bezopasnyy stsenariy vhoda cherez telefon i Telegram',
  },
  otpBadge: { uz: 'OTP Kirish', en: 'OTP Login', ru: 'OTP \u0412\u0445\u043E\u0434' },
  enterEmail: { uz: 'Telefon kiriting', en: 'Enter your phone', ru: 'Vvedite telefon' },
  verifyCode: { uz: 'Kod tasdiqlang', en: 'Verify the code', ru: '\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0435 \u043A\u043E\u0434' },
  loginEmailPrompt: {
    uz: "Kirish uchun telefon raqamingizni yuboring.",
    en: 'Submit your phone number to sign in.',
    ru: 'Otpravte svoy telefon dlya vhoda.',
  },
  loginCodePrompt: {
    uz: 'Telegram botga yuborilgan 6 xonali kodni kiriting',
    en: 'Enter the 6-digit code sent by the Telegram bot',
    ru: 'Vvedite 6-znachnyy kod, otpravlennyy Telegram botom',
  },
  email: { uz: 'Telefon', en: 'Phone', ru: 'Telefon' },
  sendCode: { uz: 'Davom etish', en: 'Continue', ru: 'Prodolzhit' },
  verificationCode: {
    uz: 'Tasdiqlash kodi',
    en: 'Verification code',
    ru: '\u041A\u043E\u0434 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F',
  },
  demoCode: { uz: 'Demo kod', en: 'Demo code', ru: '\u0414\u0435\u043C\u043E-\u043A\u043E\u0434' },
  changeEmail: {
    uz: 'Telefonni almashtirish',
    en: 'Change phone',
    ru: 'Smenit telefon',
  },
  confirmCode: {
    uz: 'Kodni tasdiqlash',
    en: 'Confirm code',
    ru: '\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044C \u043A\u043E\u0434',
  },
  messageEnterEmail: {
    uz: 'Avval telefon raqamini kiriting.',
    en: 'Enter a phone number first.',
    ru: 'Snachala vvedite telefon.',
  },
  messageCodeSent: {
    uz: 'Kod Telegramga yuborildi',
    en: 'Code sent to Telegram',
    ru: 'Kod otpravlen v Telegram',
  },
  messageWrongCode: {
    uz: "Kod noto'g'ri. Qayta tekshiring.",
    en: 'The code is incorrect. Check it again.',
    ru: '\u041A\u043E\u0434 \u043D\u0435\u0432\u0435\u0440\u043D\u044B\u0439. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0435\u0449\u0435 \u0440\u0430\u0437.',
  },
  messageVerified: {
    uz: 'Kod tasdiqlandi. Tizimga kirildi.',
    en: 'Code verified. Signed in successfully.',
    ru: '\u041A\u043E\u0434 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D. \u0412\u0445\u043E\u0434 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D.',
  },
  slideLabel: { uz: 'slayd', en: 'slide', ru: '\u0441\u043B\u0430\u0439\u0434' },
}

export function getLocalizedText(value, language) {
  if (typeof value === 'string') {
    return value
  }

  return value?.[language] ?? value?.[defaultLanguage] ?? ''
}
