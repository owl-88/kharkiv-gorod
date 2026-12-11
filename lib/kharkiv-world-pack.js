/**
 * KHARKIV WORLD PACK (Single-file module for Claude integration)
 * Содержит:
 * 1. Координаты укрытий (метро) и ключевых точек центра Харькова
 * 2. Шаблоны мини-квестов с привязкой к точкам, времени, гривнам и рейтингу
 * 3. Расчет дистанции (гаверсинус), поиск ближайшего укрытия и проверка часов работы
 * 4. Контроллер мира (квесты, воздушная тревога, трата/получение ₴ и ★, журнал событий)
 */

export const SHELTERS = [
  {
    id: "metro_universytet",
    name: "Ст. м. «Університет»",
    type: "metro",
    lat: 50.0053,
    lng: 36.2292,
    note: "Глубокий вестибюль и переходы под площадью Свободы.",
  },
  {
    id: "metro_derzhprom",
    name: "Ст. м. «Держпром»",
    type: "metro",
    lat: 50.0061,
    lng: 36.2248,
    note: "Переход на Алексеевскую линию, надежное укрытие.",
  },
  {
    id: "metro_ist_muzei",
    name: "Ст. м. «Історичний музей»",
    type: "metro",
    lat: 49.9923,
    lng: 36.2312,
    note: "Центральный пересадочный узел возле площади Конституции.",
  },
  {
    id: "metro_beketova",
    name: "Ст. м. «Архітектора Бекетова»",
    type: "metro",
    lat: 49.9998,
    lng: 36.2442,
    note: "Укрытие в районе ул. Дарвина и начала Пушкинской.",
  },
];

export const LANDMARKS = [
  {
    id: "derzhprom",
    name: "Госпром",
    lat: 50.0069,
    lng: 36.2275,
    openHours: [6, 22],
    description: "Символ конструктивизма на площади Свободы. Место деловых встреч и поручений.",
    actions: [
      {
        id: "meet_contact",
        label: "Встретиться с информатором (15 мин)",
        timeCost: 15,
        moneyDelta: 0,
        repDelta: 0.2,
        logText: "Встреча у Госпрома прошла успешно (+0.2 ★).",
      },
    ],
  },
  {
    id: "dzerkalnyi_strumin",
    name: "Зеркальная струя",
    lat: 49.9987,
    lng: 36.2342,
    openHours: [0, 24],
    description: "Сквер Победы напротив ХАТОБа. Удобный ориентир в сердце Сумской.",
    actions: [
      {
        id: "rest_bench",
        label: "Перевести дух (10 мин)",
        timeCost: 10,
        moneyDelta: 0,
        repDelta: 0,
        logText: "Короткий отдых у Зеркальной струи (10 мин).",
      },
    ],
  },
  {
    id: "shevchenko_garden",
    name: "Сад им. Т. Г. Шевченко",
    lat: 50.0012,
    lng: 36.2315,
    openHours: [6, 23],
    description: "Центральные аллеи и выход к «Каскаду». Много прохожих днем.",
    actions: [
      {
        id: "buy_coffee",
        label: "Взять кофе (-₴65, 5 мин)",
        timeCost: 5,
        moneyDelta: -65,
        repDelta: 0.05,
        logText: "Кофе в Саду Шевченко (-₴65, +0.05 ★).",
      },
    ],
  },
  {
    id: "constitution_sq",
    name: "Площадь Конституции",
    lat: 49.9918,
    lng: 36.2325,
    openHours: [7, 21],
    description: "Деловой узел центра. Рядом спуск в метро и поток срочных заказов.",
    actions: [
      {
        id: "check_district",
        label: "Узнать обстановку в центре (5 мин)",
        timeCost: 5,
        moneyDelta: 0,
        repDelta: 0.05,
        logText: "Осмотрен узел на пл. Конституции (+0.05 ★).",
      },
    ],
  },
];

