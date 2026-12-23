// ================= РОЗМОВИ ПЕРЕХОЖИХ (owl 23.12: «Добавь больше фраз нпс. Они должны взаимодействовать между собой тоже») =================
/* Що тут:
   1) банк фраз за місцем (Держпром, опера, сад Шевченка, університет…), часом доби, сезоном і святами — rzLine(): перехожі кажуть різне, а не 5 фраз по колу;
   2) розмови перехожих між собою: двоє зустрілись — зупинились, повернулись одне до одного, по черзі говорять (той, хто говорить, жестикулює кліпом 'talk'), розійшлись;
      на ходу — «Привіт!» — «О, привіт!»; зачепились плечима — «Ой, перепрошую» — «Нічого»;
   3) реакції на події: збили людину (свідки кажуть одне одному, потім питають збитого, як він), машина на тротуарі, сигнал, затор, герой біжить,
      герой щось купив, тривога; хто з телефоном — говорить по телефону; бабусі на лавках пліткують, продавці зазивають.
   Голос: say() (07-people-vehicles.js) — записаний голос для 13 записаних фраз, інші — голосом системи (uk-UA), без звуку чи без українського голосу — хмарка над головою.
   Говорять лише ті, хто ближче RZ.hear до героя; далі розмова йде мовчки (жести). Розмов одночасно не більше RZ.cap (телефон 2), лише в RZ.R від героя.
   Свій генератор випадковості й свій годинник (RZ.clk) — не зсуває Math.random трафіку/перехожих і працює в прискореній симуляції тестів. ?norozm вимикає */
const RZ={on:!/norozm/.test(location.search),clk:0,t:0,cv:[],q:[],cap:MOB?2:3,R:MOB?30:40,hear:17,gap:0,recent:[],ev:0,pm:null,al:false,jamT:0,buyT:0,phT:0,babT:0,selT:0,log:[],n:{conv:0,lines:0}};window.__rz=RZ;
const RZR=(()=>{let s=0x5eed1234;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}})();
const rzPick=L=>L[Math.floor(RZR()*L.length)];

/* ---------- фрази ----------
   Рядок: "теги|текст" або просто "текст". Теги через кому, мають збігтися всі: w — зима, s — літо, m — ранок (5–11), d — день (11–18), e — вечір (18–23), n — ніч (23–5),
   y — новорічні свята (грудень–січень), k:derzh — біля місця зі SPOTS (у 150 м), !w — не зима.
   {він|вона} — за статтю того, хто говорить; <йому|їй> — за статтю того, до кого звертаються. */
