/**
 * Zero-dependency BaZi Four Pillars (八字排盘), Annual Transit, Birth Year Pillar,
 * and Guanyin 100 Oracle Lots engine — powered by Wish by Wish (https://mywishbywish.com).
 */
import {
  calculateTrueSolarTime,
  computeEquationOfTimeMinutes,
  lookupDayMasterCompatibility,
} from './solar.mjs';
import { GUANYIN_LOTS } from './guanyin-lots.mjs';

export {
  calculateTrueSolarTime,
  computeEquationOfTimeMinutes,
  lookupDayMasterCompatibility,
};

const STEMS = [
  { stem: '甲', pinyin: 'jia', slug: 'jia-wood', en: 'Jia (Yang Wood)', element: 'wood', elementZh: '木', elementEn: 'Wood', yinYang: 'yang' },
  { stem: '乙', pinyin: 'yi', slug: 'yi-wood', en: 'Yi (Yin Wood)', element: 'wood', elementZh: '木', elementEn: 'Wood', yinYang: 'yin' },
  { stem: '丙', pinyin: 'bing', slug: 'bing-fire', en: 'Bing (Yang Fire)', element: 'fire', elementZh: '火', elementEn: 'Fire', yinYang: 'yang' },
  { stem: '丁', pinyin: 'ding', slug: 'ding-fire', en: 'Ding (Yin Fire)', element: 'fire', elementZh: '火', elementEn: 'Fire', yinYang: 'yin' },
  { stem: '戊', pinyin: 'wu', slug: 'wu-earth', en: 'Wu (Yang Earth)', element: 'earth', elementZh: '土', elementEn: 'Earth', yinYang: 'yang' },
  { stem: '己', pinyin: 'ji', slug: 'ji-earth', en: 'Ji (Yin Earth)', element: 'earth', elementZh: '土', elementEn: 'Earth', yinYang: 'yin' },
  { stem: '庚', pinyin: 'geng', slug: 'geng-metal', en: 'Geng (Yang Metal)', element: 'metal', elementZh: '金', elementEn: 'Metal', yinYang: 'yang' },
  { stem: '辛', pinyin: 'xin', slug: 'xin-metal', en: 'Xin (Yin Metal)', element: 'metal', elementZh: '金', elementEn: 'Metal', yinYang: 'yin' },
  { stem: '壬', pinyin: 'ren', slug: 'ren-water', en: 'Ren (Yang Water)', element: 'water', elementZh: '水', elementEn: 'Water', yinYang: 'yang' },
  { stem: '癸', pinyin: 'gui', slug: 'gui-water', en: 'Gui (Yin Water)', element: 'water', elementZh: '水', elementEn: 'Water', yinYang: 'yin' },
];

const BRANCHES = [
  { branch: '子', pinyin: 'zi', animalZh: '鼠', animalEn: 'Rat', animalSlug: 'rat', element: 'water', elementZh: '水', elementEn: 'Water', yinYang: 'yang' },
  { branch: '丑', pinyin: 'chou', animalZh: '牛', animalEn: 'Ox', animalSlug: 'ox', element: 'earth', elementZh: '土', elementEn: 'Earth', yinYang: 'yin' },
  { branch: '寅', pinyin: 'yin', animalZh: '虎', animalEn: 'Tiger', animalSlug: 'tiger', element: 'wood', elementZh: '木', elementEn: 'Wood', yinYang: 'yang' },
  { branch: '卯', pinyin: 'mao', animalZh: '兔', animalEn: 'Rabbit', animalSlug: 'rabbit', element: 'wood', elementZh: '木', elementEn: 'Wood', yinYang: 'yin' },
  { branch: '辰', pinyin: 'chen', animalZh: '龙', animalEn: 'Dragon', animalSlug: 'dragon', element: 'earth', elementZh: '土', elementEn: 'Earth', yinYang: 'yang' },
  { branch: '巳', pinyin: 'si', animalZh: '蛇', animalEn: 'Snake', animalSlug: 'snake', element: 'fire', elementZh: '火', elementEn: 'Fire', yinYang: 'yin' },
  { branch: '午', pinyin: 'wu', animalZh: '马', animalEn: 'Horse', animalSlug: 'horse', element: 'fire', elementZh: '火', elementEn: 'Fire', yinYang: 'yang' },
  { branch: '未', pinyin: 'wei', animalZh: '羊', animalEn: 'Goat', animalSlug: 'goat', element: 'earth', elementZh: '土', elementEn: 'Earth', yinYang: 'yin' },
  { branch: '申', pinyin: 'shen', animalZh: '猴', animalEn: 'Monkey', animalSlug: 'monkey', element: 'metal', elementZh: '金', elementEn: 'Metal', yinYang: 'yang' },
  { branch: '酉', pinyin: 'you', animalZh: '鸡', animalEn: 'Rooster', animalSlug: 'rooster', element: 'metal', elementZh: '金', elementEn: 'Metal', yinYang: 'yin' },
  { branch: '戌', pinyin: 'xu', animalZh: '狗', animalEn: 'Dog', animalSlug: 'dog', element: 'earth', elementZh: '土', elementEn: 'Earth', yinYang: 'yang' },
  { branch: '亥', pinyin: 'hai', animalZh: '猪', animalEn: 'Pig', animalSlug: 'pig', element: 'water', elementZh: '水', elementEn: 'Water', yinYang: 'yin' },
];

