/**
 * Voices of peace: one saying or text per culture the site speaks, each in its
 * own words, placed on the map where that culture lives.
 *
 * The originals are taken from the `peace*` block of each language's
 * `about.json`, cut down to the quote itself. The site shows every quote in
 * its original script, and a translation in the reader's language from
 * `$lib/translations/<code>/quotes.json` (key `q.<id>`: `[text, source]`).
 * The reader's own culture is shown only in the original.
 *
 * To add a quote: add its row here and its `q.<id>` to every quotes.json.
 * `npm run i18n:check` lists any that are missing.
 */

/**
 * @typedef {Object} Quote
 * @property {string} id
 * @property {string[]} langs  site locales whose culture this is (first one = the original's language)
 * @property {string} text     the original, lines split with "\n"
 * @property {Record<string, [string, string]>} [alts] the original as another of its own
 *   locales reads it, [text, source] by locale (Punjabi in Shahmukhi, the Dhammapada in Nepali)
 * @property {string} source   attribution, in the original's language
 * @property {string[]} iso3   countries where it lives, as in countries110m.json
 */

/** @type {Quote[]} */
export const QUOTES = [
  {
    id: 'nachman',
    langs: ['he'],
    text: 'יהי רצון מלפניך שתבטל מלחמות ושפיכות דמים מן העולם,\nותמשיך שלום גדול ונפלא בעולם.',
    source: 'רבי נחמן מברסלב, תפילה לשלום',
    iso3: ['ISR']
  },
  {
    id: 'isaiah',
    langs: ['he'],
    text: 'וכתתו חרבותם לאתים וחניתותיהם למזמרות,\nלא ישא גוי אל גוי חרב ולא ילמדו עוד מלחמה.',
    source: 'ישעיהו ב, ד',
    iso3: ['ISR']
  },
  {
    id: 'muste',
    langs: ['en'],
    text: 'There is no way to peace;\npeace is the way.',
    source: 'A. J. Muste',
    iso3: ['USA', 'GBR', 'CAN', 'AUS', 'NZL', 'IRL', 'JAM', 'GHA', 'ZAF', 'ZMB', 'ZWE', 'BWA', 'LBR', 'SLE']
  },
  {
    id: 'anfal',
    langs: ['ar'],
    text: '«وَإِنْ جَنَحُوا لِلسَّلْمِ فَاجْنَحْ لَهَا»',
    source: 'القرآن الكريم، سورة الأنفال ٦١',
    iso3: ['EGY', 'SAU', 'JOR', 'IRQ', 'SYR', 'LBN', 'PSX', 'ARE', 'KWT', 'QAT', 'OMN', 'BHR', 'YEM', 'LBY', 'TUN', 'DZA', 'MAR', 'SDN', 'MRT', 'ESH', 'TCD', 'DJI', 'COM']
  },
  {
    id: 'saadi',
    langs: ['fa'],
    text: 'بنی‌آدم اعضای یک پیکرند\nکه در آفرینش ز یک گوهرند\nچو عضوی به درد آورد روزگار\nدگر عضوها را نماند قرار',
    source: 'سعدی شیرازی، گلستان',
    iso3: ['IRN', 'AFG', 'TJK']
  },
  {
    id: 'cervantes',
    langs: ['es'],
    text: '«El fin y paradero de las armas es la paz,\nque es el mayor bien que los hombres pueden desear en esta vida.»',
    source: 'Miguel de Cervantes, Don Quijote (1605)',
    iso3: ['ESP', 'MEX', 'ARG', 'COL', 'PER', 'VEN', 'CHL', 'ECU', 'GTM', 'CUB', 'BOL', 'DOM', 'HND', 'PRY', 'SLV', 'NIC', 'CRI', 'PAN', 'URY', 'PRI', 'GNQ']
  },
  {
    id: 'hugo',
    langs: ['fr'],
    text: '« Un jour viendra où les armes vous tomberont des mains, à vous aussi !\nUn jour viendra où la guerre paraîtra aussi absurde et sera aussi impossible\nentre Paris et Londres qu’elle serait impossible aujourd’hui entre Rouen et Amiens. »',
    source: 'Victor Hugo, Congrès de la Paix, Paris 1849',
    iso3: ['FRA', 'BEL', 'LUX', 'MCO', 'SEN', 'CIV', 'MLI', 'BFA', 'GIN', 'TGO', 'GAB', 'COG', 'COD', 'CMR', 'CAF', 'MDG', 'HTI', 'BDI']
  },
  {
    id: 'kant',
    langs: ['de'],
    text: '„Es soll kein Krieg sein;\ndenn das ist nicht die Art, wie jedermann sein Recht suchen soll.“',
    source: 'Immanuel Kant, Die Metaphysik der Sitten (1797)',
    iso3: ['DEU', 'AUT', 'CHE', 'LIE']
  },
  {
    id: 'madach',
    langs: ['hu'],
    text: '„Mondottam, ember: küzdj és bízva bízzál!”',
    source: 'Madách Imre, Az ember tragédiája (1861)',
    iso3: ['HUN']
  },
  {
    id: 'tolstoy',
    langs: ['ru'],
    text: '«Люди думают, что есть положения, в которых можно обращаться\nс человеком без любви. Но таких положений нет.»',
    source: 'Лев Толстой, «Воскресение» (1899)',
    iso3: ['RUS', 'BLR', 'KAZ', 'KGZ', 'TKM']
  },
  {
    id: 'mozi',
    langs: ['zh'],
    text: '「若使天下兼相爱，\n国与国不相攻，家与家不相乱，\n强不执弱，众不劫寡。」',
    source: '《墨子·兼爱》，墨翟，公元前五世纪',
    iso3: ['CHN', 'TWN', 'HKG', 'MAC', 'SGP']
  },
  {
    id: 'shotoku',
    langs: ['ja'],
    text: '「和を以て貴しと為し、\n忤ふること無きを宗とせよ。」',
    source: '聖徳太子『十七条憲法』第一条（604年）',
    iso3: ['JPN']
  },
  {
    id: 'francis',
    langs: ['pt'],
    text: 'Senhor, fazei de mim um instrumento da vossa paz.\nOnde houver ódio, que eu leve o amor;\nonde houver discórdia, que eu leve a união.',
    source: 'Oração pela paz, atribuída a São Francisco de Assis',
    iso3: ['PRT', 'BRA', 'AGO', 'MOZ', 'GNB', 'TLS', 'CPV', 'STP']
  },
  {
    id: 'uud1945',
    langs: ['id'],
    text: '“…ikut melaksanakan ketertiban dunia\nyang berdasarkan kemerdekaan, perdamaian abadi dan keadilan sosial.”',
    source: 'Pembukaan Undang-Undang Dasar 1945',
    iso3: ['IDN']
  },
  {
    id: 'sarve',
    langs: ['hi'],
    text: 'सर्वे भवन्तु सुखिनः, सर्वे सन्तु निरामयाः।\nसर्वे भद्राणि पश्यन्तु, मा कश्चिद् दुःखभाग्भवेत्॥',
    source: 'शांति मंत्र, प्राचीन भारतीय प्रार्थना',
    iso3: ['IND', 'NPL']
  },
  {
    id: 'tagore',
    langs: ['bn'],
    text: 'চিত্ত যেথা ভয়শূন্য, উচ্চ যেথা শির,\nজ্ঞান যেথা মুক্ত…',
    source: 'রবীন্দ্রনাথ ঠাকুর',
    iso3: ['BGD', 'IND']
  },
  {
    id: 'maidah',
    langs: ['ur'],
    text: '"جس نے کسی ایک جان کو ناحق قتل کیا، گویا اس نے تمام انسانوں کو قتل کیا؛\nاور جس نے کسی ایک جان کو بچایا، گویا اس نے تمام انسانوں کو زندگی بخشی۔"',
    source: 'قرآنِ کریم، سورۃ المائدہ، آیت 32',
    iso3: ['PAK', 'IND']
  },
  {
    id: 'ataturk',
    langs: ['tr'],
    text: '“Yurtta sulh, cihanda sulh.”',
    source: 'Mustafa Kemal Atatürk',
    iso3: ['TUR', 'CYN']
  },
  {
    id: 'nguyentrai',
    langs: ['vi'],
    text: '“Đem đại nghĩa để thắng hung tàn,\nLấy chí nhân để thay cường bạo.”',
    source: 'Nguyễn Trãi, Bình Ngô đại cáo (1428)',
    iso3: ['VNM']
  },
  {
    id: 'costituzione',
    langs: ['it'],
    text: '“L’Italia ripudia la guerra come strumento di offesa alla libertà degli altri popoli\ne come mezzo di risoluzione delle controversie internazionali.”',
    source: 'Costituzione della Repubblica Italiana, Articolo 11',
    iso3: ['ITA', 'SMR', 'VAT', 'CHE']
  },
  {
    id: 'kimgu',
    langs: ['ko'],
    text: '"나는 우리나라가 세계에서 가장 아름다운 나라가 되기를 원한다.\n가장 부강한 나라가 되기를 원하는 것은 아니다.\n내가 남의 침략에 가슴이 아팠으니,\n내 나라가 남을 침략하는 것을 원치 아니한다."',
    source: '백범 김구, 「나의 소원」',
    iso3: ['KOR', 'PRK']
  },
  {
    id: 'saligang',
    langs: ['fil'],
    text: 'Itinatakwil ng Pilipinas ang digmaan bilang kasangkapan ng patakarang pambansa,\nat pinaninindigan nito ang patakaran ng kapayapaan at pakikipagkaibigan sa lahat ng bansa.',
    source: 'Saligang Batas ng Pilipinas (1987), Artikulo II, Seksyon 2',
    iso3: ['PHL']
  },
  {
    id: 'eemungu',
    langs: ['sw'],
    text: 'Ee Mungu nguvu yetu, ilete baraka kwetu.\nHaki iwe ngao na mlinzi,\nnatukae na undugu, amani na uhuru.',
    source: 'Wimbo wa Taifa wa Kenya',
    iso3: ['KEN', 'TZA', 'UGA', 'RWA']
  },
  {
    id: 'zamanlafiya',
    langs: ['ha'],
    text: '“Zaman lafiya ya fi zama ɗan sarki.”',
    source: 'Karin magana na Hausa',
    iso3: ['NGA', 'NER']
  },
  {
    id: 'suradira',
    langs: ['jv'],
    text: '“Sura dira jayaningrat,\nlebur dening pangastuti.”',
    source: 'Pitutur Jawa',
    iso3: ['IDN']
  },
  {
    id: 'dhammapada',
    langs: ['th', 'ne', 'si', 'km'],
    text: '"เวรทั้งหลายในโลกนี้ ย่อมไม่ระงับด้วยการจองเวรเลย\nแต่ย่อมระงับด้วยการไม่จองเวร\nนี้เป็นธรรมเก่า"',
    source: 'ธรรมบท คาถาที่ 5',
    alts: {
      ne: ['वैरले वैर कहिल्यै शान्त हुँदैन,\nअवैरले मात्र वैर शान्त हुन्छ —\nयही सनातन नियम हो।', 'धम्मपद, गाथा ५'],
      si: ['වෛරයෙන් වෛරය කිසිදා නොසංසිඳේ,\nඅවෛරයෙන්ම වෛරය සංසිඳේ —\nමෙය සනාතන ධර්මයයි.', 'ධම්මපදය, 5 වන ගාථාව'],
      km: ['ក្នុងលោកនេះ ពៀរទាំងឡាយ មិនដែលរម្ងាប់ដោយពៀរឡើយ\nពៀរទាំងឡាយ រម្ងាប់ដោយការមិនចងពៀរ\nនេះជាធម៌ដ៏ចាស់។', 'ធម្មបទ គាថាទី 5']
    },
    iso3: ['THA', 'LAO', 'KHM', 'NPL', 'LKA']
  },
  {
    id: 'dirbiyabir',
    langs: ['am'],
    text: '“ድር ቢያብር አንበሳ ያስር።”',
    source: 'የኢትዮጵያ ምሳሌያዊ አነጋገር',
    iso3: ['ETH', 'ERI']
  },
  {
    id: 'pasaydan',
    langs: ['mr'],
    text: 'जे खळांची व्यंकटी सांडो।\nतयां सत्कर्मी रती वाढो।\nभूतां परस्परे जडो।\nमैत्र जीवांचे॥',
    source: 'संत ज्ञानेश्वर, पसायदान',
    iso3: ['IND']
  },
  {
    id: 'gurajada',
    langs: ['te'],
    text: '"దేశమంటే మట్టి కాదోయ్,\nదేశమంటే మనుషులోయ్."',
    source: 'గురజాడ అప్పారావు, దేశభక్తి',
    iso3: ['IND']
  },
  {
    id: 'kural314',
    langs: ['ta'],
    text: 'இன்னாசெய் தாரை ஒறுத்தல் அவர்நாண\nநன்னயஞ் செய்து விடல்.',
    source: 'திருவள்ளுவர், திருக்குறள் 314',
    iso3: ['IND', 'LKA']
  },
  {
    id: 'vaishnav',
    langs: ['gu'],
    text: 'વૈષ્ણવ જન તો તેને કહીએ, જે પીડ પરાઈ જાણે રે;\nપર દુઃખે ઉપકાર કરે તોયે, મન અભિમાન ન આણે રે.',
    source: 'નરસિંહ મહેતા, વૈષ્ણવ જન',
    iso3: ['IND']
  },
  {
    id: 'basavanna',
    langs: ['kn'],
    text: 'ಕಳಬೇಡ, ಕೊಲಬೇಡ, ಹುಸಿಯ ನುಡಿಯಲು ಬೇಡ,\nಮುನಿಯಬೇಡ, ಅನ್ಯರಿಗೆ ಅಸಹ್ಯಪಡಬೇಡ.',
    source: 'ಬಸವಣ್ಣ, ವಚನ',
    iso3: ['IND']
  },
  {
    id: 'farid',
    langs: ['pa', 'pnb'],
    text: 'ਫਰੀਦਾ ਬੁਰੇ ਦਾ ਭਲਾ ਕਰਿ ਗੁਸਾ ਮਨਿ ਨ ਹਢਾਇ ॥\nਦੇਹੀ ਰੋਗੁ ਨ ਲਗਈ ਪਲੈ ਸਭੁ ਕਿਛੁ ਪਾਇ ॥',
    source: 'ਬਾਬਾ ਸ਼ੇਖ਼ ਫ਼ਰੀਦ, ਸਲੋਕ',
    alts: {
      pnb: ['فریدا برے دا بھلا کر، غصہ من نہ ہنڈھا\nدیہی روگ نہ لگئی، پلے سبھ کجھ پا', 'بابا شیخ فرید، سلوک']
    },
    iso3: ['IND', 'PAK']
  },
  {
    id: 'wlodkowic',
    langs: ['pl'],
    text: 'Wiary nie wolno narzucać mieczem.\nKażdy naród, także ten innej wiary, ma prawo do swojej ziemi i do pokoju.',
    source: 'Paweł Włodkowic, Sobór w Konstancji (1415)',
    iso3: ['POL']
  },
  {
    id: 'shevchenko',
    langs: ['uk'],
    text: 'І на оновленій землі\nврага не буде, супостата,\nа буде син, і буде мати,\nі будуть люди на землі.',
    source: 'Тарас Шевченко, «Юродивий»',
    iso3: ['UKR']
  },
  {
    id: 'erasmus',
    langs: ['nl'],
    text: 'Dulce bellum inexpertis.\nOorlog is zoet voor wie hem niet kent.',
    source: 'Desiderius Erasmus, Adagia (1515)',
    iso3: ['NLD', 'BEL', 'SUR']
  },
  {
    id: 'brancusi',
    langs: ['ro'],
    text: 'O masă rotundă de piatră și douăsprezece scaune în jurul ei.\nNimeni nu stă în capul mesei — toți sunt egali, față în față, în tăcere și în pace.',
    source: 'Constantin Brâncuși, Masa Tăcerii, Târgu Jiu',
    iso3: ['ROU', 'MDA']
  },
  {
    id: 'muafakat',
    langs: ['ms'],
    text: 'Bulat air kerana pembetung,\nbulat manusia kerana muafakat.',
    source: 'Peribahasa Melayu',
    iso3: ['MYS', 'BRN', 'SGP']
  },
  {
    id: 'ororere',
    langs: ['yo'],
    text: 'Ọ̀rọ̀ rere ń yọ obì lápò,\nọ̀rọ̀ burúkú ń yọ ọfà lápó.',
    source: 'Òwe Yorùbá',
    iso3: ['NGA', 'BEN']
  },
  {
    id: 'egbebere',
    langs: ['ig'],
    text: 'Egbe bere, ugo bere;\nnke sị ibe ya ebela, nku kwaa ya.',
    source: 'Ilu Igbo',
    iso3: ['NGA']
  },
  {
    id: 'tokkummaan',
    langs: ['om'],
    text: 'Tokkummaan humna.\nQuba tokkoon fuula hin dhiqatan.',
    source: 'Mammaaksa Oromoo',
    iso3: ['ETH', 'KEN']
  },
  {
    id: 'navoiy',
    langs: ['uz'],
    text: 'Odamiy ersang, demagil odami\nOniki, yoʻq xalq gʻamidin gʻami.',
    source: 'Alisher Navoiy',
    iso3: ['UZB']
  },
  {
    id: 'birlik',
    langs: ['az'],
    text: 'Birlik olan yerdə dirilik olar.',
    source: 'Azərbaycan atalar sözü',
    iso3: ['AZE']
  },
  {
    id: 'metta',
    langs: ['my'],
    text: 'သတ္တဝါအပေါင်းတို့ ဘေးရန်ကင်းကြပါစေ၊\nစိတ်ဆင်းရဲ ကိုယ်ဆင်းရဲ ကင်းကြပါစေ၊\nကိုယ်စိတ်နှစ်ဖြာ ချမ်းသာစွာဖြင့် ကိုယ့်ကိုယ်ကို ရိုးရိုးဖြောင့်ဖြောင့် ရွက်ဆောင်နိုင်ကြပါစေ။',
    source: 'မေတ္တာပို့ ဆုတောင်း',
    iso3: ['MMR']
  },
  {
    id: 'ashoka',
    langs: ['or'],
    text: 'ସମସ୍ତ ମଣିଷ ମୋର ସନ୍ତାନ।\nମୁଁ ମୋ ସନ୍ତାନଙ୍କ ପାଇଁ ଯେପରି ଚାହେଁ —\nସେମାନେ ଏହି ଲୋକ ଓ ପରଲୋକରେ ସୁଖୀ ରହନ୍ତୁ — ସେପରି ସମସ୍ତଙ୍କ ପାଇଁ ଚାହେଁ।',
    source: 'ସମ୍ରାଟ ଅଶୋକ, ଧଉଳି ଶିଳାଲେଖ',
    iso3: ['IND']
  },
  {
    id: 'narayanaguru',
    langs: ['ml'],
    text: 'ജാതിഭേദം മതദ്വേഷം\nഏതുമില്ലാതെ സർവ്വരും\nസോദരത്വേന വാഴുന്ന\nമാതൃകാസ്ഥാനമാണിത്.',
    source: 'ശ്രീനാരായണഗുരു',
    iso3: ['IND']
  },
  {
    id: 'rahmanbaba',
    langs: ['ps'],
    text: 'ګل دې ګل کړه چې سیمه دې ګلزار شي،\nازغي مه کره په پښو کې به دې خار شي.',
    source: 'رحمان بابا',
    iso3: ['AFG', 'PAK']
  },
  {
    id: 'yekdest',
    langs: ['ckb', 'ku'],
    text: 'بە یەک دەست چەپڵە لێ نادرێت.\nیەک دەست دەنگی نییە، دوو دەست دەنگیان هەیە.',
    source: 'پەندی پێشینانی کوردی',
    alts: {
      ku: ['Bi destekî çepik lê nade.\nYek dest deng nade, du dest deng didin.', 'Gotina pêşiyan a kurdî']
    },
    iso3: ['IRQ']
  },
  {
    id: 'silihasah',
    langs: ['su'],
    text: 'Silih asah, silih asih, silih asuh.\nBengkung ngariung, bongkok ngaronyok.',
    source: 'Paribasa Sunda',
    iso3: ['IDN']
  },
  {
    id: 'euripides',
    langs: ['el'],
    text: 'Εἰρήνα βαθύπλουτε καὶ\nκαλλίστα μακάρων θεῶν,\nζῆλός μοι σέθεν, ὡς χρονίζεις.',
    source: 'Ευριπίδης, Κρεσφόντης (απόσπασμα)',
    iso3: ['GRC', 'CYP']
  },
  {
    id: 'havel',
    langs: ['cs'],
    text: 'Pravda a láska musí zvítězit\nnad lží a nenávistí.',
    source: 'Václav Havel, listopad 1989',
    iso3: ['CZE']
  },
  {
    id: 'lindgren',
    langs: ['sv'],
    text: 'Aldrig våld!',
    source: 'Astrid Lindgren, tal vid mottagandet av Tyska bokhandelns fredspris (1978)',
    iso3: ['SWE']
  },
  {
    id: 'abai',
    langs: ['kk'],
    text: 'Адамзаттың бәрін сүй бауырым деп,\nЖәне хақ жолы осы деп әділетті.',
    source: 'Абай Құнанбайұлы, «Алла деген сөз жеңіл»',
    iso3: ['KAZ']
  },
  {
    id: 'ubuntu',
    langs: ['zu'],
    text: 'Umuntu ngumuntu ngabantu.',
    source: 'Isaga sesiZulu — ubuntu',
    iso3: ['ZAF']
  },
  {
    id: 'izandla',
    langs: ['xh'],
    text: 'Izandla ziyahlambana.',
    source: 'Isaci sesiXhosa',
    iso3: ['ZAF']
  },
  {
    id: 'nabad',
    langs: ['so'],
    text: 'Nabad iyo caano.',
    source: 'Salaanta Soomaaliyeed',
    iso3: ['SOM', 'SOL', 'DJI']
  },
  {
    id: 'abishyize',
    langs: ['rw'],
    text: 'Abishyize hamwe nta kibananira.',
    source: "Umugani w'Ikinyarwanda",
    iso3: ['RWA']
  },
  {
    id: 'chara',
    langs: ['sn'],
    text: 'Chara chimwe hachitswanyi inda.',
    source: 'Tsumo yechiShona',
    iso3: ['ZWE']
  },
  {
    id: 'sgovorna',
    langs: ['bg'],
    text: 'Сговорна дружина\nпланина повдига.',
    source: 'Българска поговорка',
    iso3: ['BGR']
  },
  {
    id: 'sloga',
    langs: ['sr'],
    text: 'Слога кућу гради,\nа неслога је руши.',
    source: 'Српска пословица',
    iso3: ['SRB']
  },
  {
    id: 'gundulic',
    langs: ['hr'],
    text: 'O lijepa, o draga, o slatka slobodo,\ndar u kom sva blaga višnji nam Bog je dô.',
    source: 'Ivan Gundulić, Dubravka (1628.)',
    iso3: ['HRV']
  },
  {
    id: 'hjerterum',
    langs: ['da'],
    text: 'Hvor der er hjerterum,\ner der husrum.',
    source: 'Dansk ordsprog',
    iso3: ['DNK']
  },
  {
    id: 'sopu',
    langs: ['fi'],
    text: 'Sopu sijaa antaa.',
    source: 'Suomalainen sananlasku',
    iso3: ['FIN']
  },
  {
    id: 'bekker',
    langs: ['no'],
    text: 'Mange bekker små\ngjør en stor å.',
    source: 'Norsk ordtak',
    iso3: ['NOR']
  },
  {
    id: 'svatopluk',
    langs: ['sk'],
    text: 'Kým budete svorní ako tieto tri prúty,\nnikto vás nepremôže.',
    source: 'Legenda o Svätoplukových prútoch',
    iso3: ['SVK']
  },
  {
    id: 'kupala',
    langs: ['be'],
    text: 'А чаго ж, чаго захацелася ім,\nПагарджаным век, ім, сляпым, глухім?\nЛюдзьмі звацца.',
    source: 'Янка Купала, «А хто там ідзе?» (1907)',
    iso3: ['BLR']
  },
  {
    id: 'patarag',
    langs: ['hy'],
    text: 'Խաղաղություն ամենեցուն։',
    source: 'Հայ եկեղեցու Սուրբ Պատարագից',
    iso3: ['ARM']
  },
  {
    id: 'vepkhistkaosani',
    langs: ['ka'],
    text: 'რაც გასცე, შენია,\nრაც არა — დაკარგულია.',
    source: 'შოთა რუსთაველი, „ვეფხისტყაოსანი“',
    iso3: ['GEO']
  },
  {
    id: 'hadnet',
    langs: ['ti'],
    text: 'ሓድነት ሓይሊ እዩ።',
    source: 'ምስላ ትግርኛ',
    iso3: ['ERI']
  },
  {
    id: 'mosapi',
    langs: ['ln'],
    text: 'Mosapi moko\nesukolaka elongi te.',
    source: 'Lisese ya Lingala',
    iso3: ['COD', 'COG']
  },
  // Sayings from the about page tabs
  {
    id: 'manush',
    langs: ['bn'],
    text: 'সবার উপরে মানুষ সত্য,\nতাহার উপরে নাই।',
    source: 'চণ্ডীদাস',
    iso3: ['BGD', 'IND']
  },
  {
    id: 'mevan',
    langs: ['ckb', 'ku'],
    text: 'میوان میوانی خوایە.',
    source: 'پەندی کوردی',
    alts: {
      ku: ['Mêvan mêvanê Xwedê ye.', 'Gotina pêşiyan a kurdî']
    },
    iso3: ['IRQ']
  },
  {
    id: 'wuerde',
    langs: ['de'],
    text: 'Die Würde des Menschen ist unantastbar.',
    source: 'Grundgesetz, Artikel 1',
    iso3: ['DEU', 'AUT', 'CHE']
  },
  {
    id: 'niewieder',
    langs: ['de'],
    text: 'Nie wieder Krieg!',
    source: 'Ruf der Friedensbewegung nach zwei Weltkriegen',
    iso3: ['DEU']
  },
  {
    id: 'ekrah',
    langs: ['fa'],
    text: 'دل را به زور نمی‌توان گرفت.',
    source: 'ضرب‌المثل فارسی',
    iso3: ['IRN', 'AFG', 'TJK']
  },
  {
    id: 'liberte',
    langs: ['fr'],
    text: 'La liberté des uns s’arrête là où commence celle des autres.',
    source: 'Maxime française',
    iso3: ['FRA', 'BEL', 'CAN']
  },
  {
    id: 'jivo',
    langs: ['gu'],
    text: 'જીવો અને જીવવા દો.',
    source: 'ભગવાન મહાવીરનો ઉપદેશ',
    iso3: ['IND']
  },
  {
    id: 'hakuri',
    langs: ['ha'],
    text: 'Haƙuri maganin duniya.',
    source: 'Karin maganar Hausa',
    iso3: ['NGA', 'NER']
  },
  {
    id: 'ahimsa',
    langs: ['hi'],
    text: 'अहिंसा परमो धर्मः',
    source: 'महाभारत',
    iso3: ['IND']
  },
  {
    id: 'vasudhaiva',
    langs: ['hi'],
    text: 'वसुधैव कुटुम्बकम्',
    source: 'महा उपनिषद्',
    iso3: ['IND']
  },
  {
    id: 'musyawarah',
    langs: ['id'],
    text: 'Musyawarah untuk mufakat.',
    source: 'Asas musyawarah Indonesia',
    iso3: ['IDN']
  },
  {
    id: 'bhinneka',
    langs: ['id'],
    text: 'Bhinneka Tunggal Ika.',
    source: 'Semboyan Indonesia, dari Kakawin Sutasoma karya Mpu Tantular',
    iso3: ['IDN']
  },
  {
    id: 'igwebuike',
    langs: ['ig'],
    text: 'Ìgwè bụ ike.',
    source: 'Ilu Igbo',
    iso3: ['NGA']
  },
  {
    id: 'tepaselira',
    langs: ['jv'],
    text: 'Tepa selira:\nngrasakaké apa sing dirasakaké liyan.',
    source: 'Piwulang Jawa',
    iso3: ['IDN']
  },
  {
    id: 'memayu',
    langs: ['jv'],
    text: 'Memayu hayuning bawana.',
    source: 'Piwulang Jawa',
    iso3: ['IDN']
  },
  {
    id: 'vishwamanava',
    langs: ['kn'],
    text: 'ಹುಟ್ಟುವಾಗ ಎಲ್ಲರೂ ವಿಶ್ವಮಾನವರು.',
    source: 'ಕುವೆಂಪು',
    iso3: ['IND']
  },
  {
    id: 'hongik',
    langs: ['ko'],
    text: '홍익인간 (弘益人間)',
    source: '단군의 건국 이념',
    iso3: ['KOR', 'PRK']
  },
  {
    id: 'ekajati',
    langs: ['ml'],
    text: 'ഒരു ജാതി, ഒരു മതം,\nഒരു ദൈവം മനുഷ്യന്.',
    source: 'ശ്രീനാരായണഗുരു',
    iso3: ['IND']
  },
  {
    id: 'onam',
    langs: ['ml'],
    text: 'മാവേലി നാടുവാണീടും കാലം\nമാനുഷരെല്ലാരുമൊന്നുപോലെ.',
    source: 'ഓണപ്പാട്ട്',
    iso3: ['IND']
  },
  {
    id: 'bersatu',
    langs: ['ms'],
    text: 'Bersatu teguh, bercerai roboh.',
    source: 'Peribahasa Melayu',
    iso3: ['MYS', 'BRN']
  },
  {
    id: 'phulbari',
    langs: ['ne'],
    text: 'चार जात छत्तीस वर्णको साझा फूलबारी।',
    source: 'पृथ्वीनारायण शाह, दिव्य उपदेश',
    iso3: ['NPL']
  },
  {
    id: 'nakobairi',
    langs: ['pa', 'pnb'],
    text: 'ਨਾ ਕੋ ਬੈਰੀ ਨਹੀ ਬਿਗਾਨਾ\nਸਗਲ ਸੰਗਿ ਹਮ ਕਉ ਬਨਿ ਆਈ ॥',
    source: 'ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ, ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ',
    alts: {
      pnb: ['نہ کو بیری نہیں بیگانہ\nسگل سنگ ہم کو بن آئی', 'گرو ارجن دیو جی، گرو گرنتھ صاحب']
    },
    iso3: ['IND', 'PAK']
  },
  {
    id: 'omul',
    langs: ['ro'],
    text: 'Omul sfințește locul.',
    source: 'Proverb românesc',
    iso3: ['ROU', 'MDA']
  },
  {
    id: 'neprotivlenie',
    langs: ['ru'],
    text: 'Непротивление злу насилием.',
    source: 'Лев Толстой',
    iso3: ['RUS']
  },
  {
    id: 'someah',
    langs: ['su'],
    text: 'Someah hadé ka sémah.',
    source: 'Paribasa Sunda',
    iso3: ['IDN']
  },
  {
    id: 'mtuniwatu',
    langs: ['sw'],
    text: 'Mtu ni watu.',
    source: 'Methali ya Kiswahili',
    iso3: ['KEN', 'TZA', 'UGA']
  },
  {
    id: 'umoja',
    langs: ['sw'],
    text: 'Umoja ni nguvu, utengano ni udhaifu.',
    source: 'Methali ya Kiswahili',
    iso3: ['TZA', 'KEN']
  },
  {
    id: 'kelir',
    langs: ['ta'],
    text: 'யாதும் ஊரே யாவரும் கேளிர்.',
    source: 'கணியன் பூங்குன்றனார், புறநானூறு 192',
    iso3: ['IND', 'LKA']
  },
  {
    id: 'nidra',
    langs: ['te'],
    text: 'నిండార రాజు నిద్రించు నిద్రయు నొకటే\nఅండనే బంటు నిద్ర అదియు నొకటే.',
    source: 'అన్నమయ్య, బ్రహ్మమొక్కటే',
    iso3: ['IND']
  },
  {
    id: 'yunus',
    langs: ['tr'],
    text: 'Yaratılanı severiz, Yaratan’dan ötürü.',
    source: 'Yunus Emre',
    iso3: ['TUR']
  },
  {
    id: 'gel',
    langs: ['tr'],
    text: 'Gel, gel, ne olursan ol, yine gel.',
    source: 'Mevlânâ’ya atfedilir',
    iso3: ['TUR']
  },
  {
    id: 'laikraha',
    langs: ['ur'],
    text: 'لَا إِكْرَاهَ فِي الدِّينِ',
    source: 'قرآن مجید، سورۃ البقرہ 2:256',
    iso3: ['PAK']
  },
  {
    id: 'qoshni',
    langs: ['uz'],
    text: 'Qoʻshni haqqi — Tangri haqqi.',
    source: 'Oʻzbek xalq maqoli',
    iso3: ['UZB']
  },
  {
    id: 'birlashgan',
    langs: ['uz'],
    text: 'Birlashgan oʻzar, birlashmagan toʻzar.',
    source: 'Oʻzbek xalq maqoli',
    iso3: ['UZB']
  },
  {
    id: 'lalanh',
    langs: ['vi'],
    text: 'Lá lành đùm lá rách.',
    source: 'Tục ngữ Việt Nam',
    iso3: ['VNM']
  },
  {
    id: 'thuongnguoi',
    langs: ['vi'],
    text: 'Thương người như thể thương thân.',
    source: 'Tục ngữ Việt Nam',
    iso3: ['VNM']
  },
  {
    id: 'iwa',
    langs: ['yo'],
    text: 'Ìwà lẹ̀wà.',
    source: 'Òwe Yorùbá',
    iso3: ['NGA', 'BEN']
  },
  {
    id: 'agbajowo',
    langs: ['yo'],
    text: 'Àgbájọ ọwọ́ la fi ń sọ̀yà.',
    source: 'Òwe Yorùbá',
    iso3: ['NGA', 'BEN']
  },
  {
    id: 'heweigui',
    langs: ['zh'],
    text: '礼之用，和为贵。\n大道之行也，天下为公。',
    source: '《论语》·《礼记》',
    iso3: ['CHN', 'TWN']
  }
];