const RZL={
 pass:['Перепрошую','Добрий день!','Гарного дня','w|Холодно сьогодні','w|Ой, слизько','w|Обережно, тут лід','w|Ну й мороз сьогодні','w|Сніжок який гарний','w|Ох, і намело',
  's|Ох і спека','s|Хоч би дощик пішов','s|Літо, нарешті!','e|Гарного вечора','n|Доброї ночі','m|Кави б зараз…','m|Ще не прокину{вся|лась}','e|Додому, нарешті','Ох, запізнююсь…',
  'Ой, задума{вся|лась}, вибачте','Харків — найкраще місто','y|З наступаючим!','y|Зі святами вас!','Тримайтеся правого боку','Гарна погода для прогулянки','!w|Гарний день сьогодні',
  'k:derzh|Держпром сьогодні як на листівці','k:derzh|Яка площа велика, аж дух захоплює','k:opera|Біля опери завжди людно','k:shev|У саду Шевченка зараз гарно','k:univ|Студенти, вічно поспішають',
  'k:book|На книжковому сьогодні знижки','k:zoo|Діти в зоопарк просяться','k:nik|Зайду в «Ніколь» погрітися','k:dzerk|Біля струменя завжди призначають побачення','k:cascade|На озері качки, гляньте',
  'n|Ой, щось пізно я гуляю','w,e|Темніє вже так рано…','m|На роботу, як завжди','Шо ж воно таке, нічого не встигаю'],
 block:['Перепрошую','Дозвольте пройти','Обережно!','Ой, вибачте','Можна пройти?','Пропустіть, будь ласка','Тротуар один на всіх','Я поспішаю, вибачте','Ой, ледь не зіткнулися',
  'Ви тут як пам\'ятник стоїте','Дайте пройти, будь ласка','Можна вас обійти?','w|Обережно, слизько, не штовхайтеся'],
 greet:['Добрий день!','m|Доброго ранку!','e|Добрий вечір!','n|Добрий вечір!','Ви когось чекаєте?','Загуби<вся|лася>? Підказати дорогу?','Метро? Он туди, прямо','Шукаєте щось? Питайте',
  'Гарний день сьогодні, правда?','w|Не змерзли? Он кав\'ярня поруч','Ви не з Харкова? Видно, що милуєтеся','k:derzh|Держпром у двадцяті будували, уявляєте?','k:opera|Опера наша — як космічний корабель',
  'k:shev|У саду можна посидіти на лавці','k:univ|До університету — он туди','y|Ялинку на майдані Свободи вже бачили?','s|Морозиво он там продають, смачне'],
 run:['Куди так летиш?','Обережніше!','Ох, молодь…','На пожежу, чи що?','Ледь мене не збив<|ла>!','Не біжи, слизько!','Оце швидкість!'],
 hitWit:['Ой! Людину збили!','Викличте швидку!','Він навіть не загальмував!','Ой лишенько…','Хтось номер запам\'ятав?','Тримайтеся, зараз допоможемо!'],
 hitWit2:['Жах який…','Я все бачи{в|ла}!','Треба поліцію кликати','Ці водії зовсім подуріли','Ой, серце аж закалатало'],
 punchWit:['Ти що робиш?!','Поліцію зараз викличу!','Хуліган!','Люди, та що ж це робиться!','А ну перестань!'],
 punchWit2:['Я все бачи{в|ла}!','Треба поліцію кликати','Що за люди пішли…','Ой, серце аж закалатало','Не підходь до нього'],punchAns:['За що?!','Нічого собі прогулянка…','Та ціл{ий|а} я, дякую','Ну й день сьогодні'],
 hitAsk:['Ви як? Цілі?','Може, швидку викликати?','Посидьте трохи, отямтеся','Ви в порядку?'],
 hitAns:['Та наче ціл{ий|а}…','Болить, але жив{ий|а}','Дякую, все нормально','От водії пішли…','Нічого, до весілля загоїться'],
 dodge:['Ти куди по тротуару?!','Права купив, чи що?!','Ой! Ледь не задавив!','Здурів?!','Тут люди ходять!'],
 dodge0:['Ой!','Ох, налякали!','Обережно!'],
 honk:['Та не сигналь ти так…','Чого сигналиш, бачиш — іду','Ну й нервові всі сьогодні','Ох, вуха закладає'],
 jam:['Знову затор…','Пішки швидше вийде','Метро — найкращий транспорт у Харкові','Машин стільки, що й не пройдеш','w|У сніг завжди затори'],
 buy:['Гарна покупка!','О, і мені таке треба','Не переплатили?','Смачного, якщо це їжа!','Тут недорого, я теж беру','Правильно, себе треба балувати'],
 alert:['Тривога! Ходімо в укриття','До метро, швидше','Знову… Ну, ходімо','Не стійте, йдіть в укриття','Тримайтеся ближче, до метро'],
 chatHero:['Ви щось хотіли?','Приєднуйтесь до розмови!','Ми тут про своє, проходьте','Вам підказати щось?'],
 phone:['Алло? Так, я вже біля метро','Мам, я в центрі, скоро буду','Купи хліба, будь ласка','Ні, на Сумській, біля фонтану','w|Чуєш? Тут такий сніг!','k:derzh|Я біля Держпрому, підходь',
  'Скинь адресу, я загуби{вся|лась}','Давай увечері на каву','Та я в метро, погано чути','Слухай, перенесімо на завтра','Ні, я ще на роботі','Ну все, цілую, бувай','Так-так, записую…',
  'Та ти шо! Серйозно?','Я тобі потім передзвоню','e|Буду через пів години'],
 bump:['Ой, перепрошую','Вибачте!','Ой!'],bumpA:['Нічого','Буває','Та нічого, все добре'],
 hi:['Привіт!','О, привіт!','Добрий день!','Здоров!','Вітаю!'],hiA:['О, привіт! Як ти?','Привіт, біжу!','Добрий день!','Привіт! Набери мене!','О, вітаю!'],
 sell:{yolki:['Ялинки! Пухнасті, свіжі!','Ялинку не бажаєте?','Під Новий рік — найкраща!'],flowers:['Квіти! Купіть квіти!','Тюльпани, троянди, недорого','Для коханої — найкращий букет'],
  seed:['Насіння! Смажене, гаряче!','Насіння, стакан — недорого','Беріть насіння, як у бабусі'],jar:['Соління домашні!','Мед, варення, усе своє','Огірочки, як у мами'],
  crates:['Яблучка, свіженькі!','Картопля, цибуля, морква!','Мандарини, солодкі!'],_:['Підходьте, купуйте!','Свіже, домашнє!','Недорого віддам!','Подивіться, не пошкодуєте']},
 bab:[['Он, знову молодь без шапок ходить','Ой, і не кажи, застудяться'],['На ринку ціни — жах','А пенсія така сама'],['Мій онук у Політехі вчиться','Молодець, розумний хлопець'],
  ['Бачила нову сусідку з третього?','Бачила. Привіталася навіть'],['Кота свого сьогодні не бачила?','Та під лавкою сидить, рудий'],['Ой, тиск у мене сьогодні','Це погода міняється'],
  ['Скоро свята, треба холодець варити','Я вже м\'ясо купила'],['Двірник сьогодні рано почистив','Хоч якась радість'],['Доньці дзвонила?','Дзвонила, все в них добре']]};

