/**
 * Deterministic True Solar Time (真太阳时) calibration & Day Master synastry helpers.
 * Zero external dependencies — powered by Wish by Wish (https://mywishbywish.com).
 */

const CHINA_STANDARD_TIMEZONES = new Set([
  'Asia/Shanghai',
  'Asia/Urumqi',
  'Asia/Chongqing',
  'Asia/Harbin',
  'Asia/Kashgar',
]);

const SHICHEN_LIST = [
  { branch: '子', pinyin: 'Zi', range: '23:00–00:59' },
  { branch: '丑', pinyin: 'Chou', range: '01:00–02:59' },
  { branch: '寅', pinyin: 'Yin', range: '03:00–04:59' },
  { branch: '卯', pinyin: 'Mao', range: '05:00–06:59' },
  { branch: '辰', pinyin: 'Chen', range: '07:00–08:59' },
  { branch: '巳', pinyin: 'Si', range: '09:00–10:59' },
  { branch: '午', pinyin: 'Wu', range: '11:00–12:59' },
  { branch: '未', pinyin: 'Wei', range: '13:00–14:59' },
  { branch: '申', pinyin: 'Shen', range: '15:00–16:59' },
  { branch: '酉', pinyin: 'You', range: '17:00–18:59' },
  { branch: '戌', pinyin: 'Xu', range: '19:00–20:59' },
  { branch: '亥', pinyin: 'Hai', range: '21:00–22:59' },
];

const STEMS = [
  { stem: '甲', slug: 'jia-wood', nameEn: 'Jia Wood', element: 'wood', yinYang: 'yang' },
  { stem: '乙', slug: 'yi-wood', nameEn: 'Yi Wood', element: 'wood', yinYang: 'yin' },
  { stem: '丙', slug: 'bing-fire', nameEn: 'Bing Fire', element: 'fire', yinYang: 'yang' },
  { stem: '丁', slug: 'ding-fire', nameEn: 'Ding Fire', element: 'fire', yinYang: 'yin' },
  { stem: '戊', slug: 'wu-earth', nameEn: 'Wu Earth', element: 'earth', yinYang: 'yang' },
  { stem: '己', slug: 'ji-earth', nameEn: 'Ji Earth', element: 'earth', yinYang: 'yin' },
  { stem: '庚', slug: 'geng-metal', nameEn: 'Geng Metal', element: 'metal', yinYang: 'yang' },
  { stem: '辛', slug: 'xin-metal', nameEn: 'Xin Metal', element: 'metal', yinYang: 'yin' },
  { stem: '壬', slug: 'ren-water', nameEn: 'Ren Water', element: 'water', yinYang: 'yang' },
  { stem: '癸', slug: 'gui-water', nameEn: 'Gui Water', element: 'water', yinYang: 'yin' },
];

const ELEMENTS = ['wood', 'fire', 'earth', 'metal', 'water'];

function dayOfYear(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  return Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86_400_000) + 1;
}

function tzOffsetHoursAt(timezone, date) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(date);
    const map = {};
    for (const p of parts) {
      if (p.type !== 'literal') map[p.type] = Number(p.value);
    }
    const hour = map.hour === 24 ? 0 : map.hour;
    const asUtcMs = Date.UTC(
      map.year,
      map.month - 1,
      map.day,
      hour,
      map.minute,
      map.second || 0
    );
    return (asUtcMs - date.getTime()) / 3_600_000;
  } catch {
    return null;
  }
}

export function computeEquationOfTimeMinutes(birthDate) {
  const doy = dayOfYear(birthDate);
  if (!doy) return 0;
  const b = ((2 * Math.PI) / 365) * (doy - 81);
  return Number(
    (9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)).toFixed(2)
  );
}