/** Quotes by country code, for the map. */
export const QUOTES_BY_ISO3 = QUOTES.reduce((m, q) => {
  for (const c of q.iso3) {
    if (!m.has(c)) m.set(c, []);
    m.get(c).push(q);
  }
  return m;
}, /** @type {Map<string, Quote[]>} */ (new Map()));

/** Whether this is the reader's own culture, shown in the original only. */
export const isOwn = (/** @type {Quote} */ q, /** @type {string} */ code) =>
  q.langs.includes(code);

/**
 * What the reader sees of a quote: the translation in their language, or the
 * original alone when it is their own culture, as their own locale reads it
 * (Shahmukhi for pnb, the Nepali Dhammapada for ne).
 *
 * @param {Quote} q
 * @param {string} code reader's locale
 * @param {{ q: Record<string, [string, string]> } | null} copy
 */
export function viewOf(q, code, copy) {
  const own = isOwn(q, code);
  const alt = own ? q.alts?.[code] : undefined;
  const original = alt ? alt[0] : q.text;
  const originalLang = alt ? code : q.langs[0];
  const originalSource = alt ? alt[1] : q.source;
  const tr = own ? null : copy?.q?.[q.id];
  return {
    own,
    original,
    originalLang,
    text: tr ? tr[0] : original,
    source: tr ? tr[1] : originalSource,
    translated: !!tr
  };
}