/* розмови вдвох: перший рядок — теги (або ''), далі репліки по черзі A, B, A, B */
const RZD=[
 ['','Привіт! Сто років тебе не бачи{в|ла}!','О, привіт! Як ти?','Та нормально, працюю. А ти?','Теж потроху. Треба якось зустрітися'],
 ['w','Бачи{в|ла}, скільки снігу намело?','Ага, ледве до метро дійш{ов|ла}','Добре хоч двірники чистять','Ну, не всюди…'],
 ['y','Ялинку на майдані Свободи бачи{в|ла}?','Ще ні. Гарна?','Дуже! Увечері вся світиться','Треба буде дітей зводити'],
 ['y','Що на Новий рік готуєш?','Олів\'є, як завжди','А я цього разу оселедець під шубою','Класика!'],
 ['s','Ох і спека сьогодні','У саду Шевченка в тіні добре','Підемо туди морозиво їсти?','Давай!'],
 ['','Ти де зараз працюєш?','В айті, на Павловому Полі','О, круто. А я на ХТЗ, як батько','Теж справа'],
 ['','Ти на Барабашово їздиш?','Буває. Там усе є, як завжди','Мені куртку треба нову','Тоді в суботу разом?'],
 ['','Як там «Металіст»?','Та граємо потроху','Головне, що команда жива','Харків — футбольне місто!'],
 ['m','Доброго ранку! На роботу?','Ага, на метро біжу','Я теж. Разом підемо?','Пішли, бо запізнимося'],
 ['e','Додому вже?','Так, втоми{вся|лась} страшенно','Відпочивай. До завтра!','Бувай!'],
 ['','Ви не знаєте, де тут аптека?','Он за рогом, біля магазину','Дякую!','Нема за що'],
 ['!k:derzh','Скажіть, до Держпрому далеко?','Ні, йдіть прямо по Сумській','А пішки встигну?','Хвилин п\'ятнадцять, не більше'],
 ['','Чу{в|ла}, на Благбазі ціни знову піднялися?','Ой, не кажи. Картопля — як золото','А на Сумському ринку дешевше?','Та ніде вже не дешевше'],
 ['','Ти вночі тривогу чу{в|ла}?','Чу{в|ла}. Знову в коридорі сиді{в|ла}','Тримаємось','Тримаємось. Харків незламний'],
 ['','Світло у вас сьогодні було?','Було, з самого ранку','О, а в нас за графіком увечері','Головне — павербанк заряди'],
 ['','Підемо на каву?','Давай! Тут поруч гарна кав\'ярня','Я пригощаю','Тоді я — тістечка'],
 ['k:univ','Ти на пару йдеш?','Та ні, прогуляю','Каразінський не пробачить!','Ой, ну одну можна'],
 ['k:opera','Квитки в оперу вже купи{в|ла}?','Так, на «Лебедине озеро»','Заздрю. Я ще не бу{в|ла}','То ходімо разом!'],
 ['k:zoo','Ти в зоопарку давно бу{в|ла}?','Минулого тижня, з дітьми','Слонів бачили?','Ага, діти в захваті'],
 ['k:book','Знайш{ов|ла} щось цікаве на книжковому?','Старий детектив, майже задарма','Оце знахідка!','Ага, люблю тут ритися'],
 ['k:shev','Пам\'ятаєш, ми тут на побачення ходили?','Звісно, біля фонтана','Романтика…','Ага, давно це було'],
 ['','Кота мого не бачи{в|ла}? Рудий такий','Здається, біля під\'їзду сидів','О, дякую! Знову втік','Коти — вони такі'],
 ['','Ти чого <такий сумний|така сумна>?','Та на роботі завал','Нічого, прорвемося','Дякую, що підтримуєш'],
 ['','Як донька? Вступила?','Так, у Політех!','Молодці! Вітаю!','Дякую, самі раді'],
 ['','Ти по Сумській сьогодні гуля{в|ла}?','Ні, а що там?','Музиканти біля опери грають','Треба сходити'],
 ['w','Ти без шапки? Змерзнеш!','Та я ненадовго, до магазину','Мама б тобі сказала!','Ха, це точно'],
 ['n','Пізно вже, тебе провести?','Дякую, я тут поруч','Напиши, як дійдеш','Обов\'язково'],
 ['','Бачи{в|ла} нові тролейбуси?','Ага, з кондиціонером!','Харків молодець','Наше місто — найкраще'],
 ['','Ти як кажеш: тремпель чи вішак?','Тремпель, звісно!','От і я так кажу','Харків\'яни!'],
 ['s','Поїхали на дачу на вихідних?','Поїхали! Шашлики?','Звісно','Я візьму гітару'],
 ['','Ти сьогодні щось їв?','Тільки каву пи{в|ла}','Ходімо хоч шаурму з\'їмо','Ходімо!'],
 ['','Бачи{в|ла} нове кафе на розі?','Ага, там чудові сирники','Треба спробувати','Раджу!'],
 ['','Як там бабуся?','Нормально, на лавці біля під\'їзду цілими днями','Головне — здоров\'я','Отож бо'],
 ['k:derzh','Я Держпром щоразу фотографую','Та він же не змінюється','А світло щоразу інше!','Ну, тобі видніше'],
 ['k:nik','Зайдемо в «Ніколь» погрітися?','Давай, і кави візьмемо','Там ще знижки','Ой, тоді я пропа{в|ла}'],
 ['w','Ой, ледь не впа{в|ла} на льоду','Тримайся за мене','Дякую. Посипали б піском','Скоро посиплють'],
 ['','Шо там у тебе нового?','Та все по-старому','Ну й добре, стабільність','Отож бо!'],
 ['e','Підемо ввечері на Сумську гуляти?','Давай, біля «Дзеркального струменя»','О восьмій?','Домовились!'],
 ['','Глянь, скільки голубів','Хтось їх насінням годує','Наші, харківські','Ситі, як коти'],
 ['','Ти взагалі звідки?','З Салтівки','А я з Олексіївки','Майже сусіди!'],
 ['','Ти ж на Холодній Горі живеш?','Ага, біля метро','Там увечері гарно','Особливо коли видно все місто'],
 ['','Ти машину вже полагоди{в|ла}?','Ще ні, на СТО черга','Їзди поки на метро','Так і роблю'],
 ['w,y','Подарунки вже купи{в|ла}?','Ні, все в останній день, як завжди','Я теж!','Значить, зустрінемось у «Ніколі»'],
 ['m','Ти чого так рано?','На роботу, зміна з восьмої','А я з собакою гуляю','Щасливчик'],
 ['','Слухай, позич двісті гривень до п\'ятниці','Ну тримай, тільки поверни','Чесне слово!','Знаю я твоє слово…'],
 ['','Діти як, у школі все добре?','Та наче так, оцінки нормальні','А мій знову телефон у руках цілий день','У всіх так'],
 ['','Ти на Новий рік куди?','До батьків, у Мерефу','А я вдома, з друзями','Теж добре'],
 ['','Підкажіть, котра година?','Майже ' +'{дванадцята|дванадцята}','Ой, я запізнююсь!','Біжіть, ще встигнете'],
 ['k:cascade','Підемо на каскад, качок погодуємо?','Хліба тільки нема','Он кіоск, купимо','Пішли!'],
 ['','Ти мене не впізна{в|ла}? Я ж із твого під\'їзду!','Ой, точно! Вибач, у шапці не впізна{в|ла}','Буває','Заходь у гості!']];