export const QUEST_TEMPLATES = [
  {
    id: "q_docs_derzhprom",
    title: "Срочный пакет к Госпрому",
    description: "Забрать конверт на пл. Конституции и передать у Госпрома.",
    pickupId: "constitution_sq",
    dropoffId: "derzhprom",
    deadlineMinutes: 35,
    rewardMoney: 350,
    rewardRep: 0.3,
    minRep: 1.0,
  },
  {
    id: "q_photo_stream",
    title: "Репортаж у Зеркальной струи",
    description: "Добраться до Зеркальной струи и зафиксировать точку.",
    pickupId: "dzerkalnyi_strumin",
    dropoffId: "dzerkalnyi_strumin",
    deadlineMinutes: 25,
    rewardMoney: 220,
    rewardRep: 0.2,
    minRep: 1.0,
  },
  {
    id: "q_coffee_beketova",
    title: "Заказ от Сада Шевченко до «Бекетки»",
    description: "Забрать заказ у Сада Шевченко и доставить к ст. м. «Архітектора Бекетова».",
    pickupId: "shevchenko_garden",
    dropoffId: "metro_beketova",
    deadlineMinutes: 30,
    rewardMoney: 280,
    rewardRep: 0.25,
    minRep: 1.5,
  },
];

export function getDistanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function estimateWalkMinutes(distanceMeters, brisk = false) {
  const metersPerMin = brisk ? 110 : 75;
  return Math.max(1, Math.ceil(distanceMeters / metersPerMin));
}

export function isLandmarkOpen(landmark, minutesOfDay) {
  const hour = Math.floor(minutesOfDay / 60);
  const [openH, closeH] = landmark.openHours;
  if (openH < closeH) return hour >= openH && hour < closeH;
  return hour >= openH || hour < closeH;
}

export function findNearestShelter(lat, lng) {
  let nearest = null;
  let minDist = Infinity;

  for (const shelter of SHELTERS) {
    const dist = getDistanceMeters(lat, lng, shelter.lat, shelter.lng);
    if (dist < minDist) {
      minDist = dist;
      nearest = shelter;
    }
  }

  const distanceMeters = Math.round(minDist);
  return {
    shelter: nearest,
    distanceMeters,
    etaWalkMinutes: estimateWalkMinutes(distanceMeters, false),
    etaBriskMinutes: estimateWalkMinutes(distanceMeters, true),
    isInShelter: distanceMeters <= 45,
  };
}

export class KharkivWorldController {
  /**
   * @param {Object} options
   * @param {Object} options.state - { lat, lng, money, reputation, day, minutesOfDay, isAlert, activeQuest }
   * @param {Function} [options.onLog] - (message: string) => void
   * @param {Function} [options.onStateChange] - (state: Object) => void
   * @param {Function} [options.advanceMinutes] - (deltaMinutes: number) => void
   */
  constructor({ state, onLog = console.log, onStateChange = () => {}, advanceMinutes = null }) {
    this.state = state;
    this.onLog = onLog;
    this.onStateChange = onStateChange;
    this.advanceMinutes =
      advanceMinutes ||
      ((delta) => {
        const total = (this.state.minutesOfDay || 0) + delta;
        if (total >= 1440) {
          this.state.day = (this.state.day || 1) + Math.floor(total / 1440);
        }
        this.state.minutesOfDay = total % 1440;
      });
  }

  getTotalMinutes() {
    return (this.state.day || 1) * 1440 + (this.state.minutesOfDay || 0);
  }

  getAvailableQuests() {
    const rep = this.state.reputation ?? 5;
    return QUEST_TEMPLATES.filter((q) => rep >= (q.minRep ?? 0));
  }

  acceptQuest(questId) {
    if (this.state.activeQuest) {
      this.onLog("Уже есть активное задание.");
      return false;
    }
    const tpl = QUEST_TEMPLATES.find((q) => q.id === questId);
    if (!tpl) return false;

    this.state.activeQuest = {
      ...tpl,
      stage: "pickup",
      deadlineTotalMinutes: this.getTotalMinutes() + tpl.deadlineMinutes,
    };
    this.onLog(`Взято задание: «${tpl.title}» (${tpl.deadlineMinutes} мин).`);
    this.onStateChange(this.state);
    return true;
  }