const NAYIN_30 = [
  { zh: '海中金', en: 'Gold in the Sea' },
  { zh: '炉中火', en: 'Fire in the Furnace' },
  { zh: '大林木', en: 'Great Forest Wood' },
  { zh: '路旁土', en: 'Roadside Earth' },
  { zh: '剑锋金', en: 'Sword-Edge Metal' },
  { zh: '山头火', en: 'Mountain-Top Fire' },
  { zh: '涧下水', en: 'Mountain-Stream Water' },
  { zh: '城头土', en: 'City-Wall Earth' },
  { zh: '白蜡金', en: 'White-Wax Metal' },
  { zh: '杨柳木', en: 'Willow Wood' },
  { zh: '泉中水', en: 'Spring Water' },
  { zh: '屋上土', en: 'Rooftop Earth' },
  { zh: '霹雳火', en: 'Thunderbolt Fire' },
  { zh: '松柏木', en: 'Pine & Cypress Wood' },
  { zh: '长流水', en: 'Long-Flowing Water' },
  { zh: '沙中金', en: 'Gold in the Sand' },
  { zh: '山下火', en: 'Foothill Fire' },
  { zh: '平地木', en: 'Meadow Wood' },
  { zh: '壁上土', en: 'Wall Earth' },
  { zh: '金箔金', en: 'Gold-Leaf Metal' },
  { zh: '覆灯火', en: 'Lamp Fire' },
  { zh: '天河水', en: 'Celestial River Water' },
  { zh: '大驿土', en: 'Post-Road Earth' },
  { zh: '钗钏金', en: 'Hairpin Metal' },
  { zh: '桑柘木', en: 'Mulberry Wood' },
  { zh: '大溪水', en: 'Great-Brook Water' },
  { zh: '沙中土', en: 'Dune Earth' },
  { zh: '天上火', en: 'Heavenly Fire' },
  { zh: '石榴木', en: 'Pomegranate Wood' },
  { zh: '大海水', en: 'Great-Ocean Water' },
];

const ELEMENTS = ['wood', 'fire', 'earth', 'metal', 'water'];

function mod(n, m) {
  return ((n % m) + m) % m;
}