/* розмови, коли поруч стоїть герой: обговорюють його пошепки */
const RZH=[['','Дивись, дивись','Що?','Та нічого, здалося'],['','Турист, мабуть','Мабуть, Держпром шукає'],['','Глянь, яка куртка в людини','Гарна. Де такі продають?']];

/* ---------- контекст місця й часу ---------- */
function rzSpots(){if(RZ.sp&&RZ.sp.length)return RZ.sp;RZ.sp=[];if(typeof SPOTS==='undefined'||typeof spotXZ!=='function')return RZ.sp;for(const[k]of SPOTS){try{const p=spotXZ(k);if(p&&isFinite(p[0]))RZ.sp.push([k,p[0],p[1]])}catch(e){}}return RZ.sp}
function rzCtx(x,z){const h=((S.t/60)%24+24)%24,T={w:WINTER,s:SEASON==='summer',m:h>=5&&h<11,d:h>=11&&h<18,e:h>=18&&h<23,n:h>=23||h<5,y:(typeof MONTH!=='undefined')&&(MONTH===12||MONTH===1)&&WINTER};
 let best=null,bd=150;for(const[k,sx,sz]of rzSpots()){const d=Math.hypot(sx-x,sz-z);if(d<bd){bd=d;best=k}}T['k:'+best]=!!best;return T}
function rzOk(tags,T){if(!tags)return true;for(const t of tags.split(',')){const neg=t[0]==='!',k=neg?t.slice(1):t;if(!!T[k]===neg)return false}return true}
function rzSplit(s){const i=s.indexOf('|');if(i>0&&i<16&&!/[{<]/.test(s.slice(0,i)))return[s.slice(0,i),s.slice(i+1)];return['',s]}
/* {чол|жін} — за статтю того, хто говорить; <чол|жін> — за статтю співрозмовника */
function rzG(s,fem,femA){return s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>fem?b:a).replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>femA?b:a)}
/* рядок із банку: підходить за місцем і часом, не з останніх 30 сказаних */
function rzLine(cat,x,z,fem,femA){const L=typeof cat==='string'?RZL[cat]:cat;if(!L||!L.length)return null;const T=rzCtx(x,z);const ok=[];for(const s of L){const[t,txt]=rzSplit(s);if(rzOk(t,T))ok.push(txt)}if(!ok.length)return null;
 let pool=ok;/* записані фрази звучать живим голосом — частину разів беремо саме їх */{const rec=typeof VPH!=='undefined'?ok.filter(t=>VPH.includes(t)):[];if(rec.length&&RZR()<.35)pool=rec}const fresh=pool.filter(t=>!RZ.recent.includes(t));const txt=rzPick(fresh.length?fresh:pool);RZ.recent.push(txt);if(RZ.recent.length>30)RZ.recent.shift();return rzG(txt,fem,femA)}
const rzHeroFem=()=>typeof HERO!=='undefined'&&HERO.sex==='f';
const rzFemG=g=>!!(g&&g.__fem);