export function calculateTrueSolarTime({
  longitude,
  utcOffsetHours,
  timezone,
  birthDate,
  birthTime,
}) {
  if (typeof longitude !== 'number' || !Number.isFinite(longitude)) {
    throw new Error('longitude must be a finite number');
  }
  if (typeof utcOffsetHours !== 'number' || !Number.isFinite(utcOffsetHours)) {
    throw new Error('utcOffsetHours must be a finite number');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(birthDate || ''))) {
    throw new Error('birthDate must be YYYY-MM-DD');
  }
  if (!/^\d{2}:\d{2}$/.test(String(birthTime || ''))) {
    throw new Error('birthTime must be HH:MM (24-hour)');
  }

  let standardUtcOffset = utcOffsetHours;
  if (timezone) {
    if (CHINA_STANDARD_TIMEZONES.has(timezone)) {
      standardUtcOffset = 8;
    } else {
      const jan = tzOffsetHoursAt(timezone, new Date(Date.UTC(2026, 0, 15, 12)));
      const jul = tzOffsetHoursAt(timezone, new Date(Date.UTC(2026, 6, 15, 12)));
      if (jan !== null && jul !== null) {
        standardUtcOffset = Math.min(jan, jul);
      }
    }
  }

  let dstOffsetMinutes = 0;
  if (timezone) {
    const [y, m, d] = birthDate.split('-').map(Number);
    const [hh, mm] = birthTime.split(':').map(Number);
    const wallUtcMs = Date.UTC(y, m - 1, d, hh, mm, 0);
    const first = tzOffsetHoursAt(
      timezone,
      new Date(wallUtcMs - standardUtcOffset * 3_600_000)
    );
    const refined =
      first !== null
        ? tzOffsetHoursAt(timezone, new Date(wallUtcMs - first * 3_600_000))
        : null;
    const civilOffset = refined ?? first ?? standardUtcOffset;
    dstOffsetMinutes = Math.round((standardUtcOffset - civilOffset) * 60);
  }

  const standardMeridian = Number((standardUtcOffset * 15).toFixed(2));
  const longitudeOffsetMinutes = Number(
    ((longitude - standardMeridian) * 4).toFixed(2)
  );
  const equationOfTimeMinutes = computeEquationOfTimeMinutes(birthDate);
  const exactTotalMinutes = Number(
    (dstOffsetMinutes + longitudeOffsetMinutes + equationOfTimeMinutes).toFixed(2)
  );

  const [hh, mm] = birthTime.split(':').map(Number);
  const baseSeconds = hh * 3600 + mm * 60 + Math.round(exactTotalMinutes * 60);
  const dayOffset = Math.floor(baseSeconds / 86_400);
  const calibratedSeconds = ((baseSeconds % 86_400) + 86_400) % 86_400;
  const adjH = Math.floor(calibratedSeconds / 3600);
  const adjM = Math.floor((calibratedSeconds % 3600) / 60);
  const trueSolarTime = `${String(adjH).padStart(2, '0')}:${String(adjM).padStart(2, '0')}`;
  const shichenIndex = Math.floor(((adjH + 1) % 24) / 2);
  const shichen = SHICHEN_LIST[shichenIndex];

  return {
    trueSolarTime,
    dayOffset,
    shichen,
    standardMeridian,
    longitudeOffsetMinutes,
    equationOfTimeMinutes,
    dstOffsetMinutes,
    dstApplied: dstOffsetMinutes !== 0,
    totalOffsetMinutes: Math.round(exactTotalMinutes),
    referenceUrl: 'https://mywishbywish.com/en/tools/true-solar-time',
  };
}

function findStem(input) {
  const q = String(input || '').trim().toLowerCase();
  return STEMS.find(
    (s) =>
      s.stem === q ||
      s.slug === q ||
      s.nameEn.toLowerCase() === q ||
      s.slug.startsWith(q + '-')
  );
}

export function lookupDayMasterCompatibility(stemA, stemB) {
  const a = findStem(stemA);
  const b = findStem(stemB);
  if (!a || !b) {
    throw new Error(
      'Unknown Day Master stem. Use Chinese stem (甲..癸) or slug (jia-wood..gui-water).'
    );
  }
  const idxA = STEMS.indexOf(a);
  const idxB = STEMS.indexOf(b);
  const ordered = idxA <= idxB ? [a, b] : [b, a];
  const canonicalSlug = `${ordered[0].slug}-and-${ordered[1].slug}`;
  const diff = (ELEMENTS.indexOf(b.element) - ELEMENTS.indexOf(a.element) + 5) % 5;
  const isFiveCombine = Math.abs(idxA - idxB) === 5;

  const relation = isFiveCombine
    ? 'Five Combination (天干五合)'
    : diff === 0
      ? 'Same Element Peers (比劫同气)'
      : diff === 1 || diff === 4
        ? 'Generating Flow (五行相生)'
        : 'Controlling / Wealth-Officer Tension (五行相克)';

  return {
    dayMasterA: a,
    dayMasterB: b,
    relation,
    canonicalSlug,
    guideUrlEn: `https://mywishbywish.com/en/almanac/compatibility/${canonicalSlug}`,
    guideUrlZh: `https://mywishbywish.com/zh/almanac/compatibility/${canonicalSlug}`,
    fullCalculatorUrl: 'https://mywishbywish.com/en/compatibility',
  };
}
