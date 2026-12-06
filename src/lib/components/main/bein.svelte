<script>
  import { lhref } from '$lib/func/lhref.js';
  // After signing: the page is about one thing — passing the agreement on,
  // person to person. Sister sites get two small rows at the bottom.
  // Growth plan: docs/growth-plan.md
  import { onMount } from 'svelte';
  import { get } from 'svelte/store';
  import Confetti from 'svelte-confetti';
  import { track } from '@vercel/analytics';
  import { userName } from '../../stores/store.js';
  import { fpval } from '../registration/fpval.js';
  import { lang } from '$lib/stores/lang.js';
  import { localeDir } from '$lib/config/locales.js';
  import { t } from '$lib/translations';

  let { idx = 1 } = $props();

  let dir = $derived(localeDir($lang));
  let confettiActive = $state(true);

  // ── copy, per language (English is the fallback) ───────────────────────
  const T = {
    hello: {
      he: 'שלום', en: 'Hello', ar: 'مرحبا', fa: 'درود', es: 'Hola', fr: 'Bonjour',
      de: 'Hallo', hu: 'Szia', ru: 'Здравствуйте', zh: '你好', ja: 'こんにちは',
      pt: "Olá",
      id: "Halo",
      hi: "नमस्ते",
      bn: "হ্যালো",
      ur: "السلام علیکم",
      tr: "Merhaba",
      vi: "Xin chào",
      it: "Ciao",
      ko: "안녕하세요",
      fil: "Kumusta",
      sw: "Habari",
      ha: "Sannu",
      jv: "Sugeng rawuh",
      th: "สวัสดี",
      am: "ሰላም",
      mr: "नमस्कार",
      te: "నమస్కారం",
      ta: "வணக்கம்",
      gu: "નમસ્તે",
      kn: "ನಮಸ್ಕಾರ",
      pa: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ",
      pnb: "السلام علیکم",
      pl: "Cześć",
      uk: "Вітаємо",
      nl: "Hallo",
      ro: "Bună",
      ms: "Hai",
      yo: "Ẹ kú àbọ̀",
      ig: "Nnọọ",
      om: "Akkam",
      uz: "Salom",
      az: "Salam",
      my: "မင်္ဂလာပါ",
      or: "ନମସ୍କାର",
      ml: "നമസ്കാരം",
      ne: "नमस्ते",
      si: "ආයුබෝවන්",
      ps: "ښه راغلاست",
      ckb: "بەخێربێیت",
      ku: "Bi xêr hatî",
      su: "Wilujeng sumping",
      el: "Γεια σου",
      cs: "Ahoj",
      sv: "Hej",
      kk: "Сәлем",
      zu: "Sawubona",
      xh: "Molo",
      so: "Salaan",
      rw: "Muraho",
      sn: "Mhoro",
      km: "សួស្តី",
      bg: "Здравейте",
      sr: "Здраво",
      hr: "Bok",
      da: "Hej",
      fi: "Hei",
      no: "Hei",
      sk: "Dobrý deň",
      be: "Вітаю",
      hy: "Բարև",
      ka: "გამარჯობა",
      ti: "ሰላም",
      ln: "Mbote"
    },
    received: {
      he: 'הסכמתך התקבלה 💗',
      en: 'Your agreement was received 💗',
      ar: 'تم استلام موافقتك 💗',
      fa: 'موافقت شما ثبت شد 💗',
      es: 'Recibimos tu acuerdo 💗',
      fr: 'Votre accord a bien été reçu 💗',
      de: 'Deine Zustimmung ist angekommen 💗',
      hu: 'Megérkezett az egyetértésed 💗',
      ru: 'Ваше согласие получено 💗',
      zh: '我们已收到你的同意 💗',
      ja: 'あなたの合意を受け取りました 💗',
      pt: "Seu acordo foi recebido 💗",
      id: "Kesepakatan Anda sudah diterima 💗",
      hi: "आपकी सहमति मिल गई 💗",
      bn: "আপনার সম্মতি পৌঁছেছে 💗",
      ur: "آپ کی رضامندی موصول ہو گئی 💗",
      tr: "Uzlaşınız alındı 💗",
      vi: "Đã nhận được sự đồng thuận của bạn 💗",
      it: "Abbiamo ricevuto la tua adesione 💗",
      ko: "당신의 합의가 접수되었습니다 💗",
      fil: "Natanggap na ang iyong pagsang-ayon 💗",
      sw: "Makubaliano yako yamepokelewa 💗",
      ha: "An karɓi amincewarka 💗",
      jv: "Kasepakatanmu wis ditampa 💗",
      th: "ได้รับข้อตกลงของคุณแล้ว 💗",
      am: "ስምምነትዎ ደርሷል 💗",
      mr: "तुमची सहमती मिळाली 💗",
      te: "మీ అంగీకారం అందింది 💗",
      ta: "உங்கள் ஒப்புதல் கிடைத்தது 💗",
      gu: "તમારી સંમતિ મળી ગઈ 💗",
      kn: "ನಿಮ್ಮ ಒಪ್ಪಿಗೆ ತಲುಪಿದೆ 💗",
      pa: "ਤੁਹਾਡੀ ਸਹਿਮਤੀ ਮਿਲ ਗਈ 💗",
      pnb: "تہاڈی رضامندی مل گئی 💗",
      pl: "Otrzymaliśmy twoją zgodę 💗",
      uk: "Ми отримали вашу згоду 💗",
      nl: "We hebben je instemming ontvangen 💗",
      ro: "Am primit acordul tău 💗",
      ms: "Kami telah menerima persetujuan anda 💗",
      yo: "A ti gba ìfọwọ́sí rẹ 💗",
      ig: "Anyị natara nkwenye gị 💗",
      om: "Walii galtee kee fudhanneerra 💗",
      uz: "Roziligingizni oldik 💗",
      az: "Razılığınızı aldıq 💗",
      my: "သင့်သဘောတူညီမှုကို ရရှိပါပြီ 💗",
      or: "ଆମେ ଆପଣଙ୍କ ସହମତି ପାଇଲୁ 💗",
      ml: "നിങ്ങളുടെ സമ്മതം ഞങ്ങൾക്ക് ലഭിച്ചു 💗",
      ne: "हामीले तपाईंको सहमति पायौँ 💗",
      si: "ඔබේ එකඟතාව අපට ලැබුණා 💗",
      ps: "ستاسو موافقه مو ترلاسه کړه 💗",
      ckb: "ڕەزامەندییەکەتمان وەرگرت 💗",
      ku: "Me razîbûna te wergirt 💗",
      su: "Kasapukan anjeun geus katampi 💗",
      el: "Η συμφωνία σου ελήφθη 💗",
      cs: "Vaši dohodu jsme přijali 💗",
      sv: "Vi har tagit emot ditt avtal 💗",
      kk: "Келісіміңіз қабылданды 💗",
      zu: "Isivumelwano sakho samukelwe 💗",
      xh: "Isivumelwano sakho sifunyenwe 💗",
      so: "Heshiiskaaga waa la helay 💗",
      rw: "Amasezerano yawe yakiriwe 💗",
      sn: "Chibvumirano chako chagamuchirwa 💗",
      km: "កិច្ចព្រមព្រៀងរបស់អ្នកត្រូវបានទទួល 💗",
      bg: "Споразумението ви е получено 💗",
      sr: "Ваш споразум је примљен 💗",
      hr: "Vaš je sporazum primljen 💗",
      da: "Din aftale er modtaget 💗",
      fi: "Sopimuksesi on vastaanotettu 💗",
      no: "Avtalen din er mottatt 💗",
      sk: "Vaša dohoda bola prijatá 💗",
      be: "Вашу згоду атрымана 💗",
      hy: "Ձեր համաձայնությունը ստացվել է 💗",
      ka: "თქვენი შეთანხმება მიღებულია 💗",
      ti: "ስምምዕኹም ተቐቢልና ኢና 💗",
      ln: "Boyokani na yo ezwami 💗"
    },
    number: {
      he: 'מספר החתימה שלך: {n}',
      en: 'You are signer #{n}',
      ar: 'أنت الموقّع رقم {n}',
      fa: 'شما امضاکنندهٔ شمارهٔ {n} هستید',
      es: 'Eres la firma n.º {n}',
      fr: 'Vous êtes la signature n° {n}',
      de: 'Du bist Unterschrift Nr. {n}',
      hu: 'Te vagy a(z) {n}. aláíró',
      ru: 'Ваша подпись № {n}',
      zh: '你是第 {n} 位签署者',
      ja: 'あなたは {n} 人目の署名者です',
      pt: "Você é a pessoa signatária nº {n}",
      id: "Anda penanda tangan ke-{n}",
      hi: "आप हस्ताक्षर करने वाले {n}वें व्यक्ति हैं",
      bn: "আপনি {n} নম্বর স্বাক্ষরকারী",
      ur: "آپ دستخط کرنے والے {n}ویں فرد ہیں",
      tr: "{n}. imzacı sizsiniz",
      vi: "Bạn là người ký thứ {n}",
      it: "Sei la firma n. {n}",
      ko: "당신은 {n}번째 서명자입니다",
      fil: "Ikaw ang ika-{n} na lumagda",
      sw: "Wewe ni msaini wa {n}",
      ha: "Kai ne mai sa hannu na {n}",
      jv: "Kowé sing tandha tangan nomer {n}",
      th: "คุณคือผู้ลงนามคนที่ {n}",
      am: "እርስዎ {n}ኛው ፈራሚ ነዎት",
      mr: "तुम्ही {n} वे स्वाक्षरीकर्ते आहात",
      te: "మీరు {n}వ సంతకందారు",
      ta: "நீங்கள் {n}-வது கையெழுத்திட்டவர்",
      gu: "તમે {n}મા સહી કરનાર છો",
      kn: "ನೀವು {n}ನೇ ಸಹಿದಾರರು",
      pa: "ਤੁਸੀਂ {n}ਵੇਂ ਦਸਤਖ਼ਤ ਕਰਨ ਵਾਲੇ ਹੋ",
      pnb: "تُسیں {n}ویں دستخط کرن والے او",
      pl: "Twój podpis ma numer {n}",
      uk: "Ваш підпис має номер {n}",
      nl: "Je handtekening heeft nummer {n}",
      ro: "Semnătura ta are numărul {n}",
      ms: "Tandatangan anda bernombor {n}",
      yo: "Nọ́ńbà ìfọwọ́sí rẹ ni {n}",
      ig: "Mbinye aka gị bụ nọmba {n}",
      om: "Mallattoon kee lakkoofsa {n}",
      uz: "Imzoingiz raqami {n}",
      az: "İmzanızın nömrəsi {n}",
      my: "သင့်လက်မှတ် နံပါတ်မှာ {n}",
      or: "ଆପଣଙ୍କ ଦସ୍ତଖତର ନମ୍ବର {n}",
      ml: "നിങ്ങളുടെ ഒപ്പിന്റെ നമ്പർ {n}",
      ne: "तपाईंको हस्ताक्षर नम्बर {n} हो",
      si: "ඔබේ අත්සනේ අංකය {n}",
      ps: "ستاسو د لاسلیک شمېره {n} ده",
      ckb: "ژمارەی واژووەکەت {n}ە",
      ku: "Hejmara îmzeya te {n} e",
      su: "Tanda tangan anjeun nomer {n}",
      el: "Η υπογραφή σου έχει τον αριθμό {n}",
      cs: "Váš podpis má číslo {n}",
      sv: "Din underskrift har nummer {n}",
      kk: "Қолтаңбаңыздың нөмірі — {n}",
      zu: "Isiginesha yakho iyinombolo {n}",
      xh: "Umtyikityo wakho yinombolo {n}",
      so: "Saxiixaagu waa lambarka {n}",
      rw: "Umukono wawe ni nimero {n}",
      sn: "Siginecha yako inhamba {n}",
      km: "ហត្ថលេខារបស់អ្នកជាលេខ {n}",
      bg: "Вашият подпис е номер {n}",
      sr: "Ваш потпис је број {n}",
      hr: "Vaš potpis je broj {n}",
      da: "Din underskrift er nummer {n}",
      fi: "Allekirjoituksesi on numero {n}",
      no: "Signaturen din er nummer {n}",
      sk: "Váš podpis má číslo {n}",
      be: "Ваш подпіс мае нумар {n}",
      hy: "Ձեր ստորագրության համարն է {n}",
      ka: "თქვენი ხელმოწერის ნომერია {n}",
      ti: "ፊርማኹም ቁጽሪ {n} እዩ",
      ln: "Sinyatili na yo ezali motango {n}"
    },
    headline: {
      he: 'הצעד הבא: להסביר לשני אנשים',
      en: 'Next step: explain it to two people',
      ar: 'الخطوة التالية: اشرحها لشخصين',
      fa: 'گام بعدی: آن را برای دو نفر توضیح دهید',
      es: 'Siguiente paso: explícaselo a dos personas',
      fr: "Prochaine étape : l'expliquer à deux personnes",
      de: 'Nächster Schritt: Erkläre es zwei Menschen',
      hu: 'Következő lépés: magyarázd el két embernek',
      ru: 'Следующий шаг: объясните это двум людям',
      zh: '下一步：向两个人讲讲它',
      ja: '次のステップ：ふたりに説明しよう',
      pt: "Próximo passo: explique para duas pessoas",
      id: "Langkah berikutnya: jelaskan kepada dua orang",
      hi: "अगला कदम: इसे दो लोगों को समझाएँ",
      bn: "পরের ধাপ: দুজনকে বুঝিয়ে বলুন",
      ur: "اگلا قدم: اسے دو لوگوں کو سمجھائیں",
      tr: "Sonraki adım: bunu iki kişiye anlatın",
      vi: "Bước tiếp theo: giải thích cho hai người",
      it: "Prossimo passo: spiegalo a due persone",
      ko: "다음 걸음: 두 사람에게 설명해 주세요",
      fil: "Susunod na hakbang: ipaliwanag ito sa dalawang tao",
      sw: "Hatua inayofuata: waeleze watu wawili",
      ha: "Mataki na gaba: ka bayyana wa mutum biyu",
      jv: "Langkah sabanjuré: terangna marang wong loro",
      th: "ก้าวต่อไป: อธิบายให้คนสองคนฟัง",
      am: "ቀጣዩ እርምጃ፦ ለሁለት ሰዎች ያስረዱ",
      mr: "पुढचं पाऊल: हे दोघांना समजावून सांगा",
      te: "తదుపరి అడుగు: ఇద్దరికి వివరించండి",
      ta: "அடுத்த அடி: இருவருக்கு விளக்குங்கள்",
      gu: "આગળનું પગલું: બે જણને સમજાવો",
      kn: "ಮುಂದಿನ ಹೆಜ್ಜೆ: ಇಬ್ಬರಿಗೆ ವಿವರಿಸಿ",
      pa: "ਅਗਲਾ ਕਦਮ: ਇਹ ਦੋ ਜਣਿਆਂ ਨੂੰ ਸਮਝਾਓ",
      pnb: "اگلا قدم: ایہہ دو بندیاں نوں سمجھاؤ",
      pl: "Następny krok: wyjaśnij to dwóm osobom",
      uk: "Наступний крок: поясніть це двом людям",
      nl: "Volgende stap: leg het uit aan twee mensen",
      ro: "Pasul următor: explică asta la două persoane",
      ms: "Langkah seterusnya: terangkan kepada dua orang",
      yo: "Ìgbésẹ̀ tó kàn: ṣàlàyé rẹ̀ fún ènìyàn méjì",
      ig: "Nzọụkwụ ọzọ: kọwaara mmadụ abụọ ya",
      om: "Tarkaanfii itti aanu: kana nama lamaaf ibsi",
      uz: "Keyingi qadam: buni ikki kishiga tushuntiring",
      az: "Növbəti addım: bunu iki nəfərə izah edin",
      my: "နောက်တစ်လှမ်း: လူနှစ်ဦးကို ရှင်းပြပါ",
      or: "ପରବର୍ତ୍ତୀ ପଦକ୍ଷେପ: ଏହା ଦୁଇ ଜଣଙ୍କୁ ବୁଝାନ୍ତୁ",
      ml: "അടുത്ത ചുവട്: ഇത് രണ്ടു പേർക്ക് വിശദീകരിക്കുക",
      ne: "अर्को कदम: यो कुरा दुई जनालाई बुझाउनुहोस्",
      si: "ඊළඟ පියවර: මෙය දෙදෙනෙකුට පැහැදිලි කරන්න",
      ps: "راتلونکی ګام: دا دوو کسانو ته تشریح کړئ",
      ckb: "هەنگاوی داهاتوو: ئەمە بۆ دوو کەس ڕوون بکەرەوە",
      ku: "Gava din: vê ji du kesan re rave bike",
      su: "Léngkah salajengna: jelaskeun ka dua jalma",
      el: "Επόμενο βήμα: εξήγησέ το σε δύο ανθρώπους",
      cs: "Další krok: vysvětlete to dvěma lidem",
      sv: "Nästa steg: förklara det för två personer",
      kk: "Келесі қадам: мұны екі адамға түсіндіріңіз",
      zu: "Isinyathelo esilandelayo: kuchazele abantu ababili",
      xh: "Inyathelo elilandelayo: kucacisele abantu ababini",
      so: "Tallaabada xigta: u sharax laba qof",
      rw: "Intambwe ikurikira: bisobanurire abantu babiri",
      sn: "Nhanho inotevera: tsanangurira vanhu vaviri",
      km: "ជំហានបន្ទាប់៖ ពន្យល់វាដល់មនុស្សពីរនាក់",
      bg: "Следващата стъпка: обяснете го на двама души",
      sr: "Следећи корак: објасните то двема особама",
      hr: "Sljedeći korak: objasnite to dvjema osobama",
      da: "Næste skridt: forklar det for to mennesker",
      fi: "Seuraava askel: kerro tästä kahdelle ihmiselle",
      no: "Neste steg: forklar det for to mennesker",
      sk: "Ďalší krok: vysvetlite to dvom ľuďom",
      be: "Наступны крок: растлумачце гэта двум людзям",
      hy: "Հաջորդ քայլը՝ բացատրեք սա երկու մարդու",
      ka: "შემდეგი ნაბიჯი: აუხსენით ეს ორ ადამიანს",
      ti: "ዝቕጽል ስጉምቲ፡ ነዚ ንኽልተ ሰባት ኣረድኡ",
      ln: "Litambe oyo elandi: limbolela bato mibale yango"
    },
    sub: {
      he: 'ההסכמה עוברת הכי טוב מאדם לאדם. כדאי לשלוח את הקישור האישי לשני אנשים קרובים — ולדבר איתם על זה. כך, שניים־שניים, מגיעים לכל 8 מיליארד בני האדם.',
      en: 'The agreement travels best person to person. Send your personal link to two people close to you — and talk with them about it. Two by two, that is how we reach all 8 billion of us.',
      ar: 'تنتقل الاتفاقية على أفضل وجه من شخص إلى شخص. أرسل رابطك الشخصي إلى شخصين قريبين منك، وتحدّث معهما عنها. اثنين اثنين، هكذا نصل إلى ثمانية مليارات إنسان.',
      fa: 'این پیمان از آدمی به آدمی بهتر منتقل می‌شود. پیوند شخصی‌تان را برای دو نفر از نزدیکانتان بفرستید و دربارهٔ آن با آن‌ها گفت‌وگو کنید. دوتا دوتا، این‌گونه به هر هشت میلیارد نفر می‌رسیم.',
      es: 'El acuerdo viaja mejor de persona a persona. Envía tu enlace personal a dos personas cercanas y habla con ellas sobre él. De dos en dos, así llegamos a los 8.000 millones.',
      fr: "L'accord se transmet le mieux de personne à personne. Envoyez votre lien personnel à deux proches et parlez-en avec eux. Deux par deux, c'est ainsi que nous atteindrons les 8 milliards.",
      de: 'Die Vereinbarung verbreitet sich am besten von Mensch zu Mensch. Schick deinen persönlichen Link an zwei Menschen, die dir nahestehen – und sprich mit ihnen darüber. Zwei und zwei, so erreichen wir alle 8 Milliarden.',
      hu: 'A megállapodás emberről emberre terjed a legjobban. Küldd el a személyes linkedet két hozzád közel álló embernek, és beszélgess velük róla. Kettesével – így érjük el mind a 8 milliárdot.',
      ru: 'Соглашение лучше всего передаётся от человека к человеку. Отправьте свою личную ссылку двум близким людям — и поговорите с ними об этом. По двое — так мы дойдём до всех 8 миллиардов.',
      zh: '这份协议最好的传播方式是一个人传给一个人。把你的专属链接发给两位亲近的人，并和他们聊聊。两人接两人，我们就能抵达全部 80 亿人。',
      ja: 'この合意は、人から人へと伝わるのがいちばんです。あなた専用のリンクを身近なふたりに送り、話してみてください。ふたりずつ — そうして80億人すべてに届きます。',
      pt: "O acordo viaja melhor de pessoa para pessoa. Envie o seu link pessoal para duas pessoas próximas — e converse com elas sobre isso. De duas em duas, é assim que chegamos a todos os 8 bilhões.",
      id: "Kesepakatan ini paling baik menyebar dari orang ke orang. Kirim tautan pribadi Anda kepada dua orang terdekat — dan bicarakan bersama mereka. Dua demi dua, begitulah kita menjangkau 8 miliar manusia.",
      hi: "यह सहमति इंसान से इंसान तक सबसे अच्छी तरह पहुँचती है। अपना निजी लिंक अपने दो करीबी लोगों को भेजें — और उनसे इस बारे में बात करें। दो-दो करके ही हम सभी 8 अरब लोगों तक पहुँचेंगे।",
      bn: "এই সম্মতি মানুষ থেকে মানুষে সবচেয়ে ভালো ছড়ায়। আপনার ব্যক্তিগত লিংকটি কাছের দুজনকে পাঠান — এবং তাদের সঙ্গে এ নিয়ে কথা বলুন। দুজন-দুজন করেই আমরা ৮০০ কোটি মানুষের কাছে পৌঁছাব।",
      ur: "یہ رضامندی انسان سے انسان تک سب سے اچھی طرح پہنچتی ہے۔ اپنا ذاتی لنک اپنے دو قریبی لوگوں کو بھیجیں — اور ان سے اس بارے میں بات کریں۔ دو دو کر کے ہی ہم تمام 8 ارب انسانوں تک پہنچیں گے۔",
      tr: "Bu uzlaşı en iyi insandan insana yayılır. Kişisel bağlantınızı size yakın iki kişiye gönderin — ve onlarla bunun hakkında konuşun. İkişer ikişer, 8 milyarın hepsine böyle ulaşırız.",
      vi: "Bản đồng thuận lan tỏa tốt nhất từ người sang người. Hãy gửi liên kết cá nhân của bạn cho hai người thân thiết — và trò chuyện với họ về điều này. Cứ hai người một, đó là cách chúng ta đến được với cả 8 tỷ người.",
      it: "L'accordo viaggia meglio da persona a persona. Manda il tuo link personale a due persone a te vicine — e parlane con loro. Due alla volta, è così che arriviamo a tutti gli 8 miliardi.",
      ko: "이 합의는 사람에서 사람으로 가장 잘 전해집니다. 개인 링크를 가까운 두 사람에게 보내고, 이에 대해 이야기를 나눠 보세요. 두 명씩, 그렇게 우리는 80억 모두에게 닿습니다.",
      fil: "Pinakamabisang kumakalat ang kasunduan mula tao patungo sa tao. Ipadala ang iyong personal na link sa dalawang taong malapit sa iyo — at kausapin sila tungkol dito. Dalawa-dalawa, ganyan natin maaabot ang lahat ng 8 bilyon.",
      sw: "Makubaliano haya husafiri vizuri zaidi kutoka mtu hadi mtu. Tuma kiungo chako binafsi kwa watu wawili wa karibu yako — na mzungumze kuhusu jambo hili. Wawili wawili, hivyo ndivyo tutawafikia wote bilioni 8.",
      ha: "Wannan yarjejeniya tana yaɗuwa mafi kyau daga mutum zuwa mutum. Aika hanyar haɗinka ta musamman ga mutum biyu na kusa da kai — kuma ku tattauna game da ita. Biyu-biyu, haka za mu kai ga dukkan mutane biliyan 8.",
      jv: "Kasepakatan iki paling apik nyebar saka wong menyang wong. Kirimen pranala pribadimu marang wong loro sing cedhak karo kowé — lan rembugan bab iki karo wong-wong mau. Loro-loro, mangkono carané kita tekan kabèh 8 milyar manungsa.",
      th: "ข้อตกลงนี้เดินทางได้ดีที่สุดจากคนสู่คน ส่งลิงก์ส่วนตัวของคุณให้คนใกล้ตัวสองคน — แล้วคุยกับพวกเขาเรื่องนี้ ทีละสองคน นี่แหละคือวิธีที่เราจะไปถึงทั้ง 8 พันล้านคน",
      am: "ይህ ስምምነት በተሻለ የሚጓዘው ከሰው ወደ ሰው ነው። የግል ሊንክዎን ለሁለት የቅርብ ሰዎች ይላኩ — ስለዚህም ያነጋግሯቸው። ሁለት ሁለት እያልን፣ በዚህ መንገድ ሁሉንም 8 ቢሊዮን ሰዎች እንደርሳለን።",
      mr: "ही सहमती माणसाकडून माणसाकडे सर्वात चांगली पोहोचते. तुमची वैयक्तिक लिंक तुमच्या जवळच्या दोघांना पाठवा — आणि त्यांच्याशी याबद्दल बोला. दोघा-दोघांनी, अशाच प्रकारे आपण सर्व 8 अब्ज लोकांपर्यंत पोहोचू.",
      te: "ఈ ఒప్పందం మనిషి నుండి మనిషికి ఉత్తమంగా చేరుతుంది. మీ వ్యక్తిగత లింక్‌ను మీకు దగ్గరైన ఇద్దరికి పంపండి — వారితో దీని గురించి మాట్లాడండి. ఇద్దరిద్దరుగా, ఇలాగే మనం మొత్తం 800 కోట్ల మందిని చేరుకుంటాం.",
      ta: "இந்த ஒப்பந்தம் மனிதரிடமிருந்து மனிதருக்குச் சிறப்பாகப் பரவுகிறது. உங்கள் தனிப்பட்ட இணைப்பை உங்களுக்கு நெருக்கமான இருவருக்கு அனுப்புங்கள் — அவர்களுடன் இதைப் பற்றிப் பேசுங்கள். இருவர் இருவராக, இப்படித்தான் 800 கோடி பேரையும் அடைவோம்.",
      gu: "આ સંમતિ માણસથી માણસ સુધી સૌથી સારી રીતે પહોંચે છે. તમારી વ્યક્તિગત લિંક તમારી નજીકના બે જણને મોકલો — અને તેમની સાથે આ વિશે વાત કરો. બે-બે કરીને, આ રીતે જ આપણે બધા 8 અબજ લોકો સુધી પહોંચીશું.",
      kn: "ಈ ಒಪ್ಪಂದ ಮನುಷ್ಯನಿಂದ ಮನುಷ್ಯನಿಗೆ ಅತ್ಯುತ್ತಮವಾಗಿ ತಲುಪುತ್ತದೆ. ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಲಿಂಕನ್ನು ನಿಮಗೆ ಹತ್ತಿರದ ಇಬ್ಬರಿಗೆ ಕಳುಹಿಸಿ — ಮತ್ತು ಅವರೊಂದಿಗೆ ಇದರ ಬಗ್ಗೆ ಮಾತನಾಡಿ. ಇಬ್ಬಿಬ್ಬರಾಗಿ, ಹೀಗೆಯೇ ನಾವು ಎಲ್ಲ 800 ಕೋಟಿ ಜನರನ್ನು ತಲುಪುತ್ತೇವೆ.",
      pa: "ਇਹ ਸਹਿਮਤੀ ਇਨਸਾਨ ਤੋਂ ਇਨਸਾਨ ਤੱਕ ਸਭ ਤੋਂ ਵਧੀਆ ਪਹੁੰਚਦੀ ਹੈ। ਆਪਣਾ ਨਿੱਜੀ ਲਿੰਕ ਆਪਣੇ ਦੋ ਨੇੜਲੇ ਜਣਿਆਂ ਨੂੰ ਭੇਜੋ — ਅਤੇ ਉਨ੍ਹਾਂ ਨਾਲ ਇਸ ਬਾਰੇ ਗੱਲ ਕਰੋ। ਦੋ-ਦੋ ਕਰਕੇ, ਇਸੇ ਤਰ੍ਹਾਂ ਅਸੀਂ ਸਾਰੇ 8 ਅਰਬ ਲੋਕਾਂ ਤੱਕ ਪਹੁੰਚਾਂਗੇ।",
      pnb: "ایہہ رضامندی انسان توں انسان تیک سب توں چنگی طرح اپڑدی اے۔ اپنا ذاتی لنک اپنے دو نیڑلے بندیاں نوں بھیجو — تے اوہناں نال ایس بارے گل کرو۔ دو دو کر کے، انج ای اسیں سارے 8 ارب لوکاں تیک اپڑاں گے۔",
      pl: "Porozumienie najlepiej wędruje od człowieka do człowieka. Wyślij swój osobisty link dwóm bliskim osobom — i porozmawiaj z nimi o tym. Dwójkami, tak dotrzemy do wszystkich 8 miliardów.",
      uk: "Згода найкраще мандрує від людини до людини. Надішліть своє особисте посилання двом близьким людям — і поговоріть із ними про це. Двійками ми дійдемо до всіх 8 мільярдів.",
      nl: "Instemming reist het best van mens tot mens. Stuur je persoonlijke link naar twee mensen die je na staan — en praat er met hen over. Twee aan twee bereiken we alle 8 miljard.",
      ro: "Acordul călătorește cel mai bine de la om la om. Trimite linkul tău personal la două persoane apropiate — și vorbește cu ele despre asta. Doi câte doi, ajungem la toți cei 8 miliarde.",
      ms: "Persetujuan paling baik bergerak dari orang ke orang. Hantar pautan peribadi anda kepada dua orang yang rapat — dan berbual dengan mereka tentangnya. Dua demi dua, kita akan sampai kepada kesemua 8 bilion.",
      yo: "Ìfọwọ́sí ń rìn dáadáa jùlọ láti ọ̀dọ̀ ènìyàn sí ènìyàn. Fi ìjápọ̀ tìrẹ ránṣẹ́ sí ènìyàn méjì tó sún mọ́ ọ — kí o sì bá wọn sọ̀rọ̀ nípa rẹ̀. Méjì-méjì, a máa dé ọ̀dọ̀ gbogbo ènìyàn bílíọ̀nù 8.",
      ig: "Nkwenye na-aga nke ọma site n'aka mmadụ gaa n'aka mmadụ. Ziga njikọ gị nye mmadụ abụọ dị gị nso — ma soro ha kparịta ya. Abụọ abụọ, anyị ga-eru mmadụ ijeri 8 niile.",
      om: "Walii galteen nama irraa gara namaatti haala gaariin deema. Liinkii dhuunfaa kee nama lama siif dhiyoo ta'aniif ergi — waa'ee isaas isaan waliin haasa'i. Lama lamaan, namoota biiliyoona 8 hunda ni geenya.",
      uz: "Rozilik odamdan odamga eng yaxshi tarqaladi. Shaxsiy havolangizni ikki yaqin kishiga yuboring — va ular bilan bu haqda gaplashing. Ikkitadan-ikkitadan, biz barcha 8 milliardga yetamiz.",
      az: "Razılıq insandan insana ən yaxşı yayılır. Şəxsi keçidinizi iki yaxın insana göndərin — və onlarla bu barədə danışın. İki-iki, bütün 8 milyarda çatacağıq.",
      my: "သဘောတူညီမှုသည် လူတစ်ဦးမှ လူတစ်ဦးသို့ အကောင်းဆုံး ကူးစက်သည်။ သင့်ကိုယ်ပိုင်လင့်ခ်ကို ရင်းနှီးသူ နှစ်ဦးထံ ပို့ပါ — ၎င်းတို့နှင့် ဤအကြောင်း စကားပြောပါ။ နှစ်ဦးစီ၊ နှစ်ဦးစီဖြင့် လူ ကုဋေ 800 လုံးဆီ ရောက်မည်။",
      or: "ସହମତି ମଣିଷରୁ ମଣିଷକୁ ସବୁଠାରୁ ଭଲ ଯାଏ। ଆପଣଙ୍କ ବ୍ୟକ୍ତିଗତ ଲିଙ୍କ୍ ଦୁଇ ଜଣ ନିକଟ ଲୋକଙ୍କୁ ପଠାନ୍ତୁ — ଏବଂ ସେମାନଙ୍କ ସହ ଏ ବିଷୟରେ କଥା ହୁଅନ୍ତୁ। ଦୁଇ ଦୁଇ କରି ଆମେ ସମସ୍ତ 8 ଶହ କୋଟିଙ୍କ ପାଖରେ ପହଞ୍ଚିବା।",
      ml: "സമ്മതം ഏറ്റവും നന്നായി പകരുന്നത് മനുഷ്യനിൽനിന്ന് മനുഷ്യനിലേക്കാണ്. നിങ്ങളുടെ വ്യക്തിഗത ലിങ്ക് അടുപ്പമുള്ള രണ്ടു പേർക്ക് അയയ്ക്കുക — അവരോട് ഇതിനെക്കുറിച്ച് സംസാരിക്കുക. രണ്ടു രണ്ടായി, നാം 800 കോടി പേരിലും എത്തും.",
      ne: "सहमति मान्छेबाट मान्छेमा सबैभन्दा राम्रोसँग फैलिन्छ। आफ्नो व्यक्तिगत लिङ्क दुई नजिकका मानिसलाई पठाउनुहोस् — र उनीहरूसँग यसबारे कुरा गर्नुहोस्। दुई-दुई गर्दै हामी सबै 8 अर्बसम्म पुग्ने छौँ।",
      si: "එකඟතාව වඩාත් හොඳින් ගමන් කරන්නේ මිනිසාගෙන් මිනිසාටයි. ඔබේ පුද්ගලික සබැඳිය ඔබට සමීප දෙදෙනෙකුට යවන්න — ඔවුන් සමඟ ඒ ගැන කතා කරන්න. දෙක දෙක, අපි බිලියන 8 දෙනාටම ළඟා වන්නෙමු.",
      ps: "موافقه تر ټولو ښه له انسان نه انسان ته ځي. خپل شخصي لینک دوو نږدې کسانو ته ولېږئ — او له هغوی سره پرې خبرې وکړئ. دوه دوه، موږ به ټولو 8 میلیارده انسانانو ته ورسېږو.",
      ckb: "ڕەزامەندی باشترین شێوە لە مرۆڤەوە بۆ مرۆڤ دەگوازرێتەوە. بەستەری کەسیی خۆت بۆ دوو کەسی نزیک بنێرە — و لەگەڵیان قسەی لەسەر بکە. دوو دوو، دەگەینە هەموو 8 ملیار مرۆڤەکە.",
      ku: "Razîbûn herî baş ji mirov bo mirov digere. Girêdana xwe ya kesane ji du kesên nêzîkî xwe re bişîne — û bi wan re li ser vê biaxive. Du bi du, em ê bigihîjin hemû 8 milyar mirovan.",
      su: "Kasapukan pangalusna ngaliwat ti jalma ka jalma. Kirim tumbu pribadi anjeun ka dua jalma anu deukeut — sarta ngobrol jeung maranéhna ngeunaan ieu. Dua-dua, urang bakal nepi ka sakabéh 8 miliar jalma.",
      el: "Η συμφωνία ταξιδεύει καλύτερα από άνθρωπο σε άνθρωπο. Στείλε τον προσωπικό σου σύνδεσμο σε δύο κοντινούς σου ανθρώπους — και μίλησε μαζί τους γι' αυτό. Δύο-δύο, έτσι θα φτάσουμε και στα 8 δισεκατομμύρια.",
      cs: "Dohoda se nejlépe šíří od člověka k člověku. Pošlete svůj osobní odkaz dvěma blízkým lidem — a promluvte si s nimi o tom. Po dvou, tak se dostaneme ke všem 8 miliardám.",
      sv: "Avtalet sprids bäst från människa till människa. Skicka din personliga länk till två personer som står dig nära — och prata med dem om det. Två och två, så når vi alla 8 miljarder.",
      kk: "Келісім адамнан адамға жақсы тарайды. Жеке сілтемеңізді жақын екі адамға жіберіп, олармен бұл туралы сөйлесіңіз. Екі-екіден — осылай барлық 8 миллиард адамға жетеміз.",
      zu: "Isivumelwano sihamba kahle kakhulu kusuka komunye umuntu kuya komunye. Thumela isixhumanisi sakho siqu kubantu ababili abaseduze kwakho — bese ukhuluma nabo ngakho. Ababili ngababili, yile ndlela esizofinyelela ngayo kubo bonke abayizigidigidi ezi-8.",
      xh: "Isivumelwano sihamba kakuhle ukusuka komnye umntu ukuya komnye. Thumela ikhonkco lakho kubantu ababini abasondeleyo kuwe — uze uthethe nabo ngako. Ababini ngababini, yile ndlela esiza kufikelela ngayo kubo bonke abaziibhiliyoni ezisi-8.",
      so: "Heshiisku sida ugu wanaagsan wuxuu ka gudbaa qof ilaa qof. U dir xiriirkaaga gaarka ah laba qof oo kuu dhow — oo kala hadal arrintan. Laba laba, sidaas ayaan ku gaari doonnaa dhammaan 8 bilyan.",
      rw: "Amasezerano agenda neza iyo ava ku muntu agana ku wundi. Ohereza umurongo wawe bwite ku bantu babiri ba hafi yawe — kandi muganire kuri ibi. Babiri babiri, ni ko tuzagera kuri twese miliyari 8.",
      sn: "Chibvumirano chinofamba zvakanaka kubva kumunhu kuenda kumunhu. Tumira link yako kuvanhu vaviri vari pedyo newe — uye utaure navo nezvazvo. Vaviri nevaviri, ndizvo zvatichasvika kune vose mabhiriyoni masere.",
      km: "កិច្ចព្រមព្រៀងធ្វើដំណើរបានល្អបំផុតពីមនុស្សម្នាក់ទៅម្នាក់។ ផ្ញើតំណផ្ទាល់ខ្លួនរបស់អ្នកទៅមនុស្សពីរនាក់ដែលនៅជិតអ្នក — ហើយនិយាយជាមួយពួកគេអំពីរឿងនេះ។ ពីរៗ នេះជារបៀបដែលយើងនឹងទៅដល់មនុស្សទាំង 8 ពាន់លាន។",
      bg: "Споразумението се предава най-добре от човек на човек. Изпратете личната си връзка на двама близки хора — и поговорете с тях за това. Двама по двама — така ще стигнем до всички 8 милиарда.",
      sr: "Споразум најбоље путује од човека до човека. Пошаљите свој лични линк двема блиским особама — и разговарајте с њима о томе. Двоје по двоје, тако ћемо стићи до свих 8 милијарди.",
      hr: "Sporazum najbolje putuje od čovjeka do čovjeka. Pošaljite svoju osobnu poveznicu dvjema bliskim osobama — i razgovarajte s njima o tome. Dvoje po dvoje, tako ćemo doći do svih 8 milijardi.",
      da: "Aftalen rejser bedst fra menneske til menneske. Send dit personlige link til to mennesker, du er tæt på — og tal med dem om det. To og to, sådan når vi alle 8 milliarder.",
      fi: "Sopimus kulkee parhaiten ihmiseltä ihmiselle. Lähetä henkilökohtainen linkkisi kahdelle läheiselle ihmiselle — ja puhu heidän kanssaan siitä. Kaksi kerrallaan, niin tavoitamme kaikki 8 miljardia.",
      no: "Avtalen reiser best fra menneske til menneske. Send den personlige lenken din til to mennesker du står nær — og snakk med dem om det. To og to, slik når vi alle 8 milliarder.",
      sk: "Dohoda sa najlepšie šíri od človeka k človeku. Pošlite svoj osobný odkaz dvom blízkym ľuďom — a porozprávajte sa s nimi o tom. Dvaja a dvaja — tak sa dostaneme ku všetkým 8 miliardám.",
      be: "Згода лепш за ўсё перадаецца ад чалавека да чалавека. Дашліце сваю асабістую спасылку двум блізкім людзям — і пагаварыце з імі пра гэта. Па двое — так мы дойдзем да ўсіх 8 мільярдаў.",
      hy: "Համաձայնությունը լավագույնս տարածվում է մարդուց մարդ։ Ուղարկեք ձեր անձնական հղումը երկու մտերիմ մարդու և խոսեք նրանց հետ այդ մասին։ Երկու-երկու՝ այսպես կհասնենք բոլոր 8 միլիարդին։",
      ka: "შეთანხმება საუკეთესოდ ადამიანიდან ადამიანზე ვრცელდება. გაუგზავნეთ თქვენი პირადი ბმული ორ ახლობელ ადამიანს და ესაუბრეთ მათ ამის შესახებ. ორ-ორად — ასე მივაღწევთ ყველა 8 მილიარდს.",
      ti: "ስምምዕ ካብ ሰብ ናብ ሰብ ብዝበለጸ ይዝርጋሕ። ውልቃዊ መላግቦኹም ናብ ክልተ ቀረባ ሰባት ስደዱ፡ ብዛዕባኡ ድማ ምስኦም ተዘራረቡ። ክልተ ክልተ፡ ከምኡ ኢና ናብ ኩሎም 8 ቢልዮን ንበጽሕ።",
      ln: "Boyokani epalanganaka malamu koleka uta na moto kino na moto. Tindá lien na yo ya moto ye moko epai ya bato mibale ya pene na yo — mpe solola na bango likambo yango. Mibale mibale — ndenge wana nde tokokóma epai ya bato nyonso miliare 8."
    },
    math: {
      he: '33 סבבים של „כל אחד מביא שניים” = כל האנושות',
      en: '33 rounds of “everyone brings two” = all of humanity',
      ar: '33 جولة من «كلٌّ يُحضر اثنين» = البشرية كلها',
      fa: '۳۳ دور «هر کس دو نفر می‌آورد» = همهٔ بشریت',
      es: '33 rondas de «cada uno trae a dos» = toda la humanidad',
      fr: '33 tours de « chacun en amène deux » = toute l’humanité',
      de: '33 Runden „jeder bringt zwei“ = die ganze Menschheit',
      hu: '33 kör „mindenki hoz kettőt” = az egész emberiség',
      ru: '33 круга «каждый приводит двоих» = всё человечество',
      zh: '33 轮“每人带来两人” = 全人类',
      ja: '「ひとりがふたりを連れてくる」を33回 = 全人類',
      pt: "33 rodadas de “cada um traz dois” = toda a humanidade",
      id: "33 putaran “setiap orang mengajak dua” = seluruh umat manusia",
      hi: "“हर कोई दो को लाए” के 33 चक्र = पूरी मानवता",
      bn: "“প্রত্যেকে দুজনকে আনুন”-এর ৩৩ দফা = সমগ্র মানবজাতি",
      ur: "“ہر کوئی دو کو لائے” کے 33 دور = پوری انسانیت",
      tr: "33 tur “herkes iki kişi getirsin” = tüm insanlık",
      vi: "33 vòng “mỗi người mời hai người” = toàn nhân loại",
      it: "33 giri di “ognuno ne porta due” = tutta l'umanità",
      ko: "“모두가 두 명씩” 33단계 = 온 인류",
      fil: "33 ikot ng “bawat isa ay magdala ng dalawa” = buong sangkatauhan",
      sw: "Mizunguko 33 ya “kila mtu alete wawili” = binadamu wote",
      ha: "Zagaye 33 na “kowa ya kawo biyu” = dukkan 'yan Adam",
      jv: "33 puteran “saben wong ngajak loro” = kabèh manungsa",
      th: "33 รอบของ “ทุกคนชวนสองคน” = มนุษยชาติทั้งหมด",
      am: "33 ዙሮች የ“እያንዳንዱ ሁለት ያምጣ” = መላው የሰው ልጅ",
      mr: "“प्रत्येकाने दोघांना आणावं” च्या 33 फेऱ्या = संपूर्ण मानवजात",
      te: "“ప్రతి ఒక్కరూ ఇద్దరిని తేవాలి” 33 దశలు = మానవజాతి మొత్తం",
      ta: "“ஒவ்வொருவரும் இருவரை அழைக்க” 33 சுற்றுகள் = மனிதகுலம் முழுவதும்",
      gu: "“દરેક બે જણને લાવે” ના 33 ફેરા = સમગ્ર માનવજાત",
      kn: "“ಪ್ರತಿಯೊಬ್ಬರೂ ಇಬ್ಬರನ್ನು ತರಲಿ” 33 ಸುತ್ತುಗಳು = ಇಡೀ ಮಾನವಕುಲ",
      pa: "“ਹਰ ਕੋਈ ਦੋ ਲਿਆਵੇ” ਦੇ 33 ਗੇੜ = ਸਾਰੀ ਮਨੁੱਖਤਾ",
      pnb: "“ہر کوئی دو لیاوے” دے 33 گیڑے = ساری انسانیت",
      pl: "33 rundy „każda osoba przyprowadza dwie” = cała ludzkość",
      uk: "33 кола «кожна людина приводить двох» = все людство",
      nl: "33 rondes van „ieder brengt er twee mee” = de hele mensheid",
      ro: "33 de runde de „fiecare persoană aduce două” = întreaga omenire",
      ms: "33 pusingan \"setiap orang membawa dua\" = seluruh umat manusia",
      yo: "Ìyípo 33 ti «ẹnì kọ̀ọ̀kan mú méjì wá» = gbogbo ọmọ aráyé",
      ig: "Agba 33 nke «onye ọ bụla akpọta abụọ» = mmadụ niile nọ n'ụwa",
      om: "Marsaa 33 «namni hundi nama lama fida» = dhala namaa hunda",
      uz: "33 davra «har kim ikki kishini olib keladi» = butun insoniyat",
      az: "33 dövrə «hər kəs iki nəfər gətirir» = bütün bəşəriyyət",
      my: "«လူတိုင်း နှစ်ဦးစီ ခေါ်လာ» 33 ကြိမ် = လူသားအားလုံး",
      or: "«ପ୍ରତ୍ୟେକ ଦୁଇ ଜଣଙ୍କୁ ଆଣନ୍ତି»ର 33 ପର୍ଯ୍ୟାୟ = ସମଗ୍ର ମାନବଜାତି",
      ml: "«ഓരോരുത്തരും രണ്ടു പേരെ കൊണ്ടുവരുന്ന» 33 ഘട്ടങ്ങൾ = മനുഷ്യരാശി മുഴുവൻ",
      ne: "«हरेकले दुई जना ल्याउने» 33 चरण = सम्पूर्ण मानवजाति",
      si: "«සෑම කෙනෙක්ම දෙදෙනෙකු ගෙනෙන» වට 33 = මුළු මනුෂ්‍ය වර්ගයාම",
      ps: "33 پړاوه «هر څوک دوه کسان راولي» = ټول بشریت",
      ckb: "33 خولی «هەر کەسێک دوو کەس دەهێنێت» = هەموو مرۆڤایەتی",
      ku: "33 gerrên \"her kes du kesan tîne\" = hemû mirovahî",
      su: "33 puteran \"unggal jalma mawa dua\" = sakabéh umat manusa",
      el: "33 γύροι «ο καθένας φέρνει δύο» = όλη η ανθρωπότητα",
      cs: "33 kol „každý přivede dva“ = celé lidstvo",
      sv: "33 varv av ”alla tar med två” = hela mänskligheten",
      kk: "«Әркім екі адам әкеледі» деген 33 айналым = бүкіл адамзат",
      zu: "Imijikelezo engu-33 ka-“wonke umuntu uletha ababili” = sonke isintu",
      xh: "Imijikelo engama-33 ka-“wonke umntu uzisa ababini” = lonke uluntu",
      so: "33 wareeg oo ah “qof walba wuxuu keenaa laba” = aadanaha oo dhan",
      rw: "Inshuro 33 za “buri wese azana babiri” = abantu bose",
      sn: "Kutenderera 33 kwe“munhu wese anounza vaviri” = vanhu vose",
      km: "33 ជុំនៃ «ម្នាក់ៗនាំមកពីរនាក់» = មនុស្សជាតិទាំងមូល",
      bg: "33 кръга „всеки довежда двама“ = цялото човечество",
      sr: "33 круга „свако доведе двоје“ = цело човечанство",
      hr: "33 kruga „svatko dovede dvoje” = cijelo čovječanstvo",
      da: "33 runder af »alle tager to med« = hele menneskeheden",
      fi: "33 kierrosta ”jokainen tuo kaksi” = koko ihmiskunta",
      no: "33 runder med «alle tar med to» = hele menneskeheten",
      sk: "33 kôl „každý privedie dvoch“ = celé ľudstvo",
      be: "33 кругі «кожны прыводзіць дваіх» = усё чалавецтва",
      hy: "«Յուրաքանչյուրը բերում է երկուսի» 33 շրջան = ողջ մարդկությունը",
      ka: "„ყველას მოჰყავს ორი“ — 33 წრე = მთელი კაცობრიობა",
      ti: "33 ዙርያ «ነፍሲ ወከፍ ክልተ የምጽእ» = ብዘሎ ደቂ ሰብ",
      ln: "Mbala 33 ya «moto nyonso amemi bato mibale» = bato nyonso ya mokili"
    },
    message: {
      he: 'חתמתי על ההסכמה העולמית לחירות ולשלום. חשוב לי לשמוע מה דעתך — קריאה של דקה:',
      en: "I signed the global agreement for freedom and peace. I'd really like to hear what you think — it's a one-minute read:",
      ar: 'وقّعتُ على الاتفاقية العالمية للحرية والسلام، ويهمّني أن أسمع رأيك — قراءتها تستغرق دقيقة:',
      fa: 'پیمان جهانی آزادی و صلح را امضا کردم و دوست دارم نظر تو را هم بدانم — خواندنش یک دقیقه طول می‌کشد:',
      es: 'Firmé el acuerdo mundial por la libertad y la paz. Me encantaría saber qué piensas — se lee en un minuto:',
      fr: "J'ai signé l'accord mondial pour la liberté et la paix. J'aimerais vraiment savoir ce que tu en penses — ça se lit en une minute :",
      de: 'Ich habe die weltweite Vereinbarung für Freiheit und Frieden unterschrieben. Mich interessiert sehr, was du denkst – in einer Minute gelesen:',
      hu: 'Aláírtam a szabadságért és békéért szóló világméretű megállapodást. Nagyon kíváncsi vagyok, mit gondolsz róla – egy perc elolvasni:',
      ru: 'Я подписал(а) всемирное соглашение за свободу и мир. Мне очень важно услышать твоё мнение — читается за минуту:',
      zh: '我签署了为自由与和平而立的全球协议，很想听听你的看法——一分钟就能读完：',
      ja: '自由と平和のための世界的な合意に署名しました。あなたの考えをぜひ聞かせてください — 1分で読めます：',
      pt: "Assinei o acordo mundial pela liberdade e pela paz. Queria muito saber o que você acha — é uma leitura de um minuto:",
      id: "Saya sudah menandatangani kesepakatan global untuk kebebasan dan perdamaian. Saya ingin sekali tahu pendapatmu — cuma satu menit untuk dibaca:",
      hi: "मैंने स्वतंत्रता और शांति के लिए विश्वव्यापी सहमति पर हस्ताक्षर किए हैं। मैं सच में जानना चाहता/चाहती हूँ कि आप क्या सोचते हैं — पढ़ने में बस एक मिनट लगेगा:",
      bn: "আমি স্বাধীনতা ও শান্তির জন্য বিশ্বব্যাপী সম্মতিতে স্বাক্ষর করেছি। আপনি কী ভাবেন, তা জানতে খুব ইচ্ছে করছে — পড়তে মাত্র এক মিনিট লাগবে:",
      ur: "میں نے آزادی اور امن کے لیے عالمی رضامندی پر دستخط کیے ہیں۔ مجھے واقعی جاننا ہے کہ آپ کیا سوچتے ہیں — پڑھنے میں بس ایک منٹ لگے گا:",
      tr: "Özgürlük ve barış için dünya uzlaşısını imzaladım. Ne düşündüğünü gerçekten merak ediyorum — okuması bir dakika:",
      vi: "Mình vừa ký bản đồng thuận toàn cầu vì tự do và hòa bình. Mình rất muốn biết bạn nghĩ gì — đọc chỉ mất một phút:",
      it: "Ho firmato l'accordo mondiale per la libertà e la pace. Mi piacerebbe davvero sapere cosa ne pensi — si legge in un minuto:",
      ko: "자유와 평화를 위한 세계 합의에 서명했어요. 네 생각이 정말 궁금해 — 1분이면 읽을 수 있어:",
      fil: "Pumirma ako sa pandaigdigang kasunduan para sa kalayaan at kapayapaan. Gusto ko talagang malaman ang iniisip mo — isang minuto lang basahin:",
      sw: "Nimesaini makubaliano ya dunia kwa uhuru na amani. Ningependa sana kujua unaonaje — inasomwa kwa dakika moja:",
      ha: "Na sa hannu kan yarjejeniyar duniya don 'yanci da zaman lafiya. Ina so in ji ra'ayinka — karatun minti ɗaya ne kawai:",
      jv: "Aku wis tandha tangan kasepakatan donya kanggo kamardikan lan katentreman. Aku kepéngin ngerti panemumu — macané mung sak menit:",
      th: "ฉันลงนามในข้อตกลงโลกเพื่อเสรีภาพและสันติภาพแล้ว อยากรู้จริง ๆ ว่าคุณคิดอย่างไร — อ่านแค่นาทีเดียว:",
      am: "ለነጻነትና ለሰላም የዓለም ስምምነትን ፈርሜያለሁ። ምን እንደምታስብ በእውነት ማወቅ እፈልጋለሁ — ለማንበብ አንድ ደቂቃ ብቻ ነው፦",
      mr: "मी स्वातंत्र्य आणि शांततेसाठीच्या जागतिक सहमतीवर स्वाक्षरी केली आहे. तुम्हाला काय वाटतं ते मला खरंच जाणून घ्यायचं आहे — वाचायला फक्त एक मिनिट लागेल:",
      te: "స్వేచ్ఛ, శాంతి కోసం ప్రపంచ ఒప్పందంపై నేను సంతకం చేశాను. మీరు ఏమనుకుంటున్నారో నిజంగా తెలుసుకోవాలనుంది — చదవడానికి ఒక్క నిమిషం చాలు:",
      ta: "சுதந்திரத்திற்கும் அமைதிக்குமான உலக ஒப்பந்தத்தில் கையெழுத்திட்டேன். நீங்கள் என்ன நினைக்கிறீர்கள் என்று உண்மையிலேயே அறிய விரும்புகிறேன் — படிக்க ஒரு நிமிடம் போதும்:",
      gu: "મેં સ્વતંત્રતા અને શાંતિ માટેની વૈશ્વિક સંમતિ પર સહી કરી છે. તમે શું વિચારો છો તે મારે ખરેખર જાણવું છે — વાંચતાં ફક્ત એક મિનિટ લાગશે:",
      kn: "ಸ್ವಾತಂತ್ರ್ಯ ಮತ್ತು ಶಾಂತಿಗಾಗಿ ವಿಶ್ವ ಒಪ್ಪಂದಕ್ಕೆ ನಾನು ಸಹಿ ಮಾಡಿದ್ದೇನೆ. ನೀವು ಏನು ಯೋಚಿಸುತ್ತೀರಿ ಎಂದು ನಿಜವಾಗಿಯೂ ತಿಳಿಯಬೇಕಿದೆ — ಓದಲು ಒಂದೇ ನಿಮಿಷ ಸಾಕು:",
      pa: "ਮੈਂ ਆਜ਼ਾਦੀ ਅਤੇ ਅਮਨ ਲਈ ਵਿਸ਼ਵ ਸਹਿਮਤੀ 'ਤੇ ਦਸਤਖ਼ਤ ਕੀਤੇ ਹਨ। ਮੈਂ ਸੱਚਮੁੱਚ ਜਾਣਨਾ ਚਾਹੁੰਦਾ/ਚਾਹੁੰਦੀ ਹਾਂ ਕਿ ਤੁਸੀਂ ਕੀ ਸੋਚਦੇ ਹੋ — ਪੜ੍ਹਨ ਵਿੱਚ ਬੱਸ ਇੱਕ ਮਿੰਟ ਲੱਗੇਗਾ:",
      pnb: "میں آزادی تے امن لئی عالمی رضامندی اُتے دستخط کیتے نیں۔ میں سچی جاننا چاہندا/چاہندی آں کہ تُسیں کی سوچدے او — پڑھن وچ بس اک منٹ لگے گا:",
      pl: "Dołączam do światowego porozumienia na rzecz wolności i pokoju. Bardzo chcę wiedzieć, co o tym myślisz — czyta się w minutę:",
      uk: "Я долучаюся до світової згоди за свободу і мир. Дуже хочу знати, що ви про це думаєте — читається за хвилину:",
      nl: "Ik doe mee aan een wereldwijde overeenkomst voor vrijheid en vrede. Ik ben erg benieuwd wat jij ervan vindt — het leest in een minuut:",
      ro: "Mă alătur unui acord mondial pentru libertate și pace. Chiar vreau să știu ce crezi — se citește într-un minut:",
      ms: "Saya menyertai persetujuan sedunia untuk kebebasan dan keamanan. Saya ingin tahu pendapat anda — boleh dibaca dalam seminit:",
      yo: "Mo ń darapọ̀ mọ́ àdéhùn àgbáyé fún òmìnira àti àlàáfíà. Mo fẹ́ mọ ohun tí o rò nípa rẹ̀ — ìṣẹ́jú kan ni láti kà á:",
      ig: "Ana m esonye na nkwekọrịta ụwa maka nnwere onwe na udo. Achọrọ m ịma ihe ị chere banyere ya — ọ na-ewe otu nkeji ịgụ:",
      om: "Waliigaltee addunyaa bilisummaa fi nagaaf waliin makamaa jira. Waan ati itti yaaddu beekuu baay'een barbaada — daqiiqaa tokkotti dubbifama:",
      uz: "Men erkinlik va tinchlik uchun jahon kelishuviga qoʻshilyapman. Siz bu haqda nima deb oʻylashingizni juda bilgim keladi — bir daqiqada oʻqiladi:",
      az: "Mən azadlıq və sülh üçün dünya razılaşmasına qoşuluram. Bu barədə nə düşündüyünüzü çox bilmək istəyirəm — bir dəqiqəyə oxunur:",
      my: "လွတ်လပ်မှုနှင့် ငြိမ်းချမ်းရေးအတွက် ကမ္ဘာ့သဘောတူညီချက်တွင် ကျွန်ုပ် ပူးပေါင်းနေပါသည်။ သင် ဘယ်လိုထင်လဲ သိချင်ပါသည် — တစ်မိနစ်ဖြင့် ဖတ်နိုင်သည်:",
      or: "ମୁଁ ସ୍ୱାଧୀନତା ଓ ଶାନ୍ତି ପାଇଁ ବିଶ୍ୱ ସହମତିରେ ଯୋଗ ଦେଉଛି। ଆପଣ ଏ ବିଷୟରେ କ'ଣ ଭାବନ୍ତି ଜାଣିବାକୁ ଚାହେଁ — ଏକ ମିନିଟରେ ପଢ଼ିହେବ:",
      ml: "സ്വാതന്ത്ര്യത്തിനും സമാധാനത്തിനുമുള്ള ലോക ഉടമ്പടിയിൽ ഞാൻ ചേരുന്നു. നിങ്ങൾ ഇതിനെക്കുറിച്ച് എന്തു കരുതുന്നുവെന്ന് അറിയാൻ ആഗ്രഹമുണ്ട് — ഒരു മിനിറ്റിൽ വായിക്കാം:",
      ne: "म स्वतन्त्रता र शान्तिका लागि विश्व सहमतिमा जोडिँदैछु। तपाईं यसबारे के सोच्नुहुन्छ, जान्न धेरै मन छ — एक मिनेटमा पढिन्छ:",
      si: "මම නිදහස සහ සාමය සඳහා ලෝක එකඟතාවකට එක්වෙනවා. ඔබ ඒ ගැන සිතන්නේ කුමක්දැයි දැනගන්න කැමතියි — මිනිත්තුවකින් කියවිය හැක:",
      ps: "زه د آزادۍ او سولې لپاره له یوه نړیوال تړون سره یوځای کېږم. ډېر غواړم پوه شم چې تاسو یې په اړه څه فکر کوئ — په یوه دقیقه کې لوستل کېږي:",
      ckb: "من بەشداری ڕێککەوتنێکی جیهانی بۆ ئازادی و ئاشتی دەکەم. زۆرم پێخۆشە بزانم تۆ چی بیر دەکەیتەوە — لە یەک خولەکدا دەخوێنرێتەوە:",
      ku: "Ez tevlî lihevkirineke cîhanî ji bo azadî û aştiyê dibim. Ez pir dixwazim bizanim tu çi difikirî — di deqîqeyekê de tê xwendin:",
      su: "Abdi gabung kana kasapukan dunya pikeun kabébasan jeung katengtreman. Hayang pisan nyaho kumaha pamadegan anjeun — bisa dibaca dina samenit:",
      el: "Μπήκα στην παγκόσμια συμφωνία για την ελευθερία και την ειρήνη. Θα ήθελα πολύ να ακούσω τη γνώμη σου — διαβάζεται σε ένα λεπτό:",
      cs: "Připojuji se k celosvětové dohodě za svobodu a mír. Moc mě zajímá, co si o tom myslíš — přečteš to za minutu:",
      sv: "Jag har anslutit mig till det globala avtalet för frihet och fred. Jag vill gärna höra vad du tycker — det tar en minut att läsa:",
      kk: "Мен бостандық пен бейбітшілік үшін жаһандық келісімге қосылдым. Сенің пікіріңді білгім келеді — бір минутта оқылады:",
      zu: "Ngijoyine isivumelwano somhlaba wonke senkululeko nokuthula. Ngingathanda ukuzwa ukuthi ucabangani — kufundeka ngomzuzu owodwa:",
      xh: "Ndijoyine isivumelwano sehlabathi senkululeko noxolo. Ndingathanda ukuva ukuba ucinga ntoni — kufundeka ngomzuzu omnye:",
      so: "Waxaan ku biiray heshiiska caalamiga ah ee xorriyadda iyo nabadda. Aad baan u jeclaan lahaa inaan maqlo waxaad ka qabto — hal daqiiqo ayaa lagu akhriyaa:",
      rw: "Nifatanyije n'amasezerano y'isi yose ku bwisanzure n'amahoro. Nifuza cyane kumva icyo ubitekerezaho — bisomwa mu munota umwe:",
      sn: "Ndabatana nechibvumirano chenyika yose cherusununguko nerunyararo. Ndingada kunzwa zvaunofunga — chinoverengwa muminiti imwe:",
      km: "ខ្ញុំបានចូលរួមកិច្ចព្រមព្រៀងសកលដើម្បីសេរីភាព និងសន្តិភាព។ ខ្ញុំចង់ដឹងណាស់ថាអ្នកគិតយ៉ាងណា — អានបានក្នុងមួយនាទី៖",
      bg: "Присъединявам се към световното споразумение за свобода и мир. Много ми е интересно какво мислите — чете се за минута:",
      sr: "Придружујем се светском споразуму за слободу и мир. Баш ме занима шта мислите — чита се за минут:",
      hr: "Pridružujem se svjetskom sporazumu za slobodu i mir. Baš me zanima što mislite — čita se za minutu:",
      da: "Jeg er med i den globale aftale for frihed og fred. Jeg vil gerne høre, hvad du synes — den tager et minut at læse:",
      fi: "Liityn maailmanlaajuiseen sopimukseen vapauden ja rauhan puolesta. Haluaisin kuulla, mitä mieltä olet — sen lukee minuutissa:",
      no: "Jeg er med i den globale avtalen for frihet og fred. Jeg vil gjerne høre hva du synes — den tar et minutt å lese:",
      sk: "Pridávam sa ku globálnej dohode za slobodu a mier. Zaujíma ma tvoj názor — prečítanie zaberie minútu:",
      be: "Я далучаюся да сусветнай згоды за свабоду і мір. Мне цікава, што ты думаеш — чытаць хвіліну:",
      hy: "Ես միանում եմ ազատության և խաղաղության համաշխարհային համաձայնությանը։ Կուզենայի լսել քո կարծիքը՝ կարդալը մեկ րոպե է տևում․",
      ka: "ვუერთდები გლობალურ შეთანხმებას თავისუფლებისა და მშვიდობისთვის. მაინტერესებს შენი აზრი — წაკითხვას ერთი წუთი სჭირდება:",
      ti: "ኣብ ዓለምለኻዊ ስምምዕ ንናጽነትን ሰላምን እጽምበር ኣለኹ። ርእይቶኻ ክሰምዕ እደሊ — ንምንባቡ ሓንቲ ደቒቕ ጥራይ እዩ ዝወስድ፦",
      ln: "Nazali kosangana na boyokani ya mokili mobimba mpo na bonsomi mpe kimya. Nalingi koyoka makanisi na yo — kotánga yango ezwaka miniti moko:"
    },
    linkLabel: {
      he: 'הקישור האישי שלך', en: 'Your personal link', ar: 'رابطك الشخصي', fa: 'پیوند شخصی شما',
      es: 'Tu enlace personal', fr: 'Votre lien personnel', de: 'Dein persönlicher Link',
      hu: 'A személyes linked', ru: 'Ваша личная ссылка', zh: '你的专属链接', ja: 'あなた専用のリンク',
      pt: "Seu link pessoal",
      id: "Tautan pribadi Anda",
      hi: "आपका निजी लिंक",
      bn: "আপনার ব্যক্তিগত লিংক",
      ur: "آپ کا ذاتی لنک",
      tr: "Kişisel bağlantınız",
      vi: "Liên kết cá nhân của bạn",
      it: "Il tuo link personale",
      ko: "개인 링크",
      fil: "Ang iyong personal na link",
      sw: "Kiungo chako binafsi",
      ha: "Hanyar haɗinka ta musamman",
      jv: "Pranala pribadimu",
      th: "ลิงก์ส่วนตัวของคุณ",
      am: "የግል ሊንክዎ",
      mr: "तुमची वैयक्तिक लिंक",
      te: "మీ వ్యక్తిగత లింక్",
      ta: "உங்கள் தனிப்பட்ட இணைப்பு",
      gu: "તમારી વ્યક્તિગત લિંક",
      kn: "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಲಿಂಕ್",
      pa: "ਤੁਹਾਡਾ ਨਿੱਜੀ ਲਿੰਕ",
      pnb: "تہاڈا ذاتی لنک",
      pl: "Twój osobisty link",
      uk: "Ваше особисте посилання",
      nl: "Je persoonlijke link",
      ro: "Linkul tău personal",
      ms: "Pautan peribadi anda",
      yo: "Ìjápọ̀ tìrẹ",
      ig: "Njikọ gị",
      om: "Liinkii dhuunfaa kee",
      uz: "Shaxsiy havolangiz",
      az: "Şəxsi keçidiniz",
      my: "သင့်ကိုယ်ပိုင်လင့်ခ်",
      or: "ଆପଣଙ୍କ ବ୍ୟକ୍ତିଗତ ଲିଙ୍କ୍",
      ml: "നിങ്ങളുടെ വ്യക്തിഗത ലിങ്ക്",
      ne: "तपाईंको व्यक्तिगत लिङ्क",
      si: "ඔබේ පුද්ගලික සබැඳිය",
      ps: "ستاسو شخصي لینک",
      ckb: "بەستەری کەسیی تۆ",
      ku: "Girêdana te ya kesane",
      su: "Tumbu pribadi anjeun",
      el: "Ο προσωπικός σου σύνδεσμος",
      cs: "Váš osobní odkaz",
      sv: "Din personliga länk",
      kk: "Жеке сілтемеңіз",
      zu: "Isixhumanisi sakho siqu",
      xh: "Ikhonkco lakho",
      so: "Xiriirkaaga gaarka ah",
      rw: "Umurongo wawe bwite",
      sn: "Link yako",
      km: "តំណផ្ទាល់ខ្លួនរបស់អ្នក",
      bg: "Вашата лична връзка",
      sr: "Ваш лични линк",
      hr: "Vaša osobna poveznica",
      da: "Dit personlige link",
      fi: "Henkilökohtainen linkkisi",
      no: "Den personlige lenken din",
      sk: "Váš osobný odkaz",
      be: "Ваша асабістая спасылка",
      hy: "Ձեր անձնական հղումը",
      ka: "თქვენი პირადი ბმული",
      ti: "ውልቃዊ መላግቦኹም",
      ln: "Lien na yo ya moto ye moko"
    },
    whatsapp: {
      he: 'שליחה בוואטסאפ', en: 'Send on WhatsApp', ar: 'إرسال عبر واتساب', fa: 'ارسال در واتس‌اپ',
      es: 'Enviar por WhatsApp', fr: 'Envoyer sur WhatsApp', de: 'Per WhatsApp senden',
      hu: 'Küldés WhatsAppon', ru: 'Отправить в WhatsApp', zh: '通过 WhatsApp 发送', ja: 'WhatsAppで送る',
      pt: "Enviar pelo WhatsApp",
      id: "Kirim lewat WhatsApp",
      hi: "WhatsApp पर भेजें",
      bn: "হোয়াটসঅ্যাপে পাঠান",
      ur: "واٹس ایپ پر بھیجیں",
      tr: "WhatsApp'ta gönder",
      vi: "Gửi qua WhatsApp",
      it: "Invia su WhatsApp",
      ko: "WhatsApp으로 보내기",
      fil: "Ipadala sa WhatsApp",
      sw: "Tuma kwa WhatsApp",
      ha: "Aika ta WhatsApp",
      jv: "Kirim liwat WhatsApp",
      th: "ส่งทาง WhatsApp",
      am: "በWhatsApp ይላኩ",
      mr: "WhatsApp वर पाठवा",
      te: "WhatsApp లో పంపండి",
      ta: "WhatsApp இல் அனுப்புங்கள்",
      gu: "WhatsApp પર મોકલો",
      kn: "WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ",
      pa: "WhatsApp 'ਤੇ ਭੇਜੋ",
      pnb: "واٹس ایپ اُتے بھیجو",
      pl: "Wyślij przez WhatsApp",
      uk: "Надіслати у WhatsApp",
      nl: "Verstuur via WhatsApp",
      ro: "Trimite pe WhatsApp",
      ms: "Hantar melalui WhatsApp",
      yo: "Fi ránṣẹ́ lórí WhatsApp",
      ig: "Ziga na WhatsApp",
      om: "WhatsApp irratti ergi",
      uz: "WhatsApp orqali yuborish",
      az: "WhatsApp ilə göndərin",
      my: "WhatsApp ဖြင့် ပို့ပါ",
      or: "WhatsApp ରେ ପଠାନ୍ତୁ",
      ml: "WhatsApp-ൽ അയയ്ക്കുക",
      ne: "WhatsApp मा पठाउनुहोस्",
      si: "WhatsApp හරහා යවන්න",
      ps: "په WhatsApp یې ولېږئ",
      ckb: "لە ڕێگەی WhatsApp بینێرە",
      ku: "Bi WhatsAppê bişîne",
      su: "Kirim ngaliwatan WhatsApp",
      el: "Αποστολή μέσω WhatsApp",
      cs: "Poslat přes WhatsApp",
      sv: "Skicka via WhatsApp",
      kk: "WhatsApp арқылы жіберу",
      zu: "Thumela nge-WhatsApp",
      xh: "Thumela nge-WhatsApp",
      so: "Ku dir WhatsApp",
      rw: "Ohereza kuri WhatsApp",
      sn: "Tumira neWhatsApp",
      km: "ផ្ញើតាម WhatsApp",
      bg: "Изпратете в WhatsApp",
      sr: "Пошаљите на WhatsApp",
      hr: "Pošaljite na WhatsApp",
      da: "Send på WhatsApp",
      fi: "Lähetä WhatsAppissa",
      no: "Send på WhatsApp",
      sk: "Poslať cez WhatsApp",
      be: "Даслаць у WhatsApp",
      hy: "Ուղարկել WhatsApp-ով",
      ka: "გაგზავნა WhatsApp-ით",
      ti: "ብWhatsApp ስደድ",
      ln: "Tindá na WhatsApp"
    },
    telegram: { he: 'טלגרם', ar: 'تيليجرام', fa: 'تلگرام', en: 'Telegram' },
    email: {
      he: 'מייל', en: 'Email', ar: 'بريد إلكتروني', fa: 'ایمیل', es: 'Correo', fr: 'E-mail',
      de: 'E-Mail', hu: 'E-mail', ru: 'Почта', zh: '邮件', ja: 'メール',
      pt: "E-mail",
      id: "Email",
      hi: "ईमेल",
      bn: "ইমেইল",
      ur: "ای میل",
      tr: "E-posta",
      vi: "Email",
      it: "Email",
      ko: "이메일",
      fil: "Email",
      sw: "Barua pepe",
      ha: "Imel",
      jv: "Email",
      th: "อีเมล",
      am: "ኢሜይል",
      mr: "ईमेल",
      te: "ఈమెయిల్",
      ta: "மின்னஞ்சல்",
      gu: "ઈમેલ",
      kn: "ಇಮೇಲ್",
      pa: "ਈਮੇਲ",
      pnb: "ای میل",
      pl: "E-mail",
      uk: "Ел. пошта",
      nl: "E-mail",
      ro: "E-mail",
      ms: "E-mel",
      yo: "Ímeèlì",
      ig: "Email",
      om: "Imeelii",
      uz: "E-pochta",
      az: "E-poçt",
      my: "အီးမေးလ်",
      or: "ଇମେଲ୍",
      ml: "ഇമെയിൽ",
      ne: "इमेल",
      si: "ඊමේල්",
      ps: "برېښنالیک",
      ckb: "ئیمەیڵ",
      ku: "E-name",
      su: "Surélék",
      el: "Email",
      cs: "E-mail",
      sv: "E-post",
      kk: "Email",
      zu: "I-imeyili",
      xh: "I-imeyile",
      so: "Iimayl",
      rw: "Imeyili",
      sn: "Email",
      km: "អ៊ីមែល",
      bg: "Имейл",
      sr: "Имејл",
      hr: "E-pošta",
      da: "E-mail",
      fi: "Sähköposti",
      no: "E-post",
      sk: "E-mail",
      be: "Электронная пошта",
      hy: "Էլ. փոստ",
      ka: "ელფოსტა",
      ti: "ኢመይል",
      ln: "Imeli"
    },
    copy: {
      he: 'העתקת הקישור', en: 'Copy link', ar: 'نسخ الرابط', fa: 'کپی پیوند', es: 'Copiar enlace',
      fr: 'Copier le lien', de: 'Link kopieren', hu: 'Link másolása', ru: 'Скопировать ссылку',
      zh: '复制链接', ja: 'リンクをコピー',
      pt: "Copiar link",
      id: "Salin tautan",
      hi: "लिंक कॉपी करें",
      bn: "লিংক কপি করুন",
      ur: "لنک کاپی کریں",
      tr: "Bağlantıyı kopyala",
      vi: "Sao chép liên kết",
      it: "Copia il link",
      ko: "링크 복사",
      fil: "Kopyahin ang link",
      sw: "Nakili kiungo",
      ha: "Kwafi hanyar haɗi",
      jv: "Salin pranala",
      th: "คัดลอกลิงก์",
      am: "ሊንኩን ይቅዱ",
      mr: "लिंक कॉपी करा",
      te: "లింక్ కాపీ చేయండి",
      ta: "இணைப்பை நகலெடுக்கவும்",
      gu: "લિંક કૉપી કરો",
      kn: "ಲಿಂಕ್ ನಕಲಿಸಿ",
      pa: "ਲਿੰਕ ਕਾਪੀ ਕਰੋ",
      pnb: "لنک کاپی کرو",
      pl: "Kopiuj link",
      uk: "Копіювати посилання",
      nl: "Kopieer link",
      ro: "Copiază linkul",
      ms: "Salin pautan",
      yo: "Ṣe àdàkọ ìjápọ̀",
      ig: "Depụtaghachi njikọ",
      om: "Liinkii garagalchi",
      uz: "Havolani nusxalash",
      az: "Keçidi kopyalayın",
      my: "လင့်ခ် ကူးယူပါ",
      or: "ଲିଙ୍କ୍ କପି କରନ୍ତୁ",
      ml: "ലിങ്ക് പകർത്തുക",
      ne: "लिङ्क प्रतिलिपि गर्नुहोस्",
      si: "සබැඳිය පිටපත් කරන්න",
      ps: "لینک کاپي کړئ",
      ckb: "بەستەر کۆپی بکە",
      ku: "Girêdanê kopî bike",
      su: "Salin tumbu",
      el: "Αντιγραφή συνδέσμου",
      cs: "Kopírovat odkaz",
      sv: "Kopiera länk",
      kk: "Сілтемені көшіру",
      zu: "Kopisha isixhumanisi",
      xh: "Khuphela ikhonkco",
      so: "Koobiyee xiriirka",
      rw: "Kopera umurongo",
      sn: "Kopa link",
      km: "ចម្លងតំណ",
      bg: "Копирайте връзката",
      sr: "Копирајте линк",
      hr: "Kopirajte poveznicu",
      da: "Kopiér link",
      fi: "Kopioi linkki",
      no: "Kopier lenke",
      sk: "Kopírovať odkaz",
      be: "Скапіраваць спасылку",
      hy: "Պատճենել հղումը",
      ka: "ბმულის კოპირება",
      ti: "መላግቦ ቅዳሕ",
      ln: "Kopi lien"
    },
    copied: {
      he: 'הועתק ✓', en: 'Copied ✓', ar: 'تم النسخ ✓', fa: 'کپی شد ✓', es: 'Copiado ✓', fr: 'Copié ✓',
      de: 'Kopiert ✓', hu: 'Másolva ✓', ru: 'Скопировано ✓', zh: '已复制 ✓', ja: 'コピーしました ✓',
      pt: "Copiado ✓",
      id: "Tersalin ✓",
      hi: "कॉपी हो गया ✓",
      bn: "কপি হয়েছে ✓",
      ur: "کاپی ہو گیا ✓",
      tr: "Kopyalandı ✓",
      vi: "Đã sao chép ✓",
      it: "Copiato ✓",
      ko: "복사됨 ✓",
      fil: "Nakopya ✓",
      sw: "Kimenakiliwa ✓",
      ha: "An kwafa ✓",
      jv: "Wis disalin ✓",
      th: "คัดลอกแล้ว ✓",
      am: "ተቀድቷል ✓",
      mr: "कॉपी झाली ✓",
      te: "కాపీ అయింది ✓",
      ta: "நகலெடுக்கப்பட்டது ✓",
      gu: "કૉપી થઈ ✓",
      kn: "ನಕಲಾಯಿತು ✓",
      pa: "ਕਾਪੀ ਹੋ ਗਿਆ ✓",
      pnb: "کاپی ہو گیا ✓",
      pl: "Skopiowano ✓",
      uk: "Скопійовано ✓",
      nl: "Gekopieerd ✓",
      ro: "Copiat ✓",
      ms: "Disalin ✓",
      yo: "A ti ṣe àdàkọ ✓",
      ig: "E depụtaghachila ✓",
      om: "Garagalfameera ✓",
      uz: "Nusxalandi ✓",
      az: "Kopyalandı ✓",
      my: "ကူးယူပြီး ✓",
      or: "କପି ହେଲା ✓",
      ml: "പകർത്തി ✓",
      ne: "प्रतिलिपि भयो ✓",
      si: "පිටපත් විය ✓",
      ps: "کاپي شو ✓",
      ckb: "کۆپی کرا ✓",
      ku: "Hate kopîkirin ✓",
      su: "Disalin ✓",
      el: "Αντιγράφηκε ✓",
      cs: "Zkopírováno ✓",
      sv: "Kopierat ✓",
      kk: "Көшірілді ✓",
      zu: "Kukopishiwe ✓",
      xh: "Ikhutshelwe ✓",
      so: "Waa la koobiyeeyay ✓",
      rw: "Byakoporwe ✓",
      sn: "Yakopwa ✓",
      km: "បានចម្លង ✓",
      bg: "Копирано ✓",
      sr: "Копирано ✓",
      hr: "Kopirano ✓",
      da: "Kopieret ✓",
      fi: "Kopioitu ✓",
      no: "Kopiert ✓",
      sk: "Skopírované ✓",
      be: "Скапіравана ✓",
      hy: "Պատճենված է ✓",
      ka: "დაკოპირდა ✓",
      ti: "ተቐዲሑ ✓",
      ln: "Ekopiami ✓"
    },
    more: {
      he: 'שיתוף בדרך אחרת', en: 'Share another way', ar: 'مشاركة بطريقة أخرى', fa: 'اشتراک به روشی دیگر',
      es: 'Compartir de otra forma', fr: 'Partager autrement', de: 'Anders teilen',
      hu: 'Megosztás másképp', ru: 'Поделиться иначе', zh: '其他方式分享', ja: 'ほかの方法で共有',
      pt: "Compartilhar de outro jeito",
      id: "Bagikan dengan cara lain",
      hi: "दूसरे तरीके से साझा करें",
      bn: "অন্যভাবে শেয়ার করুন",
      ur: "کسی اور طریقے سے شیئر کریں",
      tr: "Başka yolla paylaş",
      vi: "Chia sẻ cách khác",
      it: "Condividi in un altro modo",
      ko: "다른 방법으로 공유",
      fil: "Ibahagi sa ibang paraan",
      sw: "Shiriki kwa njia nyingine",
      ha: "Raba ta wata hanya",
      jv: "Bagekaké nganggo cara liya",
      th: "แชร์ด้วยวิธีอื่น",
      am: "በሌላ መንገድ ያጋሩ",
      mr: "दुसऱ्या मार्गाने शेअर करा",
      te: "మరో విధంగా పంచుకోండి",
      ta: "வேறு வழியில் பகிருங்கள்",
      gu: "બીજી રીતે શેર કરો",
      kn: "ಬೇರೆ ರೀತಿಯಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಿ",
      pa: "ਕਿਸੇ ਹੋਰ ਤਰੀਕੇ ਨਾਲ ਸਾਂਝਾ ਕਰੋ",
      pnb: "کسے ہور طریقے نال سانجھا کرو",
      pl: "Udostępnij inaczej",
      uk: "Поділитися інакше",
      nl: "Op een andere manier delen",
      ro: "Distribuie altfel",
      ms: "Kongsi cara lain",
      yo: "Pín ní ọ̀nà mìíràn",
      ig: "Kesaa n'ụzọ ọzọ",
      om: "Karaa biraan qoodi",
      uz: "Boshqacha ulashish",
      az: "Başqa yolla paylaşın",
      my: "အခြားနည်းဖြင့် မျှဝေပါ",
      or: "ଅନ୍ୟ ଉପାୟରେ ସେୟାର କରନ୍ତୁ",
      ml: "മറ്റൊരു വിധത്തിൽ പങ്കിടുക",
      ne: "अर्को तरिकाले साझा गर्नुहोस्",
      si: "වෙනත් ආකාරයකින් බෙදාගන්න",
      ps: "په بله لاره یې شریک کړئ",
      ckb: "بە شێوەیەکی تر هاوبەشی بکە",
      ku: "Bi awayekî din parve bike",
      su: "Bagikeun ku cara séjén",
      el: "Κοινοποίηση με άλλο τρόπο",
      cs: "Sdílet jinak",
      sv: "Dela på annat sätt",
      kk: "Басқаша бөлісу",
      zu: "Yabelana ngenye indlela",
      xh: "Yabelana ngenye indlela",
      so: "Ku wadaag si kale",
      rw: "Sangiza mu bundi buryo",
      sn: "Goverana neimwe nzira",
      km: "ចែករំលែកតាមវិធីផ្សេង",
      bg: "Споделете по друг начин",
      sr: "Поделите на други начин",
      hr: "Podijelite na drugi način",
      da: "Del på en anden måde",
      fi: "Jaa muulla tavalla",
      no: "Del på en annen måte",
      sk: "Zdieľať inak",
      be: "Падзяліцца іначай",
      hy: "Կիսվել այլ կերպ",
      ka: "სხვაგვარად გაზიარება",
      ti: "ብኻልእ መገዲ ኣካፍል",
      ln: "Kabola na ndenge mosusu"
    },
    progress: {
      he: 'שיתופים: {n} מתוך 2', en: 'Shared: {n} of 2', ar: 'شاركت: {n} من 2', fa: 'اشتراک‌ها: {n} از ۲',
      es: 'Compartido: {n} de 2', fr: 'Partagé : {n} sur 2', de: 'Geteilt: {n} von 2',
      hu: 'Megosztva: {n} / 2', ru: 'Отправлено: {n} из 2', zh: '已分享：{n} / 2', ja: '共有：{n} / 2',
      pt: "Compartilhado: {n} de 2",
      id: "Dibagikan: {n} dari 2",
      hi: "साझा किया: 2 में से {n}",
      bn: "শেয়ার করা হয়েছে: ২-এর মধ্যে {n}",
      ur: "شیئر کیا: 2 میں سے {n}",
      tr: "Paylaşılan: 2'de {n}",
      vi: "Đã chia sẻ: {n} / 2",
      it: "Condiviso: {n} su 2",
      ko: "공유함: 2명 중 {n}명",
      fil: "Naibahagi: {n} sa 2",
      sw: "Umeshiriki: {n} kati ya 2",
      ha: "An raba: {n} cikin 2",
      jv: "Wis dibagi: {n} saka 2",
      th: "แชร์แล้ว: {n} จาก 2",
      am: "የተጋራ፦ ከ2 {n}",
      mr: "शेअर केलं: 2 पैकी {n}",
      te: "పంచుకున్నది: 2 లో {n}",
      ta: "பகிர்ந்தது: 2 இல் {n}",
      gu: "શેર કર્યું: 2 માંથી {n}",
      kn: "ಹಂಚಿಕೊಂಡದ್ದು: 2 ರಲ್ಲಿ {n}",
      pa: "ਸਾਂਝਾ ਕੀਤਾ: 2 ਵਿੱਚੋਂ {n}",
      pnb: "سانجھا کیتا: 2 وچوں {n}",
      pl: "Udostępniono: {n} z 2",
      uk: "Поширено: {n} з 2",
      nl: "Gedeeld: {n} van 2",
      ro: "Distribuit: {n} din 2",
      ms: "Dikongsi: {n} daripada 2",
      yo: "A ti pín: {n} nínú 2",
      ig: "E kesaala: {n} n'ime 2",
      om: "Qoodame: {n} 2 keessaa",
      uz: "Ulashildi: 2 tadan {n} ta",
      az: "Paylaşıldı: 2-dən {n}",
      my: "မျှဝေပြီး: 2 ခုအနက် {n}",
      or: "ସେୟାର ହେଲା: 2 ରୁ {n}",
      ml: "പങ്കിട്ടത്: 2-ൽ {n}",
      ne: "साझा गरियो: 2 मध्ये {n}",
      si: "බෙදාගත්: 2න් {n}",
      ps: "شریک شوي: {n} له 2",
      ckb: "هاوبەشکراو: {n} لە 2",
      ku: "Parvekirî: {n} ji 2",
      su: "Dibagikeun: {n} tina 2",
      el: "Κοινοποιήθηκε: {n} από 2",
      cs: "Sdíleno: {n} ze 2",
      sv: "Delat: {n} av 2",
      kk: "Бөлісілді: 2-ден {n}",
      zu: "Kwabelwene: {n} kwezi-2",
      xh: "Kwabelwene: {n} kwababini",
      so: "La wadaagay: {n} ka mid ah 2",
      rw: "Byasangijwe: {n} kuri 2",
      sn: "Zvagoverwa: {n} pa2",
      km: "បានចែករំលែក៖ {n} ក្នុងចំណោម 2",
      bg: "Споделено: {n} от 2",
      sr: "Подељено: {n} од 2",
      hr: "Podijeljeno: {n} od 2",
      da: "Delt: {n} af 2",
      fi: "Jaettu: {n}/2",
      no: "Delt: {n} av 2",
      sk: "Zdieľané: {n} z 2",
      be: "Падзелена: {n} з 2",
      hy: "Կիսվել եք՝ {n}-ը 2-ից",
      ka: "გაზიარებულია: {n} 2-დან",
      ti: "ዝተኻፈለ፡ {n} ካብ 2",
      ln: "Ekabolami: {n} na 2"
    },
    progressDone: {
      he: 'מעולה — כל שיתוף נוסף מכפיל את המעגל.',
      en: 'Wonderful — every extra share doubles the circle.',
      ar: 'رائع — كل مشاركة إضافية تضاعف الدائرة.',
      fa: 'عالی — هر اشتراک تازه دایره را دو برابر می‌کند.',
      es: '¡Genial! Cada envío más duplica el círculo.',
      fr: 'Bravo — chaque partage de plus double le cercle.',
      de: 'Wunderbar – jedes weitere Teilen verdoppelt den Kreis.',
      hu: 'Nagyszerű – minden újabb megosztás megduplázza a kört.',
      ru: 'Отлично — каждая новая отправка удваивает круг.',
      zh: '太好了——每多分享一次，圈子就扩大一倍。',
      ja: 'すばらしい — 共有するたびに輪が倍になります。',
      pt: "Maravilha — cada compartilhamento a mais dobra o círculo.",
      id: "Luar biasa — setiap bagikan tambahan melipatgandakan lingkaran.",
      hi: "बहुत बढ़िया — हर अतिरिक्त शेयर इस घेरे को दोगुना कर देता है।",
      bn: "চমৎকার — প্রতিটি বাড়তি শেয়ার বৃত্তটিকে দ্বিগুণ করে।",
      ur: "بہت خوب — ہر اضافی شیئر اس دائرے کو دگنا کر دیتا ہے۔",
      tr: "Harika — her ek paylaşım çemberi ikiye katlar.",
      vi: "Tuyệt vời — mỗi lần chia sẻ thêm lại nhân đôi vòng tròn.",
      it: "Splendido — ogni condivisione in più raddoppia il cerchio.",
      ko: "멋져요 — 공유할 때마다 원이 두 배로 커집니다.",
      fil: "Ang galing — bawat dagdag na pagbabahagi ay nagdodoble sa bilog.",
      sw: "Safi sana — kila kushiriki kwa ziada kunaongeza mduara mara mbili.",
      ha: "Madalla — kowane ƙarin rabawa yana ninka da'irar.",
      jv: "Apik tenan — saben bagi tambahan nikelaké bunderané.",
      th: "ยอดเยี่ยม — ทุกการแชร์เพิ่มทำให้วงกว้างขึ้นเป็นสองเท่า",
      am: "ድንቅ ነው — እያንዳንዱ ተጨማሪ ማጋራት ክበቡን እጥፍ ያደርጋል።",
      mr: "छान — प्रत्येक जादा शेअर हे वर्तुळ दुप्पट करतो.",
      te: "అద్భుతం — ప్రతి అదనపు పంపకం వృత్తాన్ని రెట్టింపు చేస్తుంది.",
      ta: "அருமை — ஒவ்வொரு கூடுதல் பகிர்வும் வட்டத்தை இரட்டிப்பாக்குகிறது.",
      gu: "અદ્ભુત — દરેક વધારાનો શેર વર્તુળને બમણું કરે છે.",
      kn: "ಅದ್ಭುತ — ಪ್ರತಿ ಹೆಚ್ಚುವರಿ ಹಂಚಿಕೆಯೂ ವೃತ್ತವನ್ನು ದುಪ್ಪಟ್ಟು ಮಾಡುತ್ತದೆ.",
      pa: "ਸ਼ਾਬਾਸ਼ — ਹਰ ਵਾਧੂ ਸਾਂਝ ਘੇਰੇ ਨੂੰ ਦੁੱਗਣਾ ਕਰ ਦਿੰਦੀ ਹੈ।",
      pnb: "شاباش — ہر ودھیک سانجھ گھیرے نوں دُگنا کر دیندی اے۔",
      pl: "Wspaniale — każde kolejne udostępnienie podwaja krąg.",
      uk: "Чудово — кожне нове поширення подвоює коло.",
      nl: "Prachtig — elke extra keer delen verdubbelt de kring.",
      ro: "Minunat — fiecare nouă distribuire dublează cercul.",
      ms: "Hebat — setiap perkongsian baharu menggandakan bulatan.",
      yo: "Ó dára gan-an — gbogbo ìpín tuntun ń sọ àyíká di ìlọ́po méjì.",
      ig: "Ọ dị mma — nkesa ọhụrụ ọ bụla na-eme ka gburugburu ahụ dị okpukpu abụọ.",
      om: "Baay'ee gaarii — qoodinsi haaraan hundi geengoo dachaa godha.",
      uz: "Ajoyib — har bir yangi ulashish doirani ikki barobar oshiradi.",
      az: "Əla — hər yeni paylaşım dairəni ikiqat artırır.",
      my: "အလွန်ကောင်းပါတယ် — မျှဝေမှု အသစ်တိုင်းက စက်ဝိုင်းကို နှစ်ဆ တိုးစေသည်။",
      or: "ଚମତ୍କାର — ପ୍ରତ୍ୟେକ ନୂଆ ସେୟାର ବୃତ୍ତକୁ ଦୁଇଗୁଣ କରେ।",
      ml: "മനോഹരം — ഓരോ പുതിയ പങ്കിടലും വൃത്തത്തെ ഇരട്ടിയാക്കുന്നു.",
      ne: "अद्भुत — हरेक नयाँ साझेदारीले घेरा दोब्बर बनाउँछ।",
      si: "අපූරුයි — සෑම නව බෙදාගැනීමක්ම කවය දෙගුණ කරයි.",
      ps: "ډېر ښه — هره نوې شریکونه کړۍ دوه چنده کوي.",
      ckb: "نایابە — هەر هاوبەشکردنێکی نوێ بازنەکە دوو هێندە دەکات.",
      ku: "Pir xweş — her parvekirineke nû xelekê du qat dike.",
      su: "Saé pisan — unggal babagi anyar ngalipetkeun bunderan dua kali.",
      el: "Υπέροχα — κάθε επιπλέον κοινοποίηση διπλασιάζει τον κύκλο.",
      cs: "Skvělé — každé další sdílení zdvojnásobí kruh.",
      sv: "Underbart — varje ny delning fördubblar cirkeln.",
      kk: "Тамаша — әр қосымша бөлісу шеңберді екі есе үлкейтеді.",
      zu: "Kuhle kakhulu — ukwabelana ngakunye okwengeziwe kuphindaphinda isiyingi kabili.",
      xh: "Kuhle kakhulu — ukwabelana ngakunye okongezelelweyo kuphinda-phinda isangqa kabini.",
      so: "Aad u fiican — wadaag kasta oo dheeraad ah wuxuu labanlaabaa goobada.",
      rw: "Ni byiza cyane — buri gusangiza kwiyongereye gukuba uruziga kabiri.",
      sn: "Zvakanaka chaizvo — kugoverana kwega kwega kwakawedzerwa kunopeta denderedzwa kaviri.",
      km: "អស្ចារ្យណាស់ — ការចែករំលែកបន្ថែមនីមួយៗ ធ្វើឱ្យរង្វង់កើនទ្វេដង។",
      bg: "Чудесно — всяко допълнително споделяне удвоява кръга.",
      sr: "Одлично — свако додатно дељење удвостручује круг.",
      hr: "Odlično — svako dodatno dijeljenje udvostručuje krug.",
      da: "Fantastisk — hver ekstra deling fordobler cirklen.",
      fi: "Hienoa — jokainen lisäjako kaksinkertaistaa piirin.",
      no: "Flott — hver ekstra deling dobler sirkelen.",
      sk: "Výborne — každé ďalšie zdieľanie zdvojnásobí kruh.",
      be: "Выдатна — кожнае дадатковае падзяленне падвойвае кола.",
      hy: "Հրաշալի է․ յուրաքանչյուր լրացուցիչ կիսում կրկնապատկում է շրջանը։",
      ka: "შესანიშნავია — ყოველი დამატებითი გაზიარება წრეს აორმაგებს.",
      ti: "ብጣዕሚ ጽቡቕ — ነፍሲ ወከፍ ተወሳኺ ምክፋል ነቲ ክቢ የዕጽፎ።",
      ln: "Malamu mingi — kokabola nyonso ya kobakisa ebakisaka zingazinga mbala mibale."
    },
    row1lev1: {
      he: 'רוצים להתנהל בהסכמה כבר עכשיו — ביום־יום, בעסקים ובעבודה?',
      en: 'Want to work by agreement already today — in daily life, business and work?',
      ar: 'تريد أن تعمل بالتراضي منذ الآن — في الحياة اليومية والأعمال والعمل؟',
      fa: 'می‌خواهید از همین حالا با رضایت متقابل کار کنید — در زندگی روزمره، کسب‌وکار و کار؟',
      es: '¿Quieres actuar de mutuo acuerdo desde hoy, en el día a día, los negocios y el trabajo?',
      fr: "Vous voulez fonctionner par consentement dès aujourd'hui — au quotidien, en affaires et au travail ?",
      de: 'Du willst schon heute im Einvernehmen handeln – im Alltag, im Geschäft und bei der Arbeit?',
      hu: 'Szeretnél már most egyetértésben működni – a hétköznapokban, az üzletben és a munkában?',
      ru: 'Хотите жить по согласию уже сейчас — в повседневной жизни, в бизнесе и на работе?',
      zh: '想从现在起就以共识方式生活——在日常、生意和工作中？',
      ja: '今日から、日常・ビジネス・仕事で合意にもとづいて動きたいですか？',
      pt: "Quer agir por acordo já hoje — no dia a dia, nos negócios e no trabalho?",
      id: "Ingin bertindak atas dasar kesepakatan mulai hari ini — dalam keseharian, bisnis, dan pekerjaan?",
      hi: "क्या आप आज से ही सहमति से काम करना चाहते हैं — रोज़मर्रा की ज़िंदगी, व्यापार और काम में?",
      bn: "আজ থেকেই কি সম্মতির ভিত্তিতে চলতে চান — দৈনন্দিন জীবনে, ব্যবসায় ও কাজে?",
      ur: "کیا آپ آج ہی سے رضامندی سے کام کرنا چاہتے ہیں — روزمرہ زندگی، کاروبار اور کام میں؟",
      tr: "Bugünden itibaren uzlaşıyla çalışmak ister misiniz — günlük hayatta, işte ve ticarette?",
      vi: "Bạn muốn làm việc bằng sự đồng thuận ngay từ hôm nay — trong cuộc sống hằng ngày, kinh doanh và công việc?",
      it: "Vuoi agire nel consenso già da oggi — nella vita quotidiana, negli affari e nel lavoro?",
      ko: "오늘부터 일상과 사업과 일에서 합의로 일하고 싶으신가요?",
      fil: "Gusto mo bang kumilos sa pamamagitan ng pagkakasundo simula ngayon — sa araw-araw, sa negosyo at sa trabaho?",
      sw: "Ungependa kufanya kazi kwa makubaliano kuanzia leo — katika maisha ya kila siku, biashara na kazi?",
      ha: "Kana so ka yi aiki ta hanyar yarjejeniya tun daga yau — a rayuwar yau da kullum, kasuwanci da aiki?",
      jv: "Kepéngin makarya kanthi kasepakatan wiwit dina iki — ing urip saben dina, dagang lan gawéyan?",
      th: "อยากทำงานด้วยข้อตกลงตั้งแต่วันนี้ไหม — ในชีวิตประจำวัน ธุรกิจ และการงาน?",
      am: "ከዛሬ ጀምሮ በስምምነት መሥራት ይፈልጋሉ — በዕለት ተዕለት ሕይወት፣ በንግድና በሥራ?",
      mr: "आजपासूनच सहमतीने काम करायचं आहे का — रोजच्या आयुष्यात, व्यवसायात आणि कामात?",
      te: "ఈ రోజు నుండే అంగీకారంతో పనిచేయాలనుకుంటున్నారా — రోజువారీ జీవితంలో, వ్యాపారంలో, పనిలో?",
      ta: "இன்றே ஒப்புதலுடன் செயல்பட விரும்புகிறீர்களா — அன்றாட வாழ்க்கையில், வணிகத்தில், வேலையில்?",
      gu: "આજથી જ સંમતિથી કામ કરવું છે — રોજિંદા જીવનમાં, વેપારમાં અને કામમાં?",
      kn: "ಇಂದಿನಿಂದಲೇ ಒಪ್ಪಿಗೆಯಿಂದ ಕೆಲಸ ಮಾಡಬೇಕೇ — ದಿನನಿತ್ಯದ ಬದುಕಿನಲ್ಲಿ, ವ್ಯಾಪಾರದಲ್ಲಿ ಮತ್ತು ಕೆಲಸದಲ್ಲಿ?",
      pa: "ਕੀ ਤੁਸੀਂ ਅੱਜ ਤੋਂ ਹੀ ਸਹਿਮਤੀ ਨਾਲ ਕੰਮ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ — ਰੋਜ਼ਾਨਾ ਜ਼ਿੰਦਗੀ, ਕਾਰੋਬਾਰ ਅਤੇ ਕੰਮ ਵਿੱਚ?",
      pnb: "کی تُسیں اج توں ای رضامندی نال کم کرنا چاہندے او — روزانہ جیون، کاروبار تے کم وچ؟",
      pl: "Chcesz działać w porozumieniu już dziś — w codziennym życiu, biznesie i pracy?",
      uk: "Хочете діяти за згодою вже сьогодні — у щоденному житті, бізнесі й роботі?",
      nl: "Wil je vandaag al werken op basis van instemming — in je dagelijks leven, je bedrijf en je werk?",
      ro: "Vrei să lucrezi prin acord încă de azi — în viața de zi cu zi, în afaceri și la muncă?",
      ms: "Mahu bertindak melalui persetujuan mulai hari ini — dalam kehidupan harian, perniagaan dan kerja?",
      yo: "Ṣé o fẹ́ ṣiṣẹ́ nípasẹ̀ ìfọwọ́sowọ́pọ̀ láti òní — nínú ìgbésí ayé ojoojúmọ́, òwò àti iṣẹ́?",
      ig: "Ị chọrọ ime ihe site na nkwekọrịta site taa — na ndụ kwa ụbọchị, azụmahịa na ọrụ?",
      om: "Har'aa jalqabee walii galteedhaan hojjechuu barbaaddaa — jireenya guyyaa guyyaa, daldalaa fi hojii keessatti?",
      uz: "Bugundan rozilik asosida harakat qilishni xohlaysizmi — kundalik hayotda, biznesda va ishda?",
      az: "Bu gündən razılıq əsasında hərəkət etmək istəyirsiniz — gündəlik həyatda, biznesdə və işdə?",
      my: "ယနေ့မှစ၍ သဘောတူညီမှုဖြင့် လုပ်ဆောင်လိုပါသလား — နေ့စဉ်ဘဝ၊ စီးပွားရေးနှင့် အလုပ်တွင်?",
      or: "ଆଜିଠାରୁ ସହମତି ଦ୍ୱାରା କାମ କରିବାକୁ ଚାହାଁନ୍ତି କି — ଦୈନନ୍ଦିନ ଜୀବନ, ବ୍ୟବସାୟ ଓ କାମରେ?",
      ml: "ഇന്നുമുതൽ തന്നെ സമ്മതത്തിലൂടെ പ്രവർത്തിക്കണോ — ദൈനംദിന ജീവിതത്തിലും ബിസിനസിലും ജോലിയിലും?",
      ne: "आजैदेखि सहमतिद्वारा काम गर्न चाहनुहुन्छ — दैनिक जीवन, व्यवसाय र काममा?",
      si: "අද සිටම එකඟතාවෙන් ක්‍රියා කිරීමට කැමතිද — එදිනෙදා ජීවිතයේ, ව්‍යාපාරයේ සහ රැකියාවේ?",
      ps: "غواړئ له نن نه د موافقې له لارې کار وکړئ — په ورځني ژوند، سوداګرۍ او کار کې؟",
      ckb: "دەتەوێت لە ئەمڕۆوە بە ڕەزامەندی کار بکەیت — لە ژیانی ڕۆژانە، بازرگانی و کاردا؟",
      ku: "Tu dixwazî ji îro ve bi lihevkirinê tevbigerî — di jiyana rojane, karsazî û kar de?",
      su: "Hayang ngalakukeun ku kasapukan ti poé ieu — dina kahirupan sapopoé, usaha jeung pagawéan?",
      el: "Θέλεις να λειτουργείς με συμφωνία ήδη από σήμερα — στην καθημερινότητα, στις επιχειρήσεις και στη δουλειά;",
      cs: "Chcete jednat v dohodě už dnes — v běžném životě, podnikání i v práci?",
      sv: "Vill du arbeta genom överenskommelse redan i dag — i vardagen, i affärer och på jobbet?",
      kk: "Бүгіннен бастап келісіммен жұмыс істегіңіз келе ме — күнделікті өмірде, бизнесте және жұмыста?",
      zu: "Ufuna ukusebenza ngokuvumelana kusukela namuhla — empilweni yansuku zonke, ebhizinisini nasemsebenzini?",
      xh: "Ufuna ukusebenza ngemvumelwano ukususela namhlanje — ebomini bemihla ngemihla, kwishishini nasemsebenzini?",
      so: "Ma rabtaa inaad ku shaqeyso is-oggolaansho laga bilaabo maanta — nolol maalmeedka, ganacsiga iyo shaqada?",
      rw: "Urashaka gukora mu bwumvikane guhera uyu munsi — mu buzima bwa buri munsi, mu bucuruzi no mu kazi?",
      sn: "Unoda kushanda nekubvumirana kubva nhasi — muupenyu hwezuva nezuva, mubhizinesi nebasa?",
      km: "ចង់ធ្វើការដោយការព្រមព្រៀងចាប់ពីថ្ងៃនេះ — ក្នុងជីវិតប្រចាំថ្ងៃ អាជីវកម្ម និងការងារទេ?",
      bg: "Искате ли да работите чрез съгласие още от днес — в ежедневието, бизнеса и работата?",
      sr: "Желите ли да радите уз договор већ од данас — у свакодневном животу, послу и раду?",
      hr: "Želite li raditi uz dogovor već od danas — u svakodnevnom životu, poslu i radu?",
      da: "Vil du arbejde gennem enighed allerede fra i dag — i hverdagen, i forretning og på arbejdet?",
      fi: "Haluatko toimia sopimalla jo tänään — arjessa, liiketoiminnassa ja työssä?",
      no: "Vil du jobbe gjennom enighet allerede fra i dag — i hverdagen, i forretninger og på jobben?",
      sk: "Chcete pracovať prostredníctvom súhlasu už odo dneška — v každodennom živote, v podnikaní a v práci?",
      be: "Хочаце працаваць праз згоду ўжо з сённяшняга дня — у штодзённым жыцці, у бізнесе і на працы?",
      hy: "Ցանկանո՞ւմ եք աշխատել համաձայնության միջոցով հենց այսօրվանից՝ առօրյայում, բիզնեսում և աշխատանքում։",
      ka: "გსურთ იმუშაოთ თანხმობით უკვე დღეიდან — ყოველდღიურობაში, ბიზნესსა და სამსახურში?",
      ti: "ካብ ሎሚ ጀሚርኩም ብስምምዕ ክትሰርሑ ትደልዩ ዶ — ኣብ መዓልታዊ ህይወት፡ ኣብ ንግድን ኣብ ስራሕን?",
      ln: "Olingi kosala mosala na nzela ya boyokani banda lelo — na bomoi ya mokolo na mokolo, na mombongo mpe na mosala?"
    },
    rowConsensus: {
      he: 'רוצים לפתור חילוקי דעות בהסכמה, לדון ולהגיע לקונצנזוס בנושאים גלובליים ומקומיים?',
      en: 'Want to resolve disagreements by agreement, discuss and reach consensus on global and local issues?',
      ar: 'تريد حلّ الخلافات بالتراضي، والنقاش والوصول إلى إجماع في القضايا العالمية والمحلية؟',
      fa: 'می‌خواهید اختلاف‌ها را با توافق حل کنید، گفت‌وگو کنید و در موضوعات جهانی و محلی به اجماع برسید؟',
      es: '¿Quieres resolver desacuerdos de común acuerdo, debatir y alcanzar consenso en temas globales y locales?',
      fr: 'Vous voulez résoudre les désaccords par consentement, débattre et atteindre un consensus sur des sujets mondiaux et locaux ?',
      de: 'Du willst Meinungsverschiedenheiten im Einvernehmen lösen, diskutieren und bei globalen und lokalen Themen Konsens erreichen?',
      hu: 'Szeretnéd egyetértéssel feloldani a nézeteltéréseket, megvitatni és konszenzusra jutni globális és helyi kérdésekben?',
      ru: 'Хотите решать разногласия по согласию, обсуждать и приходить к консенсусу по глобальным и местным вопросам?',
      zh: '想以共识化解分歧，讨论并在全球和本地议题上达成共识？',
      ja: '意見の違いを合意で解決し、世界や地域の課題について話し合い、コンセンサスに至りたいですか？',
      pt: "Quer resolver divergências por acordo, debater e chegar a consenso sobre temas globais e locais?",
      id: "Ingin menyelesaikan perbedaan pendapat lewat kesepakatan, berdiskusi, dan mencapai mufakat tentang isu global dan lokal?",
      hi: "क्या आप मतभेदों को सहमति से सुलझाना, चर्चा करना और वैश्विक व स्थानीय मुद्दों पर आम सहमति तक पहुँचना चाहते हैं?",
      bn: "মতভেদ কি সম্মতির মাধ্যমে মেটাতে, আলোচনা করতে এবং বৈশ্বিক ও স্থানীয় বিষয়ে ঐকমত্যে পৌঁছাতে চান?",
      ur: "کیا آپ اختلافات کو رضامندی سے حل کرنا، گفتگو کرنا اور عالمی و مقامی مسائل پر اتفاقِ رائے تک پہنچنا چاہتے ہیں؟",
      tr: "Anlaşmazlıkları uzlaşıyla çözmek, tartışmak ve küresel ve yerel konularda ortak karara varmak ister misiniz?",
      vi: "Bạn muốn giải quyết bất đồng bằng đồng thuận, thảo luận và đi đến nhất trí về các vấn đề toàn cầu và địa phương?",
      it: "Vuoi risolvere i disaccordi con il consenso, discutere e arrivare a un'intesa su temi globali e locali?",
      ko: "의견 차이를 합의로 해결하고, 토론하고, 세계와 지역의 문제에 대해 공감대에 이르고 싶으신가요?",
      fil: "Gusto mo bang lutasin ang mga hindi pagkakasundo sa pagkakasundo, makipagtalakayan at magkaisa sa mga isyung pandaigdig at lokal?",
      sw: "Ungependa kutatua tofauti kwa makubaliano, kujadiliana na kufikia maridhiano juu ya masuala ya dunia na ya ndani?",
      ha: "Kana so ka warware saɓani ta hanyar yarjejeniya, ka tattauna, ka cimma matsaya kan al'amuran duniya da na gida?",
      jv: "Kepéngin ngrampungaké prabédan kanthi kasepakatan, rembugan lan nggayuh mupakat bab perkara donya lan lokal?",
      th: "อยากคลี่คลายความเห็นต่างด้วยข้อตกลง พูดคุย และหาฉันทามติในเรื่องระดับโลกและท้องถิ่นไหม?",
      am: "አለመግባባቶችን በስምምነት መፍታት፣ መወያየትና በዓለም አቀፍና በአካባቢ ጉዳዮች ላይ የጋራ መግባባት ላይ መድረስ ይፈልጋሉ?",
      mr: "मतभेद सहमतीने सोडवायचे, चर्चा करायची आणि जागतिक व स्थानिक प्रश्नांवर एकमत गाठायचं आहे का?",
      te: "అభిప్రాయ భేదాలను అంగీకారంతో పరిష్కరించాలని, చర్చించాలని, ప్రపంచ మరియు స్థానిక అంశాలపై ఏకాభిప్రాయానికి రావాలని అనుకుంటున్నారా?",
      ta: "கருத்து வேறுபாடுகளை ஒப்புதலுடன் தீர்க்கவும், விவாதிக்கவும், உலக மற்றும் உள்ளூர் விஷயங்களில் ஒருமித்த கருத்துக்கு வரவும் விரும்புகிறீர்களா?",
      gu: "મતભેદો સંમતિથી ઉકેલવા, ચર્ચા કરવી અને વૈશ્વિક તથા સ્થાનિક પ્રશ્નો પર સર્વસંમતિ સુધી પહોંચવું છે?",
      kn: "ಭಿನ್ನಾಭಿಪ್ರಾಯಗಳನ್ನು ಒಪ್ಪಿಗೆಯಿಂದ ಬಗೆಹರಿಸಲು, ಚರ್ಚಿಸಲು ಮತ್ತು ಜಾಗತಿಕ ಹಾಗೂ ಸ್ಥಳೀಯ ವಿಷಯಗಳಲ್ಲಿ ಸರ್ವಸಮ್ಮತಿಗೆ ಬರಲು ಬಯಸುತ್ತೀರಾ?",
      pa: "ਕੀ ਤੁਸੀਂ ਮਤਭੇਦ ਸਹਿਮਤੀ ਨਾਲ ਸੁਲਝਾਉਣਾ, ਗੱਲਬਾਤ ਕਰਨਾ ਅਤੇ ਆਲਮੀ ਤੇ ਸਥਾਨਕ ਮਸਲਿਆਂ 'ਤੇ ਇੱਕਮਤ ਹੋਣਾ ਚਾਹੁੰਦੇ ਹੋ?",
      pnb: "کی تُسیں اختلاف رضامندی نال سلجھاونا، گل بات کرنا تے عالمی تے مقامی مسئلیاں اُتے اکمت ہونا چاہندے او؟",
      pl: "Chcesz rozwiązywać spory przez porozumienie, dyskutować i dochodzić do konsensusu w sprawach globalnych i lokalnych?",
      uk: "Хочете розв'язувати суперечки через згоду, обговорювати й доходити консенсусу у світових і місцевих питаннях?",
      nl: "Wil je geschillen oplossen door instemming, discussiëren en tot consensus komen over wereldwijde en lokale vraagstukken?",
      ro: "Vrei să rezolvi disputele prin acord, să discuți și să ajungi la consens în problemele globale și locale?",
      ms: "Mahu menyelesaikan pertikaian melalui persetujuan, berbincang dan mencapai konsensus tentang isu global dan tempatan?",
      yo: "Ṣé o fẹ́ yanjú aáwọ̀ nípasẹ̀ ìfọwọ́sowọ́pọ̀, jíròrò kí o sì dé ìfohùnṣọ̀kan lórí ọ̀rọ̀ àgbáyé àti ti àdúgbò?",
      ig: "Ị chọrọ idozi esemokwu site na nkwekọrịta, ịkparịta ụka na iru nkwekọrịta n'okwu ụwa na nke obodo?",
      om: "Waldhabdee walii galteedhaan furuu, mari'achuu fi dhimmoota addunyaa fi naannoo irratti walii galtee irra ga'uu barbaaddaa?",
      uz: "Nizolarni rozilik orqali hal qilish, muhokama qilish va jahon hamda mahalliy masalalarda konsensusga kelishni xohlaysizmi?",
      az: "Mübahisələri razılıqla həll etmək, müzakirə etmək və qlobal və yerli məsələlərdə konsensusa gəlmək istəyirsiniz?",
      my: "အငြင်းပွားမှုများကို သဘောတူညီမှုဖြင့် ဖြေရှင်းရန်၊ ဆွေးနွေးရန်နှင့် ကမ္ဘာ့နှင့် ဒေသဆိုင်ရာ ကိစ္စများတွင် သဘောတူညီမှုသို့ ရောက်ရန် လိုလားပါသလား?",
      or: "ବିବାଦକୁ ସହମତି ଦ୍ୱାରା ସମାଧାନ କରିବା, ଆଲୋଚନା କରିବା ଓ ବିଶ୍ୱ ତଥା ସ୍ଥାନୀୟ ପ୍ରସଙ୍ଗରେ ସହମତିରେ ପହଞ୍ଚିବାକୁ ଚାହାଁନ୍ତି କି?",
      ml: "തർക്കങ്ങൾ സമ്മതത്തിലൂടെ പരിഹരിക്കാനും ചർച്ച ചെയ്യാനും ആഗോള, പ്രാദേശിക വിഷയങ്ങളിൽ സമവായത്തിലെത്താനും ആഗ്രഹിക്കുന്നുണ്ടോ?",
      ne: "विवादहरू सहमतिद्वारा समाधान गर्न, छलफल गर्न र विश्व तथा स्थानीय विषयमा सहमतिमा पुग्न चाहनुहुन्छ?",
      si: "ආරවුල් එකඟතාවෙන් විසඳීමට, සාකච්ඡා කිරීමට සහ ගෝලීය හා දේශීය කරුණු පිළිබඳ සම්මුතියකට පැමිණීමට කැමතිද?",
      ps: "غواړئ شخړې د موافقې له لارې حل کړئ، بحث وکړئ او په نړیوالو او سیمه ییزو مسایلو کې هوکړې ته ورسېږئ؟",
      ckb: "دەتەوێت ناکۆکییەکان بە ڕەزامەندی چارەسەر بکەیت، گفتوگۆ بکەیت و لەسەر پرسە جیهانی و ناوخۆییەکان بگەیتە ڕێککەوتن؟",
      ku: "Tu dixwazî nakokiyan bi lihevkirinê çareser bikî, nîqaş bikî û li ser mijarên cîhanî û herêmî bigihîjî lihevkirinê?",
      su: "Hayang ngaréngsékeun pasualan ku kasapukan, badami jeung nepi ka mufakat dina masalah dunya jeung lokal?",
      el: "Θέλεις να λύνεις διαφωνίες με συμφωνία, να συζητάς και να φτάνεις σε συναίνεση για παγκόσμια και τοπικά ζητήματα;",
      cs: "Chcete řešit neshody dohodou, diskutovat a dojít ke shodě v globálních i místních otázkách?",
      sv: "Vill du lösa oenigheter genom överenskommelse, diskutera och nå samförstånd i globala och lokala frågor?",
      kk: "Келіспеушіліктерді келісіммен шешіп, жаһандық және жергілікті мәселелерді талқылап, ортақ шешімге келгіңіз келе ме?",
      zu: "Ufuna ukuxazulula ukungaboni ngaso linye ngokuvumelana, uxoxe futhi ufinyelele ekuvumelaneni ngezindaba zomhlaba nezasekhaya?",
      xh: "Ufuna ukusombulula ukungavisisani ngemvumelwano, uxoxe kwaye ufikelele kwimvumelwano ngemiba yehlabathi neyasekhaya?",
      so: "Ma rabtaa inaad khilaafaadka ku xalliso heshiis, aad ka doodo oo aad gaarto is-oggolaansho arrimaha caalamiga iyo kuwa maxalliga ah?",
      rw: "Urashaka gukemura amakimbirane mu bwumvikane, kuganira no kugera ku bwumvikane ku bibazo by'isi n'ibyo mu karere?",
      sn: "Unoda kugadzirisa kusawirirana nekubvumirana, kukurukura uye kusvika pakubvumirana panyaya dzenyika nedzemunharaunda?",
      km: "ចង់ដោះស្រាយការខ្វែងគំនិតដោយការព្រមព្រៀង ពិភាក្សា និងឈានដល់ការឯកភាពលើបញ្ហាសកល និងក្នុងស្រុកទេ?",
      bg: "Искате ли да разрешавате разногласия чрез съгласие, да обсъждате и да постигате консенсус по световни и местни въпроси?",
      sr: "Желите ли да решавате несугласице договором, да расправљате и постижете консензус о светским и локалним питањима?",
      hr: "Želite li rješavati nesuglasice dogovorom, raspravljati i postizati konsenzus o svjetskim i lokalnim pitanjima?",
      da: "Vil du løse uenigheder gennem enighed, diskutere og nå til konsensus om globale og lokale spørgsmål?",
      fi: "Haluatko ratkaista erimielisyyksiä sopimalla, keskustella ja päästä yksimielisyyteen maailmanlaajuisista ja paikallisista asioista?",
      no: "Vil du løse uenigheter gjennom enighet, diskutere og komme frem til konsensus om globale og lokale spørsmål?",
      sk: "Chcete riešiť nezhody dohodou, diskutovať a dospieť ku konsenzu o globálnych aj miestnych otázkach?",
      be: "Хочаце вырашаць рознагалоссі праз згоду, абмяркоўваць і даходзіць да кансэнсусу па сусветных і мясцовых пытаннях?",
      hy: "Ցանկանո՞ւմ եք տարաձայնությունները լուծել համաձայնությամբ, քննարկել և կոնսենսուսի հասնել համաշխարհային ու տեղական հարցերում։",
      ka: "გსურთ უთანხმოებების გადაწყვეტა თანხმობით, მსჯელობა და კონსენსუსის მიღწევა გლობალურ და ადგილობრივ საკითხებზე?",
      ti: "ዘይምስምማዓት ብስምምዕ ክትፈትሑ፡ ክትዘራረቡን ኣብ ዓለምለኻውን ከባብያውን ጉዳያት ናብ ሓባራዊ ስምምዕ ክትበጽሑን ትደልዩ ዶ?",
      ln: "Olingi kosilisa matata na nzela ya boyokani, kosolola mpe kokóma na boyokani ya bato nyonso likolo ya makambo ya mokili mpe ya esika na yo?"
    },
    consensus: { he: 'קונצנזוס', ar: 'Consensus', en: 'Consensus' },
    volunteer: {
      he: 'להתנדבות ותמיכה בעשייה',
      en: 'Volunteer and support the initiative',
      ar: 'للتطوع ودعم المبادرة',
      tr: "Gönüllü olun ve girişimi destekleyin",
      vi: "Tình nguyện và ủng hộ sáng kiến",
      it: "Fai volontariato e sostieni l'iniziativa",
      ko: "자원봉사하고 이 활동을 지원하기",
      fil: "Magboluntaryo at suportahan ang inisyatiba",
      sw: "Jitolee na uunge mkono mpango huu",
      ha: "Ka ba da kai ka tallafa wa wannan shiri",
      jv: "Dadi sukarelawan lan nyengkuyung gerakan iki",
      th: "อาสาและสนับสนุนโครงการ",
      am: "በበጎ ፈቃድ ያገልግሉና ተነሳሽነቱን ይደግፉ",
      mr: "स्वयंसेवक व्हा आणि या उपक्रमाला पाठिंबा द्या",
      te: "స్వచ్ఛందంగా పనిచేసి ఈ ప్రయత్నానికి మద్దతు ఇవ్వండి",
      ta: "தன்னார்வலராகி இந்த முயற்சிக்கு ஆதரவளியுங்கள்",
      gu: "સ્વયંસેવક બનો અને આ પહેલને ટેકો આપો",
      kn: "ಸ್ವಯಂಸೇವಕರಾಗಿ ಈ ಪ್ರಯತ್ನಕ್ಕೆ ಬೆಂಬಲ ನೀಡಿ",
      pa: "ਸਵੈ-ਸੇਵਕ ਬਣੋ ਅਤੇ ਇਸ ਪਹਿਲਕਦਮੀ ਦੀ ਹਮਾਇਤ ਕਰੋ",
      pnb: "رضاکار بنو تے ایس اُپرالے دی حمایت کرو",
      pl: "Dołącz do wolontariatu i wesprzyj inicjatywę",
      uk: "Долучайтеся до волонтерства й підтримайте ініціативу",
      nl: "Doe mee als vrijwilliger en steun het initiatief",
      ro: "Implică-te în voluntariat și sprijină inițiativa",
      ms: "Jadi sukarelawan dan sokong inisiatif ini",
      yo: "Di olùyọ̀ǹda kí o sì ṣe àtìlẹ́yìn fún ìgbésẹ̀ yìí",
      ig: "Bụrụ onye ọrụ afọ ofufo ma kwado atụmatụ a",
      om: "Tola ooltummaan hirmaadhu, jalqabbii kana deeggari",
      uz: "Koʻngilli boʻling va tashabbusni qoʻllab-quvvatlang",
      az: "Könüllü olun və təşəbbüsü dəstəkləyin",
      my: "စေတနာ့ဝန်ထမ်းအဖြစ် ပါဝင်ပြီး ဤအစပျိုးမှုကို ကူညီပါ",
      or: "ସ୍ୱେଚ୍ଛାସେବା କରନ୍ତୁ ଏବଂ ଏହି ପଦକ୍ଷେପକୁ ସମର୍ଥନ କରନ୍ତୁ",
      ml: "സന്നദ്ധസേവനം ചെയ്ത് ഈ സംരംഭത്തെ പിന്തുണയ്ക്കുക",
      ne: "स्वयंसेवा गर्नुहोस् र यो पहललाई सहयोग गर्नुहोस्",
      si: "ස්වේච්ඡාවෙන් සේවය කර මෙම මුලපිරීමට සහාය වන්න",
      ps: "رضاکار شئ او د دې نوښت ملاتړ وکړئ",
      ckb: "ببە بە خۆبەخش و پشتگیریی ئەم دەستپێشخەرییە بکە",
      ku: "Bibe dilxwaz û piştgiriya vê însiyatîfê bike",
      su: "Janten sukarelawan sarta dukung prakarsa ieu",
      el: "Πρόσφερε εθελοντικά και στήριξε την πρωτοβουλία",
      cs: "Zapojte se do dobrovolnictví a podpořte iniciativu",
      sv: "Bli volontär och stöd initiativet",
      kk: "Ерікті болып, бастаманы қолдаңыз",
      zu: "Yiba yivolontiya bese usekela lo mkhankaso",
      xh: "Zinikele ngokuzithandela uxhase eli phulo",
      so: "Iska wax u qabso oo taageer hindisahan",
      rw: "Ba umukorerabushake kandi ushyigikire iki gikorwa",
      sn: "Zvipire kuzvidira uye utsigire chirongwa ichi",
      km: "ស្ម័គ្រចិត្ត និងគាំទ្រគំនិតផ្តួចផ្តើមនេះ",
      bg: "Включете се като доброволци и подкрепете инициативата",
      sr: "Укључите се као волонтери и подржите иницијативу",
      hr: "Uključite se kao volonteri i podržite inicijativu",
      da: "Bliv frivillig, og støt initiativet",
      fi: "Tule vapaaehtoiseksi ja tue hanketta",
      no: "Bli frivillig og støtt initiativet",
      sk: "Pridajte sa ako dobrovoľník a podporte iniciatívu",
      be: "Станьце валанцёрам і падтрымайце ініцыятыву",
      hy: "Դարձեք կամավոր և աջակցեք նախաձեռնությանը",
      ka: "გახდით მოხალისე და მხარი დაუჭირეთ ინიციატივას",
      ti: "ወለንተኛ ኩኑ፡ ነቲ ተበግሶ ደግፉ",
      ln: "Kómá moto ya bolingo-mosala mpe sunga likanisi oyo"
    }
  };
  const pick = (/** @type {Record<string,string>} */ map) => map[$lang] ?? map.en;
  const fill = (/** @type {string} */ s, /** @type {Record<string, string|number>} */ v) =>
    s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

  // ── personal link ──────────────────────────────────────────────────────
  /** @param {string} key */
  function readCookie(key) {
    const row = document.cookie.split('; ').find((r) => r.startsWith(key + '='));
    return row ? decodeURIComponent(row.split('=')[1]) : '';
  }

  let signerId = $state('');
  let origin = $state('https://www.1lev1.com');
  let registerHref = $state('https://www.1lev1.com');

  onMount(() => {
    origin = window.location.origin;
    let linkos = '';
    try {
      linkos = localStorage.getItem('linkos') || '';
    } catch {}
    const fromLinkos = new URLSearchParams(linkos).get('id') || '';
    signerId = String(get(fpval) || readCookie('fpval') || fromLinkos || '');
    if (linkos) registerHref = `https://www.1lev1.com/hascama?${linkos}`;
    try {
      shares = Number(localStorage.getItem('sharesSent')) || 0;
    } catch {}
    canNativeShare = typeof navigator.share === 'function';
    setTimeout(() => (confettiActive = false), 5000);
  });

  // `by` attributes the next signature to this signer (captured in /hascama).
  let link = $derived(
    `${origin}/hascama?` +
      new URLSearchParams({
        ...(/^[\w-]+$/.test(signerId) ? { by: signerId } : {}),
        lang: $lang
      }).toString()
  );
  let message = $derived(pick(T.message));

  // ── sharing ────────────────────────────────────────────────────────────
  let shares = $state(0);
  let copied = $state(false);
  let canNativeShare = $state(false);

  /** @param {string} channel */
  function countShare(channel) {
    shares += 1;
    try {
      localStorage.setItem('sharesSent', String(shares));
    } catch {}
    track('share', { channel, lang: $lang });
  }

  let whatsappHref = $derived(
    `https://wa.me/?text=${encodeURIComponent(`${message}\n${link}`)}`
  );
  let telegramHref = $derived(
    `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(message)}`
  );
  let mailHref = $derived(
    `mailto:?subject=${encodeURIComponent('1💗1')}&body=${encodeURIComponent(`${message}\n\n${link}`)}`
  );

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${message}\n${link}`);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = `${message}\n${link}`;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    copied = true;
    setTimeout(() => (copied = false), 2000);
    countShare('copy');
  }

  async function nativeShare() {
    try {
      await navigator.share({ title: '1💗1', text: message, url: link });
      countShare('native');
    } catch {
      /* dismissed */
    }
  }
</script>

{#if confettiActive}
  <div class="confetti" aria-hidden="true"><Confetti /></div>
{/if}

<main class="page" {dir}>
  <section class="card">
    <header class="greet">
      <p class="hello">{pick(T.hello)} {$userName ?? ''}</p>
      <p class="received">
        {pick(T.received)}
        {#if idx > 1}
          <span class="num">· {fill(pick(T.number), { n: idx.toLocaleString() })}</span>
        {/if}
      </p>
    </header>

    <h1 class="headline">{pick(T.headline)}</h1>
    <p class="sub">{pick(T.sub)}</p>

    <div class="pair" aria-hidden="true">
      <span class="dot me">💗</span>
      <span class="line"></span>
      <span class="dot {shares >= 1 ? 'on' : ''}">1</span>
      <span class="dot {shares >= 2 ? 'on' : ''}">2</span>
    </div>
    <p class="progress" aria-live="polite">
      {shares >= 2 ? pick(T.progressDone) : fill(pick(T.progress), { n: shares })}
    </p>

    <a
      class="btn whatsapp"
      href={whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      onclick={() => countShare('whatsapp')}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"
        ><path
          fill="currentColor"
          d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.36A9.9 9.9 0 1 0 12.04 2Zm5.8 14.06c-.24.68-1.42 1.3-1.96 1.35-.5.05-1.13.07-1.82-.11a16.6 16.6 0 0 1-1.65-.61c-2.9-1.25-4.8-4.17-4.94-4.36-.15-.2-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.26-.29.57-.36.77-.36h.55c.18 0 .42-.07.65.5.24.57.82 1.99.89 2.13.07.15.12.32.02.51-.1.2-.15.32-.29.49l-.44.51c-.15.15-.3.3-.13.6.17.29.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.36 1.46.29.14.46.12.63-.08.17-.19.73-.85.92-1.14.2-.29.39-.24.65-.15.27.1 1.7.8 1.98.95.29.15.48.22.55.34.07.12.07.68-.17 1.36Z"
        /></svg
      >
      {pick(T.whatsapp)}
    </a>

    <div class="row">
      <a
        class="btn small"
        href={telegramHref}
        target="_blank"
        rel="noopener noreferrer"
        onclick={() => countShare('telegram')}>{pick(T.telegram)}</a
      >
      <a class="btn small" href={mailHref} onclick={() => countShare('email')}
        >{pick(T.email)}</a
      >
      {#if canNativeShare}
        <button class="btn small" onclick={nativeShare}>{pick(T.more)}</button>
      {/if}
    </div>

    <label class="link-label" for="personal-link">{pick(T.linkLabel)}</label>
    <div class="link-box">
      <input id="personal-link" dir="ltr" readonly value={link} onfocus={(e) => e.currentTarget.select()} />
      <button class="copy" onclick={copyLink}>{copied ? pick(T.copied) : pick(T.copy)}</button>
    </div>

    <p class="math">{pick(T.math)}</p>
  </section>

  <footer class="sisters">
    <a class="sister" href={registerHref} target="_blank" rel="noopener noreferrer">
      <span>{pick(T.row1lev1)}</span>
      <strong dir="ltr">1💗1 →</strong>
    </a>
    <a class="sister" href="https://consensus.1lev1.com" target="_blank" rel="noopener noreferrer">
      <span>{pick(T.rowConsensus)}</span>
      <strong>{pick(T.consensus)} →</strong>
    </a>
    <nav class="tiny">
      <a href={lhref('/')}>{$t('love.menu.about')}</a>
      <span aria-hidden="true">·</span>
      <a href={lhref('/love')}>{$t('love.menu.map')}</a>
      <span aria-hidden="true">·</span>
      <a href="https://www.1lev1.com/project/15" target="_blank" rel="noopener noreferrer"
        >{pick(T.volunteer)}</a
      >
    </nav>
  </footer>
</main>

<style>
  .page {
    --pink: var(--barbi-pink, #ff0092);
    --ink: #2a2333;
    --muted: #5f5868;
    min-height: 100vh;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    padding: 1.5rem 16px;
    box-sizing: border-box;
    background-color: #bbf0f3;
    background-image: linear-gradient(315deg, #bbf0f3 0%, #f6d285 74%);
    color: var(--ink);
  }
  .confetti {
    position: fixed;
    top: 0;
    left: 50%;
    z-index: 10;
    pointer-events: none;
  }
  .card {
    width: 100%;
    max-width: 560px;
    background: rgba(255, 255, 255, 0.96);
    border-radius: 18px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
    padding: 1.75rem 1.5rem;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
    text-align: center;
  }
  .greet p {
    margin: 0;
  }
  .hello {
    font-weight: 700;
    font-size: 1.1rem;
    color: var(--pink);
  }
  .received {
    color: var(--muted);
    font-size: 0.95rem;
  }
  .num {
    white-space: nowrap;
  }
  .headline {
    margin: 0.25rem 0 0;
    font-size: clamp(1.5rem, 5vw, 2rem);
    line-height: 1.2;
    font-weight: 800;
    background: none;
    color: var(--ink);
    text-shadow: none;
  }
  .sub {
    margin: 0;
    font-size: 1.02rem;
    line-height: 1.55;
    color: var(--muted);
  }
  .pair {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    margin-top: 0.25rem;
  }
  .dot {
    width: 2.4rem;
    height: 2.4rem;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-weight: 700;
    border: 2px dashed #cfc6d6;
    color: #a59cae;
    transition: all 0.3s ease;
  }
  .dot.me {
    border: none;
    font-size: 1.6rem;
  }
  .dot.on {
    border: 2px solid var(--pink);
    background: var(--pink);
    color: #fff;
  }
  .line {
    width: 1.5rem;
    height: 2px;
    background: #cfc6d6;
  }
  .progress {
    margin: 0;
    font-size: 0.9rem;
    color: var(--muted);
    min-height: 1.3em;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    border-radius: 12px;
    padding: 0.7rem 1rem;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
    border: 1px solid rgba(0, 0, 0, 0.1);
    background: #fff;
    color: var(--ink);
    font-size: 1rem;
    transition:
      transform 0.15s ease,
      box-shadow 0.15s ease;
  }
  .btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
  }
  .btn.whatsapp {
    background: #25d366;
    color: #fff;
    border: none;
    font-size: 1.15rem;
    padding: 0.95rem 1rem;
  }
  .row {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  .btn.small {
    flex: 1 1 0;
    min-width: 7rem;
    font-size: 0.95rem;
  }
  .link-label {
    margin-top: 0.4rem;
    font-size: 0.85rem;
    color: var(--muted);
    text-align: start;
  }
  .link-box {
    display: flex;
    gap: 0.4rem;
    margin-top: -0.5rem;
  }
  .link-box input {
    flex: 1;
    min-width: 0;
    padding: 0.6rem 0.7rem;
    border: 1px solid #ddd3e3;
    border-radius: 10px;
    font-size: 0.85rem;
    background: #faf7fc;
    color: var(--ink);
  }
  .copy {
    white-space: nowrap;
    padding: 0.6rem 0.9rem;
    border-radius: 10px;
    border: 1px solid var(--pink);
    background: #fff;
    color: var(--pink);
    font-weight: 600;
    cursor: pointer;
  }
  .math {
    margin: 0.2rem 0 0;
    font-size: 0.8rem;
    color: #8a8293;
  }
  .sisters {
    width: 100%;
    max-width: 560px;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }
  .sister {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.55rem 0.85rem;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.55);
    color: var(--ink);
    text-decoration: none;
    font-size: 0.85rem;
    line-height: 1.35;
  }
  .sister:hover {
    background: rgba(255, 255, 255, 0.85);
  }
  .sister strong {
    color: var(--pink);
    white-space: nowrap;
  }
  .tiny {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 0.4rem;
    font-size: 0.8rem;
    color: var(--muted);
    margin-top: 0.3rem;
  }
  .tiny a {
    color: var(--muted);
  }
</style>
