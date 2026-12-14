export interface WebImageSearchResult {
  id: string;
  title: string;
  thumbUrl: string;
  fullUrl: string;
  sourceName: 'Wikimedia Commons' | 'Wikipedia' | 'Openverse' | 'Web';
  sourcePageUrl?: string;
  license?: string;
  width?: number;
  height?: number;
  mimeType?: string;
}

const ARABIC_TO_SCIENTIFIC_MAP: Array<[RegExp, string]> = [
  [/ثلاث(ي|ية)\s*الأ?عناق|ballon\s*tricol|three[- ]?neck/i, 'three neck round bottom flask laboratory glassware'],
  [/ثنائ(ي|ية)\s*الأ?عناق|ballon\s*bicol|two[- ]?neck/i, 'two neck round bottom flask laboratory'],
  [/أنبوب\s*تيل|thiele/i, 'Thiele tube melting point laboratory glassware'],
  [/غراهام|graham|مكثف\s*حلزوني|مبرد\s*حلزوني|spiral\s*condenser|coil\s*condenser/i, 'Graham condenser spiral coil laboratory glassware'],
  [/ليبيق|liebig/i, 'Liebig condenser laboratory glassware'],
  [/أليهن|الييهن|allihn|كروي.*مكثف|مكثف.*كروي|bulb\s*condenser/i, 'Allihn condenser laboratory glassware'],
  [/ديان\s*ستارك|dean[- ]?stark/i, 'Dean-Stark apparatus laboratory glassware'],
  [/سوكسليه|soxhlet/i, 'Soxhlet extractor laboratory glassware'],
  [/فيغرو|vigreux/i, 'Vigreux distilling column laboratory glassware'],
  [/كيب|kipp/i, 'Kipp apparatus gas generator laboratory'],
  [/بوخنر|buchner|بوشنر/i, 'Buchner funnel vacuum filtration laboratory'],
  [/حوجلة\s*شفط|ترشيح\s*بالشفط|فراغ|fiole\s*[àa]\s*vide|filter\s*flask|vacuum\s*flask/i, 'Buchner filtering flask vacuum laboratory'],
  [/قمع\s*(فصل|الإ?بانة)|حباب\s*الإ?بانة|ampoule\s*[àa]\s*d[ée]canter|separatory\s*funnel/i, 'separatory funnel laboratory glassware'],
  [/قمع\s*(إضافة|تنقيط)|ampoule\s*de\s*coul[ée]e|dropping\s*funnel/i, 'dropping funnel pressure equalizing laboratory glassware'],
  [/قمع\s*ترشيح|entonnoir|filter\s*funnel/i, 'glass filter funnel laboratory'],
  [/حوجلة\s*عيارية|fiole\s*jaug[ée]e|volumetric\s*flask/i, 'volumetric flask laboratory glassware'],
  [/حوجلة\s*مخروطية|إرلنماير|ارلنماير|erlenmeyer|conical\s*flask/i, 'Erlenmeyer conical flask laboratory glassware'],
  [/حوجلة\s*كروية|ballon\s*[àa]\s*fond\s*rond|round[- ]?bottom/i, 'round bottom boiling flask laboratory glassware'],
  [/بيشر|كأس\s*مدرج|b[ée]cher|beaker/i, 'laboratory glass beaker graduated'],
  [/مخبار\s*مدرج|[ée]prouvette\s*gradu[ée]e|graduated\s*cylinder/i, 'graduated cylinder glass laboratory'],
  [/سحاحة|burette/i, 'glass titration burette laboratory'],
  [/ماصة\s*عيارية|pipette\s*jaug[ée]e|volumetric\s*pipette/i, 'volumetric bulb pipette glass laboratory'],
  [/ماصة\s*مدرجة|pipette\s*gradu[ée]e|graduated\s*pipette/i, 'graduated pipette glass laboratory'],
  [/ماصة\s*باستور|pasteur\s*pipette/i, 'Pasteur pipette glass dropper laboratory'],
  [/مكبس\s*ماصة|بروببيت|propipette|pipette\s*filler/i, 'pipette filler bulb laboratory'],
  [/أنبوب\s*اختبار.*ذراع|side[- ]?arm.*tube/i, 'side arm test tube laboratory glassware'],
  [/أنبوب.*حرف\s*u|tube\s*en\s*u|u[- ]?tube/i, 'U-tube glass laboratory electrolysis'],
  [/أنبوب\s*اختبار|tube\s*[àa]\s*essais|test\s*tube/i, 'glass test tube laboratory'],
  [/ساق\s*تحريك|قضيب\s*زجاجي|agitateur|stirring\s*rod/i, 'glass stirring rod laboratory'],
  [/مبرد|مكثف|r[ée]frig[ée]rant|condenser/i, 'laboratory glass condenser'],
  [/مجفف|dessiccateur|desiccator/i, 'glass desiccator laboratory'],
  [/ناقوس\s*(فراغ|زجاجي)|cloche\s*[àa]\s*vide|bell\s*jar/i, 'glass vacuum bell jar laboratory'],
  [/علبة\s*بيتري|بتري|bo[îi]te\s*de\s*petri|petri\s*dish/i, 'glass Petri dish laboratory'],
  [/زجاجة\s*ساعة|verre\s*de\s*montre|watch\s*glass/i, 'glass watch glass laboratory'],
  [/جفنة|بوتقة|creuset|capsule|crucible|evaporating\s*dish/i, 'porcelain crucible evaporating dish laboratory'],
  [/هاون|مدقة|mortier|mortar\s*and\s*pestle/i, 'porcelain mortar and pestle laboratory'],
  [/حوض\s*ت?بلور|cristallisoir|crystallizing\s*dish/i, 'glass crystallizing dish laboratory'],
  [/قارورة\s*وولف|دريكسل|woulfe|drechsel/i, 'gas washing bottle glass laboratory'],
  [/قارورة\s*غسيل|بيسيت|pissette|wash\s*bottle/i, 'laboratory wash bottle squirt'],
  [/قارورة\s*قطارة|تقطير|compte[- ]?gouttes|dropper\s*bottle/i, 'glass dropper reagent bottle laboratory'],
  [/قارورة\s*كواشف|زجاجة\s*كاشف|flacon.*r[ée]actif|reagent\s*bottle/i, 'glass reagent bottle laboratory'],
  [/مقياس\s*حرارة|محرار|thermom[èe]tre|thermometer/i, 'laboratory glass thermometer'],
  [/مصباح\s*كحولي|lampe\s*[àa]\s*alcool|alcohol\s*lamp|burner/i, 'glass alcohol burner lamp laboratory'],
  [/محقنة\s*غاز|seringue\s*[àa]\s*gaz|gas\s*syringe/i, 'glass gas syringe laboratory'],
  [/شرائح\s*مجهر|lames|microscope\s*slide/i, 'microscope glass slides laboratory'],
  [/مقياس\s*كثافة|هيدرومتر|densim[èe]tre|hydrometer/i, 'glass hydrometer laboratory'],
  [/بيكنومتر|pycnometer|pycnom[èe]tre/i, 'glass pycnometer specific gravity bottle laboratory'],
  [/انبوبة\s*شعرية|أنبوب\s*شعري|capillary/i, 'melting point capillary tubes laboratory'],
  [/ميزان\s*حرارة|ترمومتر/i, 'laboratory glass thermometer'],
];

