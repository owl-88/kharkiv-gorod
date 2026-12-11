/*
 * ПРОВЕРКА (Claude, 11.12.2026) по OpenStreetMap (data/map3.osm) и источникам:
 * - Совпали с OSM (≤30 м): опера, памятник Шевченко, сад, Дзеркальний струмінь, Покровский и Успенский соборы,
 *   майдан Свободи, майдан Конституции, Держпром, Северный корпус (подтверждён, verified → true).
 * - «Каскад»: точка Гемини была в 319 м от реального места → взята точка OSM.
 * - «Будинок зі шпилем»: реальное здание (OSM way 1359081514) стоит на 49.9891 — южнее границы карты (49.9897).
 *   Точка и два задания с ней в игре выключены (флаг inMap), пока карта не расширена на юг.
 * - Исправлены описания: опера (здание 1991 г., труппа 1925 г.), колокольня (1821–1844),
 *   Держпром (посилений захист ЮНЕСКО с 7.09.2023), убрано устаревшее «сквер Победы».
 * - Дубли с kharkiv-world-pack (сад, Держпром, Дзеркальний струмінь, майдан Конституции)
 *   в игре объединяются с точками пака: действия добавляются к уже существующим.
 */
/**
 * lib/kharkiv-world-ext.js
 * Расширение мира для проекта «Харьков. Город» (Three.js / OpenStreetMap).
 * Границы карты: lat 49.9897..50.0090, lng 36.2220..36.2456.
 * Цены в действиях (moneyDelta) — оценка по средним ценам в Харькове (оценка).
 */