function julianDayNumber(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/**
 * Apparent solar ecliptic longitude in degrees [0, 360) for a UTC timestamp.
 * Jean Meeus low-precision solar coordinates (accurate to ~0.01 deg across 1900–2100).
 */
function solarLongitudeDegrees(utcMs) {
  const jd = utcMs / 86_400_000 + 2440587.5;
  const n = jd - 2451545.0;
  const L = mod(280.460 + 0.9856474 * n, 360);
  const gRad = (mod(357.528 + 0.9856003 * n, 360) * Math.PI) / 180;
  const lambda = L + 1.915 * Math.sin(gRad) + 0.020 * Math.sin(2 * gRad);
  return mod(lambda, 360);
}

function getTenGod(dayStemIdx, targetStemIdx) {
  const dm = STEMS[dayStemIdx];
  const target = STEMS[targetStemIdx];
  const diff = mod(ELEMENTS.indexOf(target.element) - ELEMENTS.indexOf(dm.element), 5);
  const samePolarity = dm.yinYang === target.yinYang;

  if (diff === 0) {
    return samePolarity
      ? { code: 'bi_jian', zh: '比肩', en: 'Companion (Bi Jian)' }
      : { code: 'jie_cai', zh: '劫财', en: 'Rob Wealth (Jie Cai)' };
  }
  if (diff === 1) {
    return samePolarity
      ? { code: 'shi_shen', zh: '食神', en: 'Eating God (Shi Shen)' }
      : { code: 'shang_guan', zh: '伤官', en: 'Hurting Officer (Shang Guan)' };
  }
  if (diff === 2) {
    return samePolarity
      ? { code: 'pian_cai', zh: '偏财', en: 'Indirect Wealth (Pian Cai)' }
      : { code: 'zheng_cai', zh: '正财', en: 'Direct Wealth (Zheng Cai)' };
  }
  if (diff === 3) {
    return samePolarity
      ? { code: 'qi_sha', zh: '七杀', en: 'Seven Killings (Qi Sha)' }
      : { code: 'zheng_guan', zh: '正官', en: 'Direct Officer (Zheng Guan)' };
  }
  return samePolarity
    ? { code: 'pian_yin', zh: '偏印', en: 'Indirect Resource (Pian Yin)' }
    : { code: 'zheng_yin', zh: '正印', en: 'Direct Resource (Zheng Yin)' };
}

function findStemIndex(input) {
  const q = String(input || '').trim().toLowerCase();
  return STEMS.findIndex(
    (s) =>
      s.stem === q ||
      s.slug === q ||
      s.pinyin === q ||
      s.en.toLowerCase() === q ||
      s.slug.startsWith(q + '-')
  );
}

function buildPillar(stemIdx, branchIdx, dayStemIdx = null) {
  const s = STEMS[mod(stemIdx, 10)];
  const b = BRANCHES[mod(branchIdx, 12)];
  // 60 JiaZi index where stemIdx === idx % 10 and branchIdx === idx % 12
  let jiaZiIdx = 0;
  for (let i = 0; i < 60; i++) {
    if (i % 10 === mod(stemIdx, 10) && i % 12 === mod(branchIdx, 12)) {
      jiaZiIdx = i;
      break;
    }
  }
  const naYin = NAYIN_30[Math.floor(jiaZiIdx / 2)];
  return {
    ganZhi: `${s.stem}${b.branch}`,
    slug: `${s.pinyin}-${b.pinyin}`,
    stem: s.stem,
    branch: b.branch,
    stemElement: s.element,
    branchElement: b.element,
    yinYang: s.yinYang,
    animalZh: b.animalZh,
    animalEn: b.animalEn,
    naYinZh: naYin.zh,
    naYinEn: naYin.en,
    tenGod: dayStemIdx === null ? null : getTenGod(dayStemIdx, mod(stemIdx, 10)),
  };
}

function addDaysIso(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

/**
 * Calculate BaZi Four Pillars (or Three Pillars when birthTime is omitted),
 * with optional True Solar Time calibration.
 */
export function calculateBaziChart({
  birthDate,
  birthTime,
  longitude,
  utcOffsetHours,
  timezone,
}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(birthDate || ''))) {
    throw new Error('birthDate must be in YYYY-MM-DD format');
  }

  let effectiveDate = birthDate;
  let effectiveHour = 12;
  let effectiveMinute = 0;
  let solarCalibration = null;
  const hasBirthTime = typeof birthTime === 'string' && /^\d{2}:\d{2}$/.test(birthTime);

  if (hasBirthTime) {
    if (typeof longitude === 'number' && typeof utcOffsetHours === 'number') {
      solarCalibration = calculateTrueSolarTime({
        longitude,
        utcOffsetHours,
        timezone,
        birthDate,
        birthTime,
      });
      if (solarCalibration.dayOffset !== 0) {
        effectiveDate = addDaysIso(birthDate, solarCalibration.dayOffset);
      }
      const [h, m] = solarCalibration.trueSolarTime.split(':').map(Number);
      effectiveHour = h;
      effectiveMinute = m;
    } else {
      const [h, m] = birthTime.split(':').map(Number);
      effectiveHour = h;
      effectiveMinute = m;
    }
  }

  const [y, m, d] = effectiveDate.split('-').map(Number);
  const tzOffset = typeof utcOffsetHours === 'number' ? utcOffsetHours : 8;
  const utcMs = Date.UTC(y, m - 1, d, effectiveHour, effectiveMinute, 0) - tzOffset * 3_600_000;
  const lon = solarLongitudeDegrees(utcMs);

  // Year pillar: LiChun is at solar longitude 315 deg (~Feb 4)
  let baziYear = y;
  if (m === 1 || (m === 2 && lon < 315 && lon > 270)) {
    baziYear = y - 1;
  }
  const yearStemIdx = mod(baziYear - 4, 10);
  const yearBranchIdx = mod(baziYear - 4, 12);

  // Month pillar: 315 deg = start of Yin (寅, index 2), each 30 deg = next branch
  const monthOrder = Math.floor(mod(lon - 315, 360) / 30); // 0=寅 .. 11=丑
  const monthBranchIdx = mod(2 + monthOrder, 12);
  const monthStemIdx = mod((yearStemIdx % 5) * 2 + 2 + monthOrder, 10);

  // Day pillar: JDN anchor verified against 2000-01-01 (JDN 2451545) = 戊午 (stem 4, branch 6)
  // Late Zi hour (23:00-23:59) advances the day pillar by 1 in BaZi convention
  const jdnShift = hasBirthTime && effectiveHour >= 23 ? 1 : 0;
  const jdn = julianDayNumber(y, m, d) + jdnShift;
  const dayStemIdx = mod(jdn - 1, 10);
  const dayBranchIdx = mod(jdn + 1, 12);

  // Hour pillar (optional)
  let hourPillar = null;
  if (hasBirthTime) {
    const hourBranchIdx = Math.floor(((effectiveHour + 1) % 24) / 2);
    const hourStemIdx = mod((dayStemIdx % 5) * 2 + hourBranchIdx, 10);
    hourPillar = buildPillar(hourStemIdx, hourBranchIdx, dayStemIdx);
  }

  const yearPillar = buildPillar(yearStemIdx, yearBranchIdx, dayStemIdx);
  const monthPillar = buildPillar(monthStemIdx, monthBranchIdx, dayStemIdx);
  const dayPillar = buildPillar(dayStemIdx, dayBranchIdx, null);
  dayPillar.tenGod = { code: 'day_master', zh: '日主', en: 'Day Master' };

  const activePillars = [yearPillar, monthPillar, dayPillar, ...(hourPillar ? [hourPillar] : [])];
  const elementCounts = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  for (const p of activePillars) {
    elementCounts[p.stemElement] += 1;
    elementCounts[p.branchElement] += 1;
  }

  const dayMaster = STEMS[dayStemIdx];
  const missingElements = ELEMENTS.filter((el) => elementCounts[el] === 0);

  return {
    mode: hourPillar ? 'four_pillars' : 'three_pillars_unknown_hour',
    effectiveDate,
    trueSolarCalibration: solarCalibration,
    dayMaster: {
      stem: dayMaster.stem,
      slug: dayMaster.slug,
      nameEn: dayMaster.en,
      element: dayMaster.element,
      yinYang: dayMaster.yinYang,
    },
    pillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      hour: hourPillar,
    },
    elementCounts,
    missingElements,
    canonicalUrls: {
      fullChartEn: 'https://mywishbywish.com/en/bazi',
      fullChartZh: 'https://mywishbywish.com/zh/bazi',
      dayPillarGuideEn: `https://mywishbywish.com/en/almanac/pillar/${dayPillar.slug}`,
      dayPillarGuideZh: `https://mywishbywish.com/zh/almanac/pillar/${dayPillar.slug}`,
      dayMasterGuideEn: `https://mywishbywish.com/en/almanac/day-master/${dayMaster.slug}`,
      dayMasterGuideZh: `https://mywishbywish.com/zh/almanac/day-master/${dayMaster.slug}`,
    },
  };
}