/* ---------- сказати: голос або хмарка, лише якщо герой поруч ---------- */
function rzHere(){return inCar?inCar.g.position:P.position}
function rzNear(g,R){const t=rzHere();return Math.hypot(g.position.x-t.x,g.position.z-t.z)<(R||RZ.hear)}
function rzSay(g,txt,fem){if(!g||!txt)return false;RZ.n.lines++;RZ.log.push([Math.round(RZ.clk*10)/10,txt]);if(RZ.log.length>60)RZ.log.shift();if(!rzNear(g))return false;
 if(g.userData.vr==null)g.userData.vr=RZR();/* say() інакше бере Math.random */try{/* голос системи зайнятий іншою реплікою — say() її б мовчки пропустив; показуємо хмаркою (записані фрази грають окремо, їм не заважає) */if(rzBusyVoice()&&!(typeof VPH!=='undefined'&&VPH.includes(txt)&&sndOn()))bubble(g,txt);else say(g,txt,fem)}catch(e){}return true}
const rzBusyVoice=()=>{try{return typeof speechSynthesis!=='undefined'&&speechSynthesis.speaking}catch(e){return false}};
/* черга реплік (з затримкою, щоб відповідь звучала після питання) */
function rzLater(dl,g,txt,fem,fn){RZ.q.push({at:RZ.clk+dl,g,txt,fem,fn})}
function rzDur(txt){return 1.1+txt.length*.065}
/* простий перехожий, з яким можна щось робити */
function rzFree(p){return p&&p.g&&p.g.visible&&p.g.parent&&!p.free&&!p.crowd&&!p.cop&&!p.chase&&!(p.down>0)&&!(p.inb>0)&&!p.dg&&!(p.panic>0)&&!p.rz}

/* ---------- розмова вдвох ---------- */
function rzStart(a,b,lines){if(!a||!b||a===b||a.rz||b.rz)return null;const c={a,b,L:lines,i:0,next:RZ.clk+.7,end:0,fa:pedFem(a),fb:pedFem(b),t0:RZ.clk,heroAsk:0};a.rz=c;b.rz=c;a.rzQ=b.g;b.rzQ=a.g;a.wait=Math.max(a.wait||0,.5);b.wait=Math.max(b.wait||0,.5);RZ.cv.push(c);RZ.n.conv++;return c}
function rzStop(c,why){const i=RZ.cv.indexOf(c);if(i>=0)RZ.cv.splice(i,1);for(const p of[c.a,c.b]){if(p.rz!==c)continue;p.rz=null;p.rzQ=null;p.rzSpk=0;p.g.userData.talk3=false;if(!(p.down>0)&&!p.faceP)p.wait=Math.min(p.wait||0,.2+RZR()*.6);p.rzCd=RZ.clk+70+RZR()*90;p.passed=0}c.why=why}
function rzConvTick(c,dt){const{a,b}=c;
 {const why=!a.g.visible||!b.g.visible?'сховались':a.down>0||b.down>0?'збили':a.inb>0||b.inb>0?'зайшли в дім':a.dg||b.dg?'ухилялись':a.chase||b.chase?'бійка':a.faceP||b.faceP?'до героя':ALERT.on?'тривога':(typeof MET!=='undefined'&&MET.on)?'метро':'';if(why){rzStop(c,why);return}}
 if(RZ.clk-c.t0>45){rzStop(c,'довго');return}
 const dx=b.g.position.x-a.g.position.x,dz=b.g.position.z-a.g.position.z,d=Math.hypot(dx,dz)||1e-3;if(d>3.2){rzStop(c,'розійшлись');return}
 /* стоять на відстані розмови ~1,1 м (не впритул, не через півтротуару) */if(Math.abs(d-1.1)>.12){const k=(d-1.1)/d*Math.min(1,dt*1.5)*.5,mx=dx*k,mz=dz*k;
  for(const[p,s]of[[a,1],[b,-1]]){const nx=p.g.position.x+mx*s,nz=p.g.position.z+mz*s;if(!blocked(nx,nz,.2)){p.ex=(p.ex||0)+mx*s;p.ez=(p.ez||0)+mz*s;p.g.position.x=nx;p.g.position.z=nz}}}
 for(const p of[a,b])p.wait=Math.max(p.wait||0,.35);
 /* герой стоїть упритул до тих, хто розмовляє, — до нього звертаються (раз на розмову) */
 if(!c.heroAsk&&!inCar&&PTK.still>2){const t=P.position;if(Math.hypot((a.g.position.x+b.g.position.x)/2-t.x,(a.g.position.z+b.g.position.z)/2-t.z)<2){c.heroAsk=1;const s=RZR()<.5?a:b;rzLater(.2,s.g,rzLine('chatHero',t.x,t.z,pedFem(s),rzHeroFem()),pedFem(s));c.next=Math.max(c.next,RZ.clk+3)}}
 if(RZ.clk<c.next)return;
 if(c.i>=c.L.length){if(!c.end){c.end=RZ.clk+1.2;a.rzSpk=b.rzSpk=0;a.g.userData.talk3=b.g.userData.talk3=false;c.next=c.end;return}rzStop(c,'договорили');return}
 const sp=c.i%2?b:a,ls=sp===a?b:a;if(rzNear(sp.g)&&rzBusyVoice()){if(!c.w0)c.w0=RZ.clk;if(RZ.clk-c.w0<2.5){c.next=RZ.clk+.3;return}}c.w0=0;/* інший говорить голосом — почекати до 2,5 с, щоб не перебити (далі — хмаркою, див. rzSay) */
 const txt=rzG(c.L[c.i],pedFem(sp),pedFem(ls));sp.rzSpk=1;ls.rzSpk=0;sp.g.userData.talk3=true;ls.g.userData.talk3=false;rzSay(sp.g,txt,pedFem(sp));c.i++;c.next=RZ.clk+rzDur(txt)+.35+RZR()*.5}