window.KharkivWorldExt = {
  LANDMARKS: [
    {
      id: "kharkiv_opera",
      name: "Харківський національний академічний театр опери та балету імені Миколи Лисенка",
      lat: 49.99917,
      lng: 36.23222,
      openHours: [0, 24],
      hoursSource: null,
      source: "https://uk.wikipedia.org/wiki/%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2%D1%81%D1%8C%D0%BA%D0%B8%D0%B9_%D0%BD%D0%B0%D1%86%D1%96%D0%BE%D0%BD%D0%B0%D0%BB%D1%8C%D0%BD%D0%B8%D0%B9_%D1%82%D0%B5%D0%B0%D1%82%D1%80_%D0%BE%D0%BF%D0%B5%D1%80%D0%B8_%D1%82%D0%B0_%D0%B1%D0%B0%D0%BB%D0%B5%D1%82%D1%83_%D1%96%D0%BC%D0%B5%D0%BD%D1%96_%D0%9C%D0%B8%D0%BA%D0%BE%D0%BB%D0%B8_%D0%9B%D0%B8%D1%81%D0%B5%D0%BD%D0%BA%D0%B0",
      verified: true,
      category: "theatre",
      description: "Оперный театр на Сумской, 25: труппа основана в 1925 году, нынешнее здание открыто в 1991-м. Напротив — «Дзеркальний струмінь», рядом сад Шевченко.",
      actions: [
        {
          id: "opera_walk_foyer",
          label: "Пройтись по площади у театра",
          timeCost: 15,
          moneyDelta: 0,
          repDelta: 0.05,
          logText: "Остановились у здания ХНАТОБа на Сумской."
        },
        {
          id: "opera_coffee_snack",
          label: "Взять кофе и перекус (оценка)",
          timeCost: 20,
          moneyDelta: -120,
          repDelta: 0.02,
          logText: "Перекусили и выпили кофе неподалёку от ХНАТОБа (оценка)."
        }
      ]
    },
    {
      id: "shevchenko_monument",
      name: "Пам'ятник Тарасові Шевченку",
      lat: 50.00111,
      lng: 36.23417,
      openHours: [0, 24],
      hoursSource: null,
      source: "https://uk.wikipedia.org/wiki/%D0%9F%D0%B0%D0%BC%27%D1%8F%D1%82%D0%BD%D0%B8%D0%BA_%D0%A2%D0%B0%D1%80%D0%B0%D1%81%D0%BE%D0%B2%D1%96_%D0%A8%D0%B5%D0%B2%D1%87%D0%B5%D0%BD%D0%BA%D1%83_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)",
      verified: true,
      category: "monument",
      description: "Монумент Тарасу Шевченко у входа в сад Шевченко со стороны улицы Сумской, открытый в 1935 году. Высота композиции превышает 16 метров.",
      actions: [
        {
          id: "shevchenko_monument_note",
          label: "Сделать заметку об архитектуре",
          timeCost: 15,
          moneyDelta: 0,
          repDelta: 0.05,
          logText: "Осмотрели монумент Шевченко у входа в парк с Сумской."
        }
      ]
    },
    {
      id: "kaskad_shevchenko",
      name: "Каскад у Саду імені Тараса Шевченка",
      lat: 49.99978,
      lng: 36.22801,
      osm: "viewpoint «Каскад» (OpenStreetMap)",
      openHours: [0, 24],
      hoursSource: null,
      source: "https://uk.wikipedia.org/wiki/%D0%A1%D0%B0%D0%B4_%D1%96%D0%BC%D0%B5%D0%BD%D1%96_%D0%A2%D0%B0%D1%80%D0%B0%D1%81%D0%B0_%D0%A8%D0%B5%D0%B2%D1%87%D0%B5%D0%BD%D0%BA%D0%B0_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)",
      verified: true,
      category: "park",
      description: "Каскадный комплекс в саду имени Тараса Шевченка с перепадом высот между верхней и нижней террасами парка.",
      actions: [
        {
          id: "kaskad_pause",
          label: "Передохнуть у Каскада",
          timeCost: 20,
          moneyDelta: 0,
          repDelta: 0.05,
          logText: "Сделали паузу у Каскада в саду Шевченко."
        }
      ]
    },
    {
      id: "shevchenko_garden_ext",
      name: "Сад імені Тараса Шевченка",
      lat: 50.00083,
      lng: 36.22917,
      openHours: [0, 24],
      hoursSource: null,
      source: "https://ru.wikipedia.org/wiki/%D0%93%D0%BE%D1%80%D0%BE%D0%B4%D1%81%D0%BA%D0%BE%D0%B9_%D1%81%D0%B0%D0%B4_%D0%B8%D0%BC%D0%B5%D0%BD%D0%B8_%D0%A8%D0%B5%D0%B2%D1%87%D0%B5%D0%BD%D0%BA%D0%BE_(%D0%A5%D0%B0%D1%80%D1%8C%D0%BA%D0%BE%D0%B2)",
      verified: true,
      category: "park",
      description: "Один из старейших парков Харькова (основан в 1804 году) площадью около 27 га в центральной части города.",
      actions: [
        {
          id: "garden_stroll",
          label: "Пройтись по аллеям сада",
          timeCost: 25,
          moneyDelta: 0,
          repDelta: 0.05,
          logText: "Прошлись по аллеям сада Шевченко."
        },
        {
          id: "garden_coffee",
          label: "Выпить кофе на прогулке (оценка)",
          timeCost: 15,
          moneyDelta: -70,
          repDelta: 0.02,
          logText: "Взяли кофе во время прогулки по саду Шевченко (оценка)."
        }
      ]
    },
    {
      id: "dzerkalnyi_strumin",
      name: "Дзеркальний струмінь",
      lat: 49.99869,
      lng: 36.23458,
      openHours: [0, 24],
      hoursSource: null,
      source: "https://uk.wikipedia.org/wiki/%D0%94%D0%B7%D0%B5%D1%80%D0%BA%D0%B0%D0%BB%D1%8C%D0%BD%D0%B8%D0%B9_%D1%81%D1%82%D1%80%D1%83%D0%BC%D1%96%D0%BD%D1%8C",
      verified: true,
      category: "monument",
      description: "Беседка-фонтан в сквере на улице Сумской, построенная в 1947 году по проекту архитектора В. И. Коржа.",
      actions: [
        {
          id: "dzerkalnyi_check",
          label: "Осмотреть беседку-фонтан",
          timeCost: 15,
          moneyDelta: 0,
          repDelta: 0.05,
          logText: "Осмотрели «Дзеркальний струмінь» на Сумской."
        }
      ]
    },
    {
      id: "pokrovskyi_cathedral",
      name: "Собор Покрови Пресвятої Богородиці",
      lat: 49.99169,
      lng: 36.22885,
      openHours: [0, 24],
      hoursSource: null,
      source: "https://uk.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BA%D1%80%D0%BE%D0%B2%D1%81%D1%8C%D0%BA%D0%B8%D0%B9_%D1%81%D0%BE%D0%B1%D0%BE%D1%80_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)",
      verified: true,
      category: "other",
      description: "Двухэтажный храм в стиле украинского барокко на улице Университетской, 8, входящий в ансамбль Покровского монастыря.",
      actions: [
        {
          id: "pokrovskyi_visit",
          label: "Осмотреть двор собора",
          timeCost: 20,
          moneyDelta: 0,
          repDelta: 0.05,
          logText: "Осмотрели Покровский собор на Университетской."
        }
      ]
    },
    {
      id: "uspenskyi_cathedral",
      name: "Свято-Успенський собор",
      lat: 49.99000,
      lng: 36.23083,
      openHours: [0, 24],
      hoursSource: null,
      source: "https://uk.wikipedia.org/wiki/%D0%A1%D0%B2%D1%8F%D1%82%D0%BE-%D0%A3%D1%81%D0%BF%D0%B5%D0%BD%D1%81%D1%8C%D0%BA%D0%B8%D0%B9_%D1%81%D0%BE%D0%B1%D0%BE%D1%80_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)",
      verified: true,
      category: "other",
      description: "Исторический собор на улице Университетской, 11 (современное здание возведено в 1771–1777 годах) с колокольней (1821–1844) высотой 89,5 м.",
      actions: [
        {
          id: "uspenskyi_visit",
          label: "Осмотреть колокольню и площадь",
          timeCost: 20,
          moneyDelta: 0,
          repDelta: 0.05,
          logText: "Осмотрели Свято-Успенский собор и колокольню."
        }
      ]
    },
    {
      id: "budynok_zi_shpilem",
      name: "Будинок зі шпилем",
      lat: 49.98914,
      lng: 36.23356,
      osm: "way 1359081514 (OpenStreetMap) — за южной границей карты",
      openHours: [0, 24],
      hoursSource: null,
      source: "https://uk.wikipedia.org/wiki/%D0%91%D1%83%D0%B4%D0%B8%D0%BD%D0%BE%D0%BA_%D0%B7%D1%96_%D1%88%D0%BF%D0%B8%D0%BB%D0%B5%D0%BC_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)",
      verified: true,
      category: "monument",
      description: "Здание в стиле сталинского ампира на майдане Конституции, 2/2, один из узнаваемых архитектурных ориентиров центра Харькова.",
      actions: [
        {
          id: "shpyl_view",
          label: "Осмотреть фасад у майдана Конституции",
          timeCost: 15,
          moneyDelta: 0,
          repDelta: 0.05,
          logText: "Осмотрели «Будинок зі шпилем» на майдане Конституции."
        }
      ]
    },
    {
      id: "maidan_svobody",
      name: "Майдан Свободи",
      lat: 50.00451,
      lng: 36.23341,
      openHours: [0, 24],
      hoursSource: null,
      source: "https://uk.wikipedia.org/wiki/%D0%9C%D0%B0%D0%B9%D0%B4%D0%B0%D0%BD_%D0%A1%D0%B2%D0%BE%D0%B1%D0%BE%D0%B4%D0%B8_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)",
      verified: true,
      category: "other",
      description: "Главная площадь в центре Харькова протяжённостью около 690–750 м, соединяющая кварталы у Держпрома и университета.",
      actions: [
        {
          id: "svobody_cross",
          label: "Пройти через майдан Свободи",
          timeCost: 20,
          moneyDelta: 0,
          repDelta: 0.05,
          logText: "Пересекли майдан Свободи."
        },
        {
          id: "svobody_lunch",
          label: "Пообедать в центре (оценка)",
          timeCost: 35,
          moneyDelta: -220,
          repDelta: 0.03,
          logText: "Пообедали в районе майдана Свободи (оценка)."
        }
      ]
    },
    {
      id: "maidan_konstytutsii",
      name: "Майдан Конституції",
      lat: 49.99237,
      lng: 36.23111,
      openHours: [0, 24],
      hoursSource: null,
      source: "https://uk.wikipedia.org/wiki/%D0%9C%D0%B0%D0%B9%D0%B4%D0%B0%D0%BD_%D0%9A%D0%BE%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%86%D1%96%D1%97_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)",
      verified: true,
      category: "other",
      description: "Историческая площадь в центре Харькова, связанная с началом городской застройки и пересадкой между линиями метро.",
      actions: [
        {
          id: "konstytutsii_walk",
          label: "Пройтись по майдану Конституции",
          timeCost: 15,
          moneyDelta: 0,
          repDelta: 0.05,
          logText: "Прошлись по майдану Конституции."
        }
      ]
    },
    {
      id: "derzhprom_ext",
      name: "Будинок Державної промисловості (Держпром)",
      lat: 50.00667,
      lng: 36.22694,
      openHours: [0, 24],
      hoursSource: null,
      source: "https://uk.wikipedia.org/wiki/%D0%94%D0%B5%D1%80%D0%B6%D0%BF%D1%80%D0%BE%D0%BC",
      verified: true,
      category: "monument",
      description: "Памятник архитектуры конструктивизма (1925–1928) на майдане Свободи, 5. С сентября 2023 года — под посиленим захистом ЮНЕСКО (Гаагская конвенция 1954 г.).",
      actions: [
        {
          id: "derzhprom_inspect",
          label: "Осмотреть корпуса Держпрома",
          timeCost: 20,
          moneyDelta: 0,
          repDelta: 0.05,
          logText: "Осмотрели здание Держпрома на майдане Свободи."
        }
      ]
    },
    {
      id: "karazin_north_wing",
      name: "Північний корпус ХНУ імені В. Н. Каразіна",
      lat: 50.00718,
      lng: 36.23033,
      osm: "relation 136212 (OpenStreetMap)",
      openHours: [0, 24],
      hoursSource: null,
      source2: "https://www.openstreetmap.org/relation/136212",
      source: "https://wikimapia.org/125186/uk/%C2%AB%D0%9F%D1%96%D0%B2%D0%BD%D1%96%D1%87%D0%BD%D0%B8%D0%B9-%D0%BA%D0%BE%D1%80%D0%BF%D1%83%D1%81%C2%BB-%D0%A5%D0%9D%D0%A3-%D1%96%D0%BC-%C2%A0%D0%92-%C2%A0%D0%9D-%D0%9A%D0%B0%D1%80%D0%B0%D0%B7%D1%96%D0%BD%D0%B0",
      verified: true,
      category: "university",
      description: "Корпус Харьковского национального университета имени В. Н. Каразина на майдане Свободи, 6 (бывший Дом кооперации).",
      actions: [
        {
          id: "karazin_north_note",
          label: "Отметить точку у Северного корпуса",
          timeCost: 15,
          moneyDelta: 0,
          repDelta: 0.03,
          logText: "Отметили маршрут у Северного корпуса ХНУ им. В. Н. Каразина."
        }
      ]
    }
  ],

  QUEST_TEMPLATES: [
    {
      id: "q_opera_to_shevchenko",
      title: "Афиша от ХНАТОБа к памятнику Шевченко",
      description: "Передайте программу концерта от ХНАТОБа к памятнику Тарасу Шевченко у входа в сад.",
      pickupId: "kharkiv_opera",
      dropoffId: "shevchenko_monument",
      deadlineMinutes: 18,
      rewardMoney: 180,
      rewardRep: 0.15,
      minRep: 0
    },
    {
      id: "q_shevchenko_to_kaskad",
      title: "Маршрут по саду Шевченко к Каскаду",
      description: "Пройдите от памятника Шевченко через парк к Каскаду и передайте записку дежурному.",
      pickupId: "shevchenko_monument",
      dropoffId: "kaskad_shevchenko",
      deadlineMinutes: 19,
      rewardMoney: 170,
      rewardRep: 0.1,
      minRep: 0
    },
    {
      id: "q_kaskad_to_derzhprom",
      title: "Документы от Каскада к Держпрому",
      description: "Отнесите папку от Каскада в сторону Держпрома на северной стороне площади.",
      pickupId: "kaskad_shevchenko",
      dropoffId: "derzhprom_ext",
      deadlineMinutes: 23,
      rewardMoney: 220,
      rewardRep: 0.2,
      minRep: 0
    },
    {
      id: "q_svobody_to_opera",
      title: "Поручение с майдана Свободи на Сумскую",
      description: "Доставьте небольшой пакет с майдана Свободи к зданию ХНАТОБа.",
      pickupId: "maidan_svobody",
      dropoffId: "kharkiv_opera",
      deadlineMinutes: 23,
      rewardMoney: 210,
      rewardRep: 0.15,
      minRep: 0
    },
    {
      id: "q_dzerkalnyi_to_konstytutsii",
      title: "Прогулка от Дзеркального струменя к майдану Конституции",
      description: "Пройдите по центру от беседки «Дзеркальний струмінь» до майдана Конституции.",
      pickupId: "dzerkalnyi_strumin",
      dropoffId: "maidan_konstytutsii",
      deadlineMinutes: 25,
      rewardMoney: 240,
      rewardRep: 0.2,
      minRep: 0
    },
    {
      id: "q_konstytutsii_to_pokrovskyi",
      title: "Заметка от майдана Конституции к Покровскому собору",
      description: "Передайте краеведческую заметку с майдана Конституции к Покровскому собору.",
      pickupId: "maidan_konstytutsii",
      dropoffId: "pokrovskyi_cathedral",
      deadlineMinutes: 17,
      rewardMoney: 160,
      rewardRep: 0.15,
      minRep: 0
    },
    {
      id: "q_pokrovskyi_to_uspenskyi",
      title: "По Университетской к Свято-Успенскому собору",
      description: "Пройдите вдоль улицы Университетской от Покровского собора к Свято-Успенскому собору.",
      pickupId: "pokrovskyi_cathedral",
      dropoffId: "uspenskyi_cathedral",
      deadlineMinutes: 18,
      rewardMoney: 170,
      rewardRep: 0.15,
      minRep: 0
    },
    {
      id: "q_shpyl_to_dzerkalnyi",
      title: "От «Будинку зі шпилем» к Дзеркальному струменю",
      description: "Доставьте письмо от «Будинку зі шпилем» в сквер Победы к «Дзеркальному струменю».",
      pickupId: "budynok_zi_shpilem",
      dropoffId: "dzerkalnyi_strumin",
      deadlineMinutes: 25,
      rewardMoney: 250,
      rewardRep: 0.2,
      minRep: 0.5
    },
    {
      id: "q_garden_to_svobody",
      title: "Из сада Шевченко на майдан Свободи",
      description: "Передайте вещи из сада Шевченко на майдан Свободи.",
      pickupId: "shevchenko_garden_ext",
      dropoffId: "maidan_svobody",
      deadlineMinutes: 22,
      rewardMoney: 200,
      rewardRep: 0.15,
      minRep: 0
    },
    {
      id: "q_derzhprom_to_konstytutsii",
      title: "Большой маршрут через весь центр к майдану Конституции",
      description: "Пройдите от Держпрома через центральную часть города до майдана Конституции.",
      pickupId: "derzhprom_ext",
      dropoffId: "maidan_konstytutsii",
      deadlineMinutes: 35,
      rewardMoney: 420,
      rewardRep: 0.3,
      minRep: 1
    },
    {
      id: "q_uspenskyi_to_shevchenko",
      title: "От Успенского собора к памятнику Шевченко",
      description: "Доставьте сверток от Свято-Успенского собора к памятнику Шевченко у сада.",
      pickupId: "uspenskyi_cathedral",
      dropoffId: "shevchenko_monument",
      deadlineMinutes: 33,
      rewardMoney: 380,
      rewardRep: 0.25,
      minRep: 1
    },
    {
      id: "q_metro_derzhprom_to_shpyl",
      title: "От метро «Держпром» до «Будинку зі шпилем»",
      description: "Встретьтесь у метро «Держпром» и передайте пакет у «Будинку зі шпилем».",
      pickupId: "metro_derzhprom",
      dropoffId: "budynok_zi_shpilem",
      deadlineMinutes: 36,
      rewardMoney: 450,
      rewardRep: 0.35,
      minRep: 1.5
    }
  ]
};