  performLandmarkAction(landmarkId, actionId) {
    const landmark = LANDMARKS.find((l) => l.id === landmarkId);
    if (!landmark) return false;

    if (!isLandmarkOpen(landmark, this.state.minutesOfDay || 0)) {
      this.onLog(`Локация «${landmark.name}» сейчас закрыта.`);
      return false;
    }

    const action = landmark.actions.find((a) => a.id === actionId);
    if (!action) return false;

    const nextMoney = (this.state.money || 0) + (action.moneyDelta || 0);
    if (nextMoney < 0) {
      this.onLog("Недостаточно средств (₴).");
      return false;
    }

    this.state.money = nextMoney;
    this.state.reputation = Math.max(
      0,
      Math.min(5, +((this.state.reputation || 5) + (action.repDelta || 0)).toFixed(2))
    );

    if (action.timeCost > 0) {
      this.advanceMinutes(action.timeCost);
    }

    this.onLog(action.logText || `${landmark.name}: действие выполнено.`);
    this.onStateChange(this.state);
    return true;
  }

  moveTo(targetLat, targetLng, brisk = false) {
    const dist = getDistanceMeters(this.state.lat, this.state.lng, targetLat, targetLng);
    const spentMinutes = estimateWalkMinutes(dist, brisk || Boolean(this.state.isAlert));

    this.state.lat = targetLat;
    this.state.lng = targetLng;
    this.advanceMinutes(spentMinutes);

    this._checkQuestProgress();
    this._checkAlertSafety(spentMinutes);
    this.onStateChange(this.state);

    return { distanceMeters: Math.round(dist), spentMinutes };
  }

  triggerAlert(durationMinutes = 25) {
    this.state.isAlert = true;
    this.state.alertEndTotalMinutes = this.getTotalMinutes() + durationMinutes;
    const nearest = findNearestShelter(this.state.lat, this.state.lng);
    this.onLog(
      `ПОВІТРЯНА ТРИВОГА! Ближайшее укрытие: ${nearest.shelter.name} (${nearest.distanceMeters} м, ~${nearest.etaBriskMinutes} мин).`
    );
    this.onStateChange(this.state);
  }

  clearAlert() {
    if (!this.state.isAlert) return;
    this.state.isAlert = false;
    this.state.alertEndTotalMinutes = null;
    this.onLog("Отбой воздушной тревоги.");
    this.onStateChange(this.state);
  }

  _checkQuestProgress() {
    const quest = this.state.activeQuest;
    if (!quest) return;

    if (this.getTotalMinutes() > quest.deadlineTotalMinutes) {
      this.state.reputation = Math.max(0, +((this.state.reputation || 5) - 0.4).toFixed(2));
      this.onLog(`Время вышло! Задание «${quest.title}» провалено (-0.4 ★).`);
      this.state.activeQuest = null;
      return;
    }

    const allPoints = [...LANDMARKS, ...SHELTERS];
    const targetId = quest.stage === "pickup" ? quest.pickupId : quest.dropoffId;
    const target = allPoints.find((p) => p.id === targetId);
    if (!target) return;

    const dist = getDistanceMeters(this.state.lat, this.state.lng, target.lat, target.lng);
    if (dist <= 50) {
      if (quest.stage === "pickup" && quest.pickupId !== quest.dropoffId) {
        quest.stage = "dropoff";
        this.onLog(`Точка «${target.name}» пройдена. Следуйте к месту сдачи.`);
      } else {
        this.state.money = (this.state.money || 0) + quest.rewardMoney;
        this.state.reputation = Math.min(5, +((this.state.reputation || 5) + quest.rewardRep).toFixed(2));
        this.onLog(`Задание выполнено: +₴${quest.rewardMoney}, +${quest.rewardRep} ★.`);
        this.state.activeQuest = null;
      }
    }
  }

  _checkAlertSafety(spentMinutes) {
    if (!this.state.isAlert) return;

    if (this.state.alertEndTotalMinutes && this.getTotalMinutes() >= this.state.alertEndTotalMinutes) {
      this.clearAlert();
      return;
    }

    const nearest = findNearestShelter(this.state.lat, this.state.lng);
    if (!nearest.isInShelter && spentMinutes >= 3) {
      this.state.reputation = Math.max(0, +((this.state.reputation || 5) - 0.15).toFixed(2));
      this.onLog(`Риск во время тревоги вне укрытия (-0.15 ★). Ближайшее метро: ${nearest.shelter.name}.`);
    }
  }
}

export const KharkivWorld = {
  SHELTERS,
  LANDMARKS,
  QUEST_TEMPLATES,
  getDistanceMeters,
  estimateWalkMinutes,
  isLandmarkOpen,
  findNearestShelter,
  KharkivWorldController,
};

if (typeof window !== "undefined") {
  window.KharkivWorld = KharkivWorld;
}