/* шукаємо пари: обоє йдуть, 0,8–2,4 м одне від одного, поруч не юрба, не на проїжджій частині */
function rzFind(){if(RZ.cv.length>=RZ.cap||ALERT.on||(typeof MET!=='undefined'&&MET.on)||(typeof APT!=='undefined'&&APT.on))return;const t=rzHere(),C=[];
 for(const p of PEDS){if(!rzFree(p)||(p.rzCd||0)>RZ.clk||(p.wait||0)>0||p.xwt>0||p.xw)continue;const x=p.g.position.x,z=p.g.position.z;if(Math.abs(x-t.x)>RZ.R||Math.abs(z-t.z)>RZ.R)continue;const dh=Math.hypot(x-t.x,z-t.z);if(dh>RZ.R||dh<2.5)continue;C.push(p)}
 for(let i=0;i<C.length&&RZ.cv.length<RZ.cap;i++)for(let j=i+1;j<C.length;j++){const a=C[i],b=C[j];if(a.rz||b.rz)continue;const dx=a.g.position.x-b.g.position.x,dz=a.g.position.z-b.g.position.z;if(Math.abs(dx)>2.4||Math.abs(dz)>2.4)continue;const d=Math.hypot(dx,dz);if(d<.8||d>2.4)continue;
  if(RZR()>.22)continue;const mx=(a.g.position.x+b.g.position.x)/2,mz=(a.g.position.z+b.g.position.z)/2;
  if(typeof roadDist==='function'&&typeof RP!=='undefined'&&RP&&roadDist(mx,mz)<.6)continue;if(typeof carEdge==='function'&&carEdge(mx,mz)<.3)continue;
  let n=0;for(const q of C)if(Math.abs(q.g.position.x-mx)<6&&Math.abs(q.g.position.z-mz)<6)n++;if(n>5)continue;
  const T=rzCtx(mx,mz),hn=Math.hypot(mx-t.x,mz-t.z)<5&&!inCar;let pool=RZD.filter(D=>rzOk(D[0],T));if(hn&&RZR()<.35)pool=RZH;const D=rzPick(pool.length?pool:RZD);
  if(D!==RZ.lastD){RZ.lastD=D;rzStart(a,b,D.slice(1))}break}}

/* на ходу: привітались, зачепились плечима */
function rzPassing(){const t=rzHere();if(RZ.clk<RZ.gap)return;const C=[];for(const p of PEDS){if(!rzFree(p)||(p.wait||0)>0)continue;if(Math.abs(p.g.position.x-t.x)<RZ.hear&&Math.abs(p.g.position.z-t.z)<RZ.hear)C.push(p)}
 for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const a=C[i],b=C[j],dx=a.g.position.x-b.g.position.x,dz=a.g.position.z-b.g.position.z,d=Math.hypot(dx,dz);if(d>1.9)continue;
  if(d<.62&&(a.rzB||0)<RZ.clk&&RZR()<.25){a.rzB=b.rzB=RZ.clk+40;RZ.gap=RZ.clk+3;rzSay(a.g,rzLine('bump',a.g.position.x,a.g.position.z,pedFem(a)),pedFem(a));rzLater(1.1,b.g,rzLine('bumpA',b.g.position.x,b.g.position.z,pedFem(b)),pedFem(b));return}
  const fa=Math.sin(a.g.rotation.y)*Math.sin(b.g.rotation.y)+Math.cos(a.g.rotation.y)*Math.cos(b.g.rotation.y);/* ідуть назустріч */
  if(fa<-.6&&d>1&&(a.rzH||0)<RZ.clk&&(b.rzH||0)<RZ.clk&&RZR()<.06){a.rzH=b.rzH=RZ.clk+120;RZ.gap=RZ.clk+3.5;rzSay(a.g,rzLine('hi',a.g.position.x,a.g.position.z,pedFem(a),pedFem(b)),pedFem(a));rzLater(1,b.g,rzLine('hiA',b.g.position.x,b.g.position.z,pedFem(b),pedFem(a)),pedFem(b));return}}}

/* ---------- події ---------- */
function rzWitness(V,punch){const vx=V.g.position.x,vz=V.g.position.z,W=[];for(const p of PEDS){if(p===V||!p.g.visible||p.free||p.cop||p.down>0||p.inb>0||p.chase)continue;const d=Math.hypot(p.g.position.x-vx,p.g.position.z-vz);if(d<14)W.push([d,p])}
 W.sort((a,b)=>a[0]-b[0]);const w=W.slice(0,2).map(x=>x[1]);for(const p of w){if(p.rz)rzStop(p.rz,'подія');p.wait=Math.max(p.wait||0,3.5+RZR());p.rzQ=V.g;p.rzSpk=1;p.rzEv=RZ.clk+4.5}
 if(!w.length)return;V.rzW=w[0];const t=P.position;
 V.rzPunch=punch;rzSay(w[0].g,rzLine(punch?'punchWit':'hitWit',vx,vz,pedFem(w[0])),pedFem(w[0]));if(w[1])rzLater(2,w[1].g,rzLine(punch?'punchWit2':'hitWit2',vx,vz,pedFem(w[1])),pedFem(w[1]))}