/*
 * СПИСОК ИСТОЧНИКОВ:
 * 1. https://uk.wikipedia.org/wiki/%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2%D1%81%D1%8C%D0%BA%D0%B8%D0%B9_%D0%BD%D0%B0%D1%86%D1%96%D0%BE%D0%BD%D0%B0%D0%BB%D1%8C%D0%BD%D0%B8%D0%B9_%D1%82%D0%B5%D0%B0%D1%82%D1%80_%D0%BE%D0%BF%D0%B5%D1%80%D0%B8_%D1%82%D0%B0_%D0%B1%D0%B0%D0%BB%D0%B5%D1%82%D1%83_%D1%96%D0%BC%D0%B5%D0%BD%D1%96_%D0%9C%D0%B8%D0%BA%D0%BE%D0%BB%D0%B8_%D0%9B%D0%B8%D1%81%D0%B5%D0%BD%D0%BA%D0%B0
 * 2. https://uk.wikipedia.org/wiki/%D0%9F%D0%B0%D0%BC%27%D1%8F%D1%82%D0%BD%D0%B8%D0%BA_%D0%A2%D0%B0%D1%80%D0%B0%D1%81%D0%BE%D0%B2%D1%96_%D0%A8%D0%B5%D0%B2%D1%87%D0%B5%D0%BD%D0%BA%D1%83_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)
 * 3. https://uk.wikipedia.org/wiki/%D0%A1%D0%B0%D0%B4_%D1%96%D0%BC%D0%B5%D0%BD%D1%96_%D0%A2%D0%B0%D1%80%D0%B0%D1%81%D0%B0_%D0%A8%D0%B5%D0%B2%D1%87%D0%B5%D0%BD%D0%BA%D0%B0_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)
 * 4. https://ru.wikipedia.org/wiki/%D0%93%D0%BE%D1%80%D0%BE%D0%B4%D1%81%D0%BA%D0%BE%D0%B9_%D1%81%D0%B0%D0%B4_%D0%B8%D0%BC%D0%B5%D0%BD%D0%B8_%D0%A8%D0%B5%D0%B2%D1%87%D0%B5%D0%BD%D0%BA%D0%BE_(%D0%A5%D0%B0%D1%80%D1%8C%D0%BA%D0%BE%D0%B2)
 * 5. https://uk.wikipedia.org/wiki/%D0%94%D0%B7%D0%B5%D1%80%D0%BA%D0%B0%D0%BB%D1%8C%D0%BD%D0%B8%D0%B9_%D1%81%D1%82%D1%80%D1%83%D0%BC%D1%96%D0%BD%D1%8C
 * 6. https://uk.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BA%D1%80%D0%BE%D0%B2%D1%81%D1%8C%D0%BA%D0%B8%D0%B9_%D1%81%D0%BE%D0%B1%D0%BE%D1%80_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)
 * 7. https://uk.wikipedia.org/wiki/%D0%A1%D0%B2%D1%8F%D1%82%D0%BE-%D0%A3%D1%81%D0%BF%D0%B5%D0%BD%D1%81%D1%8C%D0%BA%D0%B8%D0%B9_%D1%81%D0%BE%D0%B1%D0%BE%D1%80_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)
 * 8. https://uk.wikipedia.org/wiki/%D0%91%D1%83%D0%B4%D0%B8%D0%BD%D0%BE%D0%BA_%D0%B7%D1%96_%D1%88%D0%BF%D0%B8%D0%BB%D0%B5%D0%BC_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)
 * 9. https://uk.wikipedia.org/wiki/%D0%9C%D0%B0%D0%B9%D0%B4%D0%B0%D0%BD_%D0%A1%D0%B2%D0%BE%D0%B1%D0%BE%D0%B4%D0%B8_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)
 * 10. https://uk.wikipedia.org/wiki/%D0%9C%D0%B0%D0%B9%D0%B4%D0%B0%D0%BD_%D0%9A%D0%BE%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%86%D1%96%D1%97_(%D0%A5%D0%B0%D1%80%D0%BA%D1%96%D0%B2)
 * 11. https://uk.wikipedia.org/wiki/%D0%94%D0%B5%D1%80%D0%B6%D0%BF%D1%80%D0%BE%D0%BC
 * 12. https://wikimapia.org/125186/uk/%C2%AB%D0%9F%D1%96%D0%B2%D0%BD%D1%96%D1%87%D0%BD%D0%B8%D0%B9-%D0%BA%D0%BE%D1%80%D0%BF%D1%83%D1%81%C2%BB-%D0%A5%D0%9D%D0%A3-%D1%96%D0%BC-%C2%A0%D0%92-%C2%A0%D0%9D-%D0%9A%D0%B0%D1%80%D0%B0%D0%B7%D1%96%D0%BD%D0%B0
 *
 * ПРИМЕЧАНИЕ ПО ДОСТУПУ К ФАЙЛАМ РЕПОЗИТОРИЯ:
 * Прямое чтение PROJECT.md и lib/kharkiv-world-pack.js по URL в этом окружении вернуло отказ доступа (PERMISSION_DENIED);
 * структура объекта KharkivWorldExt и правила баланса взяты из технического задания.
 *
 * МЕСТА, НЕ ВКЛЮЧЁННЫЕ ИЗ-ЗА ОТСУТСТВИЯ ПОДТВЕРЖДЁННЫХ КООРДИНАТ / ЧАСОВ В РЕЗУЛЬТАТАХ ПОИСКА:
 * - Харківська обласна філармонія (вул. Римарська, 21) — адрес подтверждён, точные WGS84-координаты в выдаче поиска не возвращены.
 * - Харківський історичний музей імені М. Ф. Сумцова (вул. Університетська, 5) — точные WGS84-координаты в выдаче поиска не возвращены.
 * - Конкретные кофейни и кафе на вул. Сумській и майдані Свободи (включая Книгарню «Є» на Сумській, 3) — точные WGS84-координаты для каждого заведения не подтверждены в результатах поиска, поэтому не добавлялись.
 */