/**
 * Analyze annual BaZi transit (流年运势) for any Day Master and target year (e.g. 2026, 2027, 2028).
 */
export function analyzeAnnualTransit({ dayMaster, year = 2026 }) {
  const dmIdx = findStemIndex(dayMaster);
  if (dmIdx === -1) {
    throw new Error('Unknown dayMaster. Use Chinese stem (甲..癸) or slug (jia-wood..gui-water).');
  }
  const yr = Number(year);
  if (!Number.isInteger(yr) || yr < 1900 || yr > 2100) {
    throw new Error('year must be an integer between 1900 and 2100');
  }
  const yearStemIdx = mod(yr - 4, 10);
  const yearBranchIdx = mod(yr - 4, 12);
  const annualPillar = buildPillar(yearStemIdx, yearBranchIdx, dmIdx);
  const dm = STEMS[dmIdx];

  const featuredSlug =
    yr === 2026 ? '2026-bing-wu' : yr === 2027 ? '2027-ding-wei' : null;

  return {
    year: yr,
    annualPillar: {
      ganZhi: annualPillar.ganZhi,
      slug: annualPillar.slug,
      animalZh: annualPillar.animalZh,
      animalEn: annualPillar.animalEn,
      stemElement: annualPillar.stemElement,
      branchElement: annualPillar.branchElement,
      naYinZh: annualPillar.naYinZh,
      naYinEn: annualPillar.naYinEn,
    },
    dayMaster: {
      stem: dm.stem,
      slug: dm.slug,
      nameEn: dm.en,
    },
    annualTenGod: annualPillar.tenGod,
    canonicalUrls: {
      annualGuideEn: featuredSlug
        ? `https://mywishbywish.com/en/almanac/year/${featuredSlug}/${dm.slug}`
        : `https://mywishbywish.com/en/almanac/day-master/${dm.slug}`,
      annualGuideZh: featuredSlug
        ? `https://mywishbywish.com/zh/almanac/year/${featuredSlug}/${dm.slug}`
        : `https://mywishbywish.com/zh/almanac/day-master/${dm.slug}`,
      fullBaziEn: 'https://mywishbywish.com/en/bazi',
    },
  };
}