function rzVictimUp(V){const W=V.rzW;V.rzW=null;if(!W||!W.g.visible||W.down>0||W.rz||Math.hypot(W.g.position.x-V.g.position.x,W.g.position.z-V.g.position.z)>8||!rzNear(V.g))return;
 V.wait=Math.max(V.wait||0,4);V.rzQ=W.g;W.wait=Math.max(W.wait||0,4);W.rzQ=V.g;W.rzEv=V.rzEv=RZ.clk+4.5;W.rzSpk=1;
 rzSay(W.g,rzLine('hitAsk',W.g.position.x,W.g.position.z,pedFem(W),pedFem(V)),pedFem(W));rzLater(1.9,V.g,rzLine(V.rzPunch?'punchAns':'hitAns',V.g.position.x,V.g.position.z,pedFem(V)),pedFem(V),()=>{W.rzSpk=0;V.rzSpk=1})}
/* сигнал машини міста: хтось поруч бурчить */
if(typeof aiHonk==='function'){const _h=aiHonk;aiHonk=function(c){const r=_h.apply(this,arguments);try{if(RZ.on&&RZ.clk>=RZ.gap&&RZR()<.3){let b=null,bd=10;for(const p of PEDS){if(!rzFree(p))continue;const d=Math.hypot(p.g.position.x-c.g.position.x,p.g.position.z-c.g.position.z);if(d<bd){bd=d;b=p}}
 if(b&&rzNear(b.g)){RZ.gap=RZ.clk+4;rzLater(.8,b.g,rzLine('honk',b.g.position.x,b.g.position.z,pedFem(b)),pedFem(b))}}}catch(e){}return r}}