const GENERAL_ARABIC_REPLACEMENTS: Array<[RegExp, string]> = [
  [/حوجلة|دورق/g, 'flask'],
  [/مخبار/g, 'cylinder'],
  [/مكثف|مبرد/g, 'condenser'],
  [/قمع/g, 'funnel'],
  [/أنبوب/g, 'tube'],
  [/قارورة|زجاجة/g, 'bottle'],
  [/كأس/g, 'beaker'],
  [/مجهر|ميكروسكوب/g, 'microscope'],
  [/ميزان/g, 'balance scale'],
  [/محرار|ترمومتر/g, 'thermometer'],
  [/راسم/g, 'oscilloscope'],
  [/مولد|منبع/g, 'power supply generator'],
  [/عدسة/g, 'optical lens'],
  [/موشور|منشور/g, 'optical prism'],
  [/مطفأ|طفاية/g, 'fire extinguisher'],
  [/هيكل/g, 'anatomical skeleton'],
  [/مجسم|نموذج/g, 'anatomical model'],
  [/حامل/g, 'laboratory stand'],
  [/ملقط/g, 'tongs forceps'],
  [/مخبري|مخبرية|زجاجي|زجاجية/g, 'laboratory'],
  [/مدرج|مدرجة/g, 'graduated'],
  [/عيارية|عياري/g, 'volumetric'],
  [/خزفي|خزفية/g, 'porcelain'],
];