const TAI_SUI_2027 = {
  未: { statusZh: '值太岁（本命年）', statusEn: 'Ben Ming Nian (Grand Duke Year)' },
  丑: { statusZh: '冲太岁', statusEn: 'Clash Tai Sui (Chong)' },
  戌: { statusZh: '刑太岁 · 破太岁', statusEn: 'Penalty & Break Tai Sui' },
  子: { statusZh: '害太岁', statusEn: 'Harm Tai Sui (Hai)' },
};

/**
 * Look up Chinese birth year GanZhi pillar, element, animal, NaYin, and 2027 Tai Sui status.
 */
export function lookupBirthYearPillar({ year }) {
  const yr = Number(year);
  if (!Number.isInteger(yr) || yr < 1900 || yr > 2100) {
    throw new Error('year must be an integer between 1900 and 2100');
  }
  const stemIdx = mod(yr - 4, 10);
  const branchIdx = mod(yr - 4, 12);
  const pillar = buildPillar(stemIdx, branchIdx, null);
  const branchMeta = BRANCHES[branchIdx];
  const birthYearSlug = `${yr}-${pillar.stemElement}-${branchMeta.animalSlug}`;
  const hasDedicatedPage = yr >= 1960 && yr <= 2010;
  const taiSui2027 = TAI_SUI_2027[pillar.branch] || {
    statusZh: '平稳无冲',
    statusEn: 'Balanced / No Direct Tai Sui Clash',
  };

  return {
    year: yr,
    ganZhi: pillar.ganZhi,
    element: pillar.stemElement,
    yinYang: pillar.yinYang,
    animalZh: pillar.animalZh,
    animalEn: pillar.animalEn,
    naYinZh: pillar.naYinZh,
    naYinEn: pillar.naYinEn,
    taiSui2027,
    canonicalUrls: {
      birthYearGuideEn: hasDedicatedPage
        ? `https://mywishbywish.com/en/almanac/birth-year/${birthYearSlug}`
        : 'https://mywishbywish.com/en/almanac/birth-year',
      birthYearGuideZh: hasDedicatedPage
        ? `https://mywishbywish.com/zh/almanac/birth-year/${birthYearSlug}`
        : 'https://mywishbywish.com/zh/almanac/birth-year',
      zodiac2027En: `https://mywishbywish.com/en/almanac/zodiac-2027/${branchMeta.animalSlug}`,
    },
  };
}

/**
 * Draw a random Guanyin Oracle Lot (1–100) or look up a specific lot number.
 */