/* ---------- щокадру ---------- */
function rzTick(dt){if(!RZ.on||typeof PEDS==='undefined'||typeof P==='undefined')return;RZ.clk+=dt;
 for(let i=RZ.q.length-1;i>=0;i--){const q=RZ.q[i];if(RZ.clk<q.at)continue;RZ.q.splice(i,1);if(q.g&&q.g.parent&&q.txt)rzSay(q.g,q.txt,q.fem);if(q.fn)try{q.fn()}catch(e){}}
 for(let i=RZ.cv.length-1;i>=0;i--)rzConvTick(RZ.cv[i],dt);
 /* збиті, втеча від машини на тротуарі — по зміні стану */
 const t=rzHere(),onFoot=!inCar;
 for(const p of PEDS){if(p.free||!p.g.parent)continue;const dn=p.down>0;
  if(dn&&!p.rzDn&&p.g.visible&&rzNear(p.g,25)){const punch=!p.fly/* удар героя (08-ui-hero.js punch) кладе без польоту, машина — з польотом (07c pedHit) */;rzWitness(p,punch)}
  else if(!dn&&p.rzDn&&p.g.visible){rzVictimUp(p)}p.rzDn=dn;
  if(p.dg&&!p.rzDg&&p.g.visible&&rzNear(p.g,14)&&RZ.clk>=RZ.gap){RZ.gap=RZ.clk+2.5;const car=inCar&&Math.hypot(inCar.g.position.x-p.g.position.x,inCar.g.position.z-p.g.position.z)<14;rzLater(.25,p.g,rzLine(car?'dodge':'dodge0',p.g.position.x,p.g.position.z,pedFem(p)),pedFem(p))}p.rzDg=!!p.dg;
  if(p.rzEv&&RZ.clk>p.rzEv){p.rzEv=0;if(!p.rz){p.rzQ=null;p.rzSpk=0}}}
 RZ.t-=dt;if(RZ.t>0)return;RZ.t=.5;
 /* тривога почалась — двоє найближчих кличуть в укриття */
 if(ALERT.on&&!RZ.al){const L=PEDS.filter(p=>rzFree(p)&&rzNear(p.g,25)).sort((a,b)=>Math.hypot(a.g.position.x-t.x,a.g.position.z-t.z)-Math.hypot(b.g.position.x-t.x,b.g.position.z-t.z)).slice(0,2);
  L.forEach((p,i)=>rzLater(1+i*2.2,p.g,rzLine('alert',p.g.position.x,p.g.position.z,pedFem(p)),pedFem(p)))}RZ.al=ALERT.on;
 if(ALERT.on){for(const c of RZ.cv.slice())rzStop(c,'тривога');return}
 rzFind();rzPassing();
 /* герой біжить повз */
 {const sp=RZ.pp?Math.hypot(t.x-RZ.pp[0],t.z-RZ.pp[1])/.5:0;RZ.pp=[t.x,t.z];if(onFoot&&sp>5.5&&RZ.clk>=RZ.gap)for(const p of PEDS){if(!rzFree(p)||p.rzRun>RZ.clk)continue;if(Math.hypot(p.g.position.x-t.x,p.g.position.z-t.z)<1.9&&RZR()<.5){p.rzRun=RZ.clk+60;RZ.gap=RZ.clk+3;rzLater(.3,p.g,rzLine('run',t.x,t.z,pedFem(p),rzHeroFem()),pedFem(p));break}}}
 /* затор: багато машин стоять біля героя */
 if(onFoot&&RZ.clk>RZ.jamT&&typeof CARS!=='undefined'){let n=0;for(const c of CARS)if(c.ai&&c.g.visible&&(c.sp||0)<.3&&Math.abs(c.g.position.x-t.x)<35&&Math.abs(c.g.position.z-t.z)<35)n++;
  if(n>=6){const b=PEDS.find(p=>rzFree(p)&&rzNear(p.g,9));if(b){RZ.jamT=RZ.clk+70;RZ.gap=RZ.clk+3;rzSay(b.g,rzLine('jam',t.x,t.z,pedFem(b)),pedFem(b))}}}
 /* герой щось купив: гроші поменшали, а він пішки — хтось поруч коментує */
 if(typeof S!=='undefined'&&typeof S.money==='number'){if(RZ.pm!=null&&S.money<RZ.pm&&RZ.pm-S.money<=5000&&onFoot&&RZ.clk>RZ.buyT){let b=null,bd=7;for(const p of PEDS){if(!rzFree(p))continue;const d=Math.hypot(p.g.position.x-t.x,p.g.position.z-t.z);if(d<bd){bd=d;b=p}}
  if(b){RZ.buyT=RZ.clk+45;rzLater(1.2,b.g,rzLine('buy',t.x,t.z,pedFem(b),rzHeroFem()),pedFem(b))}}RZ.pm=S.money}
 /* розмова по телефону */
 if(RZ.clk>RZ.phT&&RZ.clk>=RZ.gap){RZ.phT=RZ.clk+4;for(const p of PEDS){if(!rzFree(p)||!p.g.userData.o||p.g.userData.o.prop!=='phone'||(p.rzPh||0)>RZ.clk)continue;if(!rzNear(p.g,9))continue;
  p.rzPh=RZ.clk+14+RZR()*12;RZ.gap=RZ.clk+3;rzSay(p.g,rzLine('phone',p.g.position.x,p.g.position.z,pedFem(p)),pedFem(p));break}}
 /* бабусі на лавках і продавці (двори, 07e-dvory.js) */
 if(onFoot&&typeof DV!=='undefined'&&DV.init){
  if(RZ.clk>RZ.babT&&RZ.clk>=RZ.gap){RZ.babT=RZ.clk+3;for(const q of DV.B){const G=q.G&&q.G.filter(g=>g.parent);if(!G||G.length<2||(q.rzT||0)>RZ.clk)continue;if(!rzNear(G[0],11))continue;
    q.rzT=RZ.clk+16+RZR()*14;RZ.gap=RZ.clk+4;const D=rzPick(RZL.bab);rzSay(G[0],D[0],rzFemG(G[0]));rzLater(rzDur(D[0])+.3,G[1],D[1],rzFemG(G[1]));break}}
  if(RZ.clk>RZ.selT&&RZ.clk>=RZ.gap){for(const q of DV.T){const g=q.G&&q.G[0];if(!g||!g.parent||(q.rzT||0)>RZ.clk)continue;if(Math.hypot(g.position.x-t.x,g.position.z-t.z)>4.5)continue;
    q.rzT=RZ.clk+28;RZ.selT=RZ.clk+8;RZ.gap=RZ.clk+3;rzSay(g,rzLine(RZL.sell[q.kind]||RZL.sell._,g.position.x,g.position.z,rzFemG(g)),rzFemG(g));break}}}}
/* для автотесту */
RZ.stat=()=>({conv:RZ.cv.length,started:RZ.n.conv,lines:RZ.n.lines,cap:RZ.cap,log:RZ.log.slice(-12)});
RZ.all=()=>{const out=[];const add=(k,s)=>{const[t,x]=rzSplit(s);out.push([k,t,x])};for(const k in RZL){const v=RZL[k];if(k==='sell'){for(const s in v)v[s].forEach(x=>add('sell.'+s,x))}else if(k==='bab')v.forEach(d=>d.forEach(x=>add('bab',x)));else v.forEach(x=>add(k,x))}
 RZD.forEach(d=>d.slice(1).forEach(x=>out.push(['dialog',d[0],x])));RZH.forEach(d=>d.slice(1).forEach(x=>out.push(['hero',d[0],x])));return out};
RZ.f={rzStart,rzStop,rzTick,rzLine,rzG,rzCtx,rzOk,rzFind,RZD,RZL,pedTick:(p,dt)=>pedTick(p,dt),pedSeparate:dt=>pedSeparate(dt),roadDist:(x,z)=>roadDist(x,z),blocked:(x,z,r)=>blocked(x,z,r),bubble:(g,t)=>bubble(g,t),lifeTick:dt=>lifeTick(dt)};