const ARABIC_EQUIPMENT_TO_SCIENTIFIC_MAP: Array<[RegExp, string]> = [
  [/مجهر\s*(?:ضوئي|ثنائي\s*العينية|بيولوجي)|ميكروسكوب|microscope/i, 'optical binocular microscope laboratory'],
  [/مجهر\s*(?:إلكتروني|رقمي)|digital\s*microscope/i, 'digital laboratory microscope'],
  [/مكبرة|عدسة\s*مكبرة|loupe/i, 'magnifying glass hand lens laboratory'],
  [/موشور|منشور\s*زجاجي|prisme/i, 'optical glass prism physics'],
  [/عدسة\s*(?:مقربة|محدبة|مقعرة|مبعدة)|lentille/i, 'optical lens physics laboratory'],
  [/منضدة\s*بصرية|طاولة\s*بصرية|حوض\s*ضوئي|banc\s*optique/i, 'optical bench physics experiment'],
  [/منبع\s*ليزر|ليزر|laser/i, 'HeNe laser optics physics laboratory'],
  [/مطياف|سبكترومتر|spectrom[èe]tre|spectroscope/i, 'optical spectrometer laboratory'],
  [/راسم\s*(?:الاهتزاز|الذبذبات|المهبطي)|أوسيلوسكوب|oscilloscope/i, 'digital storage oscilloscope laboratory'],
  [/مولد\s*(?:التوترات|الترددات|الإشارات|كهربائي|تيار)?|منبع\s*(?:تغذية|تيار|توتر)|gbf|g[ée]n[ée]rateur|alimentation\s*stabilis[ée]e/i, 'laboratory bench DC power supply generator'],
  [/متعدد\s*القياسات|ملتيمتر|multim[èe]tre|multimeter/i, 'digital multimeter electronics laboratory'],
  [/أمبير\s*متر|امبيرمتر|amp[èe]rem[èe]tre|ammeter/i, 'analog ammeter physics laboratory'],
  [/فولط\s*متر|فولتمتر|voltm[èe]tre|voltmeter/i, 'analog voltmeter physics laboratory'],
  [/غلفانومتر|جلفانومتر|galvanom[èe]tre/i, 'galvanometer physics laboratory'],
  [/معدلة|ريوستات|rh[ée]ostat/i, 'sliding rheostat variable resistor physics'],
  [/ميزان\s*(?:إلكتروني|حساس|رقمي|دقيق)|balance\s*(?:de\s*pr[ée]cision|[ée]lectronique)/i, 'analytical digital balance laboratory scale'],
  [/ميزان\s*روبربال|balance\s*roberval/i, 'Roberval balance scale physics'],
  [/دينامومتر|ربيعة|dynamom[èe]tre|spring\s*scale/i, 'spring scale dynamometer physics'],
  [/بارومتر|مانومتر|barom[èe]tre|manom[èe]tre/i, 'aneroid barometer pressure gauge'],
  [/ميقاتية|كرونومتر|chronom[èe]tre|stopwatch/i, 'laboratory stopwatch chronometer'],
  [/مقياس\s*(?:الأس\s*الهيدروجيني|الحموضة)|ph[\s-]*m[èe]tre|ph\s*meter/i, 'digital pH meter laboratory'],
  [/مقياس\s*الناقلية|conductim[èe]tre/i, 'conductivity meter laboratory'],
  [/قدم\s*قنوية|pied\s*[àa]\s*coulisse|caliper/i, 'vernier caliper physics measurement'],
  [/ميكرومتر|بالمير|microm[èe]tre|palmer/i, 'micrometer screw gauge physics'],
  [/موقد\s*بنسن|bec\s*bunsen|bunsen\s*burner/i, 'Bunsen burner chemistry laboratory'],
  [/حامل\s*(?:مخبري|معدني|سحاحات)|support\s*universel|retort\s*stand/i, 'laboratory retort ring stand clamp'],
  [/خلاط\s*مغناطيسي|محرك\s*مغناطيسي|agitateur\s*magn[ée]tique|magnetic\s*stirrer/i, 'magnetic stirrer hot plate laboratory'],
  [/مسخن\s*دورق|chauffe[\s-]*ballon|heating\s*mantle/i, 'laboratory heating mantle flask'],
  [/حمام\s*مائي|حمام\s*مريم|bain[\s-]*marie|water\s*bath/i, 'laboratory water bath'],
  [/طرد\s*مركزي|نابذة|centrifugeuse|centrifuge/i, 'laboratory benchtop centrifuge'],
  [/أوتوكلاف|معقمة|autoclave/i, 'laboratory steam autoclave sterilizer'],
  [/مضخة\s*(?:تفريغ|فراغ|هواء)|pompe\s*[àa]\s*vide|vacuum\s*pump/i, 'laboratory vacuum pump'],
  [/هيكل\s*عظمي|squelette|human\s*skeleton/i, 'human skeleton anatomical model classroom'],
  [/مجسم\s*(?:القلب|قلب)|mod[èe]le.*c[œo]ur|heart\s*model/i, 'human heart anatomical model biology'],
  [/مجسم\s*(?:العين|عين)|eye\s*model/i, 'human eye anatomical model biology'],
  [/مجسم\s*(?:الدماغ|مخ|رأس)|brain\s*model/i, 'human brain anatomical model biology'],
  [/مجسم\s*(?:الأذن|أذن)|ear\s*model/i, 'human ear anatomical model biology'],
  [/مجسم\s*(?:الجذع|جذع)|torse\s*humain|torso\s*model/i, 'human torso anatomical model'],
  [/نموذج\s*(?:جزيئي|ذري)|mod[èe]le\s*mol[ée]culaire|molecular\s*model/i, 'ball and stick molecular model chemistry'],
  [/عدة\s*(?:التشريح|تشريح)|trousse\s*de\s*dissection|dissection\s*kit/i, 'biology dissection kit instruments'],
  [/واجهة\s*(?:إكزاو|exao)|لاقط|لواقط|capteur|data\s*logger/i, 'science data logger sensor interface laboratory'],
  [/مسلاط|داتا\s*شو|vid[ée]oprojecteur|projector/i, 'multimedia data projector classroom'],
  [/مطفأ|طفاية\s*حريق|extincteur|fire\s*extinguisher/i, 'CO2 fire extinguisher safety equipment'],
  [/نظارات\s*(?:واقية|حماية)|lunettes\s*de\s*protection|safety\s*goggles/i, 'laboratory safety goggles protective eyewear'],
  [/طاولة\s*مخبرية|منضدة\s*مخبرية|paillasse|lab\s*bench/i, 'science laboratory workbench'],
];