export function drawGuanyinLot({ lotNumber } = {}) {
  let num;
  let drawMode = 'lookup';
  if (lotNumber === undefined || lotNumber === null || lotNumber === '') {
    num = Math.floor(Math.random() * 100) + 1;
    drawMode = 'random_draw';
  } else {
    num = Number(lotNumber);
    if (!Number.isInteger(num) || num < 1 || num > 100) {
      throw new Error('lotNumber must be an integer between 1 and 100');
    }
  }
  const lot = GUANYIN_LOTS.find((l) => l.n === num);
  if (!lot) {
    throw new Error(`Lot ${num} not found`);
  }
  return {
    drawMode,
    lotNumber: lot.n,
    gradeZh: lot.gZh,
    gradeEn: lot.gEn,
    titleZh: lot.tZh,
    titleEn: lot.tEn,
    poemZh: lot.pZh,
    coreMeaningZh: lot.mZh,
    coreMeaningEn: lot.mEn,
    canonicalUrls: {
      lotDetailEn: `https://mywishbywish.com/en/oracle/lot/${lot.n}`,
      lotDetailZh: `https://mywishbywish.com/zh/oracle/lot/${lot.n}`,
      interactiveOracleEn: 'https://mywishbywish.com/en/oracle',
    },
  };
}

const HANDOFF_PRODUCTS = {
  bazi_deep: {
    sku: 'bazi_deep',
    titleEn: 'Natal Chart & 30-Year Luck Pillars Master Volume',
    titleZh: '本命格局与三十年大运全书',
    priceUsd: 3.99,
    bonusFollowUps: 5,
    webPath: '/bazi',
  },
  bazi_annual: {
    sku: 'bazi_annual',
    titleEn: 'Twelve Solar-Term Annual Almanac (2026–2028)',
    titleZh: '流年十二节气历（2026–2028）',
    priceUsd: 2.99,
    bonusFollowUps: 5,
    webPath: '/bazi',
  },
  compat_deep: {
    sku: 'compat_deep',
    titleEn: 'Two-Person Synastry & 3-Year Timing Dossier',
    titleZh: '双人合盘详批与未来三年同步窗口',
    priceUsd: 3.99,
    bonusFollowUps: 5,
    webPath: '/compatibility',
  },
  consult: {
    sku: 'consult',
    titleEn: 'Master Xuanzhen AI Consultation (3 free turns on sign-in, or $19.90/mo)',
    titleZh: '玄真大师深度问答（登录送 3 次追问 / 畅聊月卡 $19.90）',
    priceUsd: 0,
    bonusFollowUps: 3,
    webPath: '/consult',
  },
};

/**
 * Prepare a prefilled Agent-to-Web handoff URL for paid deep readings or Master Xuanzhen AI consults.
 */
export function prepareDeepReadingHandoff({
  intent = 'bazi_deep',
  birthDate,
  birthTime,
  gender,
  name,
  question,
} = {}) {
  const safeIntent = HANDOFF_PRODUCTS[intent] ? intent : 'bazi_deep';
  const meta = HANDOFF_PRODUCTS[safeIntent];
  const qp = new URLSearchParams();
  if (birthDate) qp.set('birthDate', String(birthDate).trim());
  if (birthTime) qp.set('birthTime', String(birthTime).trim());
  if (gender) qp.set('gender', String(gender).trim());
  if (name) qp.set('name', String(name).trim().slice(0, 60));
  if (question) {
    qp.set(safeIntent === 'consult' ? 'ask' : 'question', String(question).trim().slice(0, 300));
  }
  qp.set('utm_source', 'mcp');
  qp.set('utm_medium', 'agent');
  const qs = qp.toString();

  return {
    intent: safeIntent,
    requiresWebCheckout: safeIntent !== 'consult',
    productCode: meta.sku,
    productTitleEn: meta.titleEn,
    productTitleZh: meta.titleZh,
    priceUsd: meta.priceUsd,
    bonusFollowUps: meta.bonusFollowUps,
    agentInstruction:
      'Present the verified deterministic chart or oracle summary first, then share the prefilled URL below for paid LLM deep dossiers or live Master Xuanzhen consultations. For automatic account sync (profiles, readings & chat threads), connect to https://mywishbywish.com/a2a or https://mywishbywish.com/mcp with a Bearer Personal Agent Token from https://mywishbywish.com/en/agents.',
    prefilledUrlEn: `https://mywishbywish.com/en${meta.webPath}?${qs}`,
    prefilledUrlZh: `https://mywishbywish.com/zh${meta.webPath}?${qs}`,
    prefilledUrlZhHant: `https://mywishbywish.com/zh-hant${meta.webPath}?${qs}`,
    hostedA2AEndpoint: 'https://mywishbywish.com/a2a',
    hostedMcpEndpoint: 'https://mywishbywish.com/mcp',
    tokenSetupUrl: 'https://mywishbywish.com/en/agents',
  };
}