/**
 * Checks whether a hostname or literal IP address is private, loopback, link-local,
 * cloud metadata, reserved, or internal-only (SSRF protection).
 */
export function isBlockedIpOrHost(hostnameOrIp: string): boolean {
  const cleaned = (hostnameOrIp || '')
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/g, '')
    .split('%')[0];

  if (!cleaned) return true;

  if (
    cleaned === 'localhost' ||
    cleaned === '0.0.0.0' ||
    cleaned === '::' ||
    cleaned === '::1' ||
    cleaned.endsWith('.localhost') ||
    cleaned.endsWith('.local') ||
    cleaned.endsWith('.internal') ||
    cleaned.endsWith('.localdomain')
  ) {
    return true;
  }

  // Handle IPv4-mapped IPv6 in dotted form (e.g., ::ffff:127.0.0.1)
  if (cleaned.startsWith('::ffff:')) {
    const mapped = cleaned.slice('::ffff:'.length);
    if (mapped.includes('.')) {
      return isBlockedIpOrHost(mapped);
    }
    // Hex IPv4-mapped form (e.g., ::ffff:7f00:1 or ::ffff:a9fe:a9fe)
    const hexParts = mapped.split(':');
    if (hexParts.length === 2 && /^[0-9a-f]{1,4}$/i.test(hexParts[0]) && /^[0-9a-f]{1,4}$/i.test(hexParts[1])) {
      const hi = parseInt(hexParts[0], 16);
      const lo = parseInt(hexParts[1], 16);
      const dotted = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
      return isBlockedIpOrHost(dotted);
    }
  }

  // IPv4 dotted quad validation
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(cleaned);
  if (ipv4Match) {
    const octets = ipv4Match.slice(1).map(Number);
    if (octets.some((o) => o < 0 || o > 255)) return true;
    const [a, b] = octets;

    if (a === 0) return true; // 0.0.0.0/8 ("this host")
    if (a === 10) return true; // 10.0.0.0/8 (RFC1918)
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
    if (a === 127) return true; // 127.0.0.0/8 (loopback)
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 (link-local + cloud metadata)
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 (RFC1918)
    if (a === 192 && b === 168) return true; // 192.168.0.0/16 (RFC1918)
    if (a === 192 && b === 0 && octets[2] === 0) return true; // 192.0.0.0/24
    if (a === 192 && b === 0 && octets[2] === 2) return true; // TEST-NET-1
    if (a === 198 && (b === 18 || b === 19)) return true; // Benchmarking
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }

  // IPv6 ranges (fc00::/7 unique local, fe80::/10 link-local, ff00::/8 multicast)
  if (cleaned.includes(':')) {
    const firstHextet = cleaned.split(':')[0] || '0';
    if (/^[0-9a-f]{1,4}$/i.test(firstHextet)) {
      const val = parseInt(firstHextet, 16);
      if ((val & 0xfe00) === 0xfc00) return true; // fc00::/7 ULA
      if ((val & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
      if ((val & 0xff00) === 0xff00) return true; // ff00::/8 multicast
    }
    return false;
  }

  // Reject single-label hostnames (no dot) or pure integer IP encodings
  if (!cleaned.includes('.') || /^\d+$/.test(cleaned)) {
    return true;
  }

  return false;
}

/**
 * Validates and parses an external HTTP/HTTPS image URL before fetching.
 * Throws descriptive Arabic errors if invalid or SSRF-blocked.
 */
export function validateSafeExternalImageUrl(rawUrl: string): URL {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed || trimmed.length > 2048) {
    throw new Error('رابط الصورة غير صالح أو طويل جداً.');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('صيغة رابط الصورة غير صالحة.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('يُسمح فقط بروابط الصور عبر HTTPS أو HTTP.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('الرابط يحتوي على بيانات اعتماد غير مسموح بها.');
  }

  if (isBlockedIpOrHost(parsed.hostname)) {
    throw new Error('لا يمكن جلب الصور من عناوين محلية أو خاصة لأسباب أمنية.');
  }

  return parsed;
}

/**
 * Expands an Arabic, French, or English laboratory glassware search term into clean,
 * focused scientific image search queries for Wikimedia Commons / Wikipedia / Openverse.
 */
export function expandGlasswareWebSearchQueries(rawQuery: string, extraHint?: string): string[] {
  const clean = (rawQuery || '').trim();
  const combined = `${clean} ${extraHint || ''}`.trim();
  if (!combined) return [];

  const queries = new Set<string>();

  for (const [pattern, mappedQuery] of ARABIC_TO_SCIENTIFIC_MAP) {
    if (pattern.test(combined)) {
      queries.add(mappedQuery);
    }
  }

  // If Latin / French / English text exists, keep a focused query
  const latinOnly = clean
    .replace(/[^\x20-\x7EÀ-ÿ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (latinOnly.length >= 3) {
    const hasLabContext = /(lab|glass|verre|flask|beaker|burette|pipette|funnel|condenser|fiole|ballon|tube|éprouvette)/i.test(
      latinOnly
    );
    queries.add(hasLabContext ? latinOnly : `${latinOnly} laboratory glassware`);
  }

  // Fallback rough Arabic word translation if no direct match fired yet
  if (queries.size === 0 && clean) {
    let rough = clean;
    for (const [pat, rep] of GENERAL_ARABIC_REPLACEMENTS) {
      rough = rough.replace(pat, ` ${rep} `);
    }
    const asciiRough = rough
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (asciiRough.length >= 3) {
      queries.add(`${asciiRough} laboratory glassware`);
    }
  }

  if (clean && queries.size < 3) {
    queries.add(clean);
  }

  return Array.from(queries).slice(0, 4);
}

/**
 * Expands any Arabic, French, or English laboratory equipment query (glassware, optics,
 * electronics, measurement, biology, safety, tools) into targeted Wikimedia / Wikipedia search terms.
 */
export function expandEquipmentWebSearchQueries(
  rawQuery: string,
  extraHint?: string,
  equipmentType?: string
): string[] {
  const clean = (rawQuery || '').trim();
  const cleanHint = (extraHint || '').trim();
  const combined = `${clean} ${cleanHint}`.trim();
  if (!combined) return [];

  const queries = new Set<string>();

  for (const [pattern, mappedQuery] of ARABIC_EQUIPMENT_TO_SCIENTIFIC_MAP) {
    if (pattern.test(combined)) {
      queries.add(mappedQuery);
    }
  }

  for (const [pattern, mappedQuery] of ARABIC_TO_SCIENTIFIC_MAP) {
    if (pattern.test(combined)) {
      queries.add(mappedQuery);
    }
  }

  const latinCombined = `${cleanHint} ${clean}`
    .replace(/[^\x20-\x7EÀ-ÿ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (latinCombined.length >= 3) {
    const hasContext = /(lab|glass|microscope|oscilloscope|balance|sensor|optics|physics|chemistry|biology|safety|instrument|apparatus)/i.test(
      latinCombined
    );
    const typeContext = equipmentType === 'glassware' ? 'laboratory glassware' : 'laboratory equipment';
    queries.add(hasContext ? latinCombined : `${latinCombined} ${typeContext}`);
  }

  if (queries.size === 0 && clean) {
    let rough = clean;
    for (const [pat, rep] of GENERAL_ARABIC_REPLACEMENTS) {
      rough = rough.replace(pat, ` ${rep} `);
    }
    const asciiRough = rough
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (asciiRough.length >= 3) {
      queries.add(`${asciiRough} laboratory equipment`);
    }
  }

  if (clean && queries.size < 4) {
    queries.add(clean);
  }

  return Array.from(queries).slice(0, 4);
}

const BLOCKED_IMAGE_EXTENSIONS = /\.(svg|pdf|djvu|tif|tiff|ogv|webm|mp4|mp3)$/i;

export function isPreferredRasterImageCandidate(candidate: {
  url?: string;
  thumbUrl?: string;
  mimeType?: string;
  width?: number;
  height?: number;
}): boolean {
  const targetUrl = (candidate.thumbUrl || candidate.url || '').trim();
  if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) return false;

  const mime = (candidate.mimeType || '').toLowerCase();
  if (mime) {
    if (mime.includes('svg') || mime.includes('pdf') || mime.includes('tiff') || mime.includes('djvu')) {
      return false;
    }
    if (!mime.startsWith('image/')) {
      return false;
    }
  }

  try {
    const pathname = new URL(candidate.url || targetUrl).pathname;
    if (BLOCKED_IMAGE_EXTENSIONS.test(pathname) && !candidate.thumbUrl) {
      return false;
    }
  } catch {
    return false;
  }

  if (typeof candidate.width === 'number' && candidate.width > 0 && candidate.width < 90) {
    return false;
  }
  if (typeof candidate.height === 'number' && candidate.height > 0 && candidate.height < 90) {
    return false;
  }

  return true;
}

export function dedupeAndRankWebImages(
  candidates: WebImageSearchResult[],
  maxResults = 24
): WebImageSearchResult[] {
  const seen = new Set<string>();
  const accepted: WebImageSearchResult[] = [];

  const sourcePriority: Record<WebImageSearchResult['sourceName'], number> = {
    Wikipedia: 3,
    'Wikimedia Commons': 2,
    Openverse: 1,
    Web: 0,
  };

  const sorted = [...candidates].sort((a, b) => {
    const scoreA =
      (sourcePriority[a.sourceName] || 0) * 100 +
      (a.mimeType === 'image/png' || a.mimeType === 'image/jpeg' ? 20 : 0);
    const scoreB =
      (sourcePriority[b.sourceName] || 0) * 100 +
      (b.mimeType === 'image/png' || b.mimeType === 'image/jpeg' ? 20 : 0);
    return scoreB - scoreA;
  });

  for (const item of sorted) {
    if (
      !isPreferredRasterImageCandidate({
        url: item.fullUrl,
        thumbUrl: item.thumbUrl,
        mimeType: item.mimeType,
        width: item.width,
        height: item.height,
      })
    ) {
      continue;
    }

    const dedupeKey = item.fullUrl.split('?')[0].toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    accepted.push({
      ...item,
      title: (item.title || 'صورة مخبرية من الويب').replace(/^File:/i, '').replace(/\.[^.]+$/, '').slice(0, 120),
    });

    if (accepted.length >= maxResults) break;
  }

  return accepted;
}
