export type BulletinAvailabilityFilter = 'all' | 'available' | 'unavailable';

export interface BulletinMonthMeta {
  month: number; // 1..12
  name: string;
}

export interface BulletinEdition {
  id: string;
  year: number;
  month: number; // 1..12
  monthName: string;
  hasBulletin: boolean;
  pdfUrl?: string;
}

export interface BulletinYearGroup {
  year: number;
  editions: BulletinEdition[];
  availableCount: number;
}

export interface BulletinSpecialDocument {
  id: string;
  title: string;
  subtitle: string;
  reference?: string;
  year: number;
  pdfUrl: string;
}

export const OFFICIAL_BULLETIN_SPECIAL_DOCUMENTS: BulletinSpecialDocument[] = [
  {
    id: 'loi-orientation-08-04',
    title: 'القانون التوجيهي للتربية الوطنية',
    subtitle: 'القانون رقم 08-04 المؤرخ في 23 جانفي 2008 المتضمن القانون التوجيهي للتربية الوطنية',
    reference: 'القانون رقم 08-04',
    year: 2008,
    pdfUrl: 'https://www.education.gov.dz/wp-content/uploads/2025/04/القانون-التوجيهي-للتربية-الوطنية.pdf',
  },
];

export const ALGERIAN_BULLETIN_MONTHS: BulletinMonthMeta[] = [
  { month: 1, name: 'جانفي' },
  { month: 2, name: 'فيفري' },
  { month: 3, name: 'مارس' },
  { month: 4, name: 'أفريل' },
  { month: 5, name: 'ماي' },
  { month: 6, name: 'جوان' },
  { month: 7, name: 'جويلية' },
  { month: 8, name: 'أوت' },
  { month: 9, name: 'سبتمبر' },
  { month: 10, name: 'أكتوبر' },
  { month: 11, name: 'نوفمبر' },
  { month: 12, name: 'ديسمبر' },
];

/**
 * Exact per-(year, month) official PDF archive URLs from the Ministry of National Education
 * (education.gov.dz), keyed by "YYYY-MM".
 */
export const BULLETIN_PDF_URL_MAP: Record<string, string> = {
  '2025-01': 'https://www.education.gov.dz/wp-content/uploads/2026/03/BOEN-631_compressed.pdf',

  '2024-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-626-liens-1.pdf',
  '2024-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-627-liens.pdf',
  '2024-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-628-liens-1.pdf',
  '2024-09': 'https://www.education.gov.dz/wp-content/uploads/2026/03/boen-629_compressed.pdf',
  '2024-11': 'https://www.education.gov.dz/wp-content/uploads/2026/03/boen-630.pdf',

  '2023-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-621.pdf',
  '2023-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-622.pdf',
  '2023-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-623.pdf',
  '2023-09': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOEN-624.pdf',
  '2023-11': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-625.pdf',

  '2022-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-616.pdf',
  '2022-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-617.pdf',
  '2022-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-618.pdf',
  '2022-09': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-619s.pdf',
  '2022-11': 'https://www.education.gov.dz/wp-content/uploads/2026/04/boen-620.pdf',

  '2021-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-611-1.pdf',
  '2021-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-612.pdf',
  '2021-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-613.pdf',
  '2021-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-614.pdf',
  '2021-09': 'https://www.education.gov.dz/wp-content/uploads/2025/04/rentree-scolaire-2021-2022.pdf',
  '2021-11': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-615.pdf',

  '2020-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-607.pdf',
  '2020-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/statut-type-prim-moy-sec-ens.sp-et-cantines.pdf',
  '2020-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/mars.pdf',
  '2020-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-608.pdf',
  '2020-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-.pdf',
  '2020-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen.pdf',
  '2020-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-609.pdf',
  '2020-08': 'https://www.education.gov.dz/wp-content/uploads/2025/04/اوت-2020.pdf',
  '2020-10': 'https://www.education.gov.dz/wp-content/uploads/2026/04/rentree-scolaire-2020-2021.pdf',
  '2020-11': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-610.pdf',

  '2019-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-601.pdf',
  '2019-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-602.pdf',
  '2019-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-603.pdf',
  '2019-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-604.pdf',
  '2019-09': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-605.pdf',
  '2019-12': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-606.pdf',

  '2018-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-595.pdf',
  '2018-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-596-ar-avec-liens.pdf',
  '2018-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-597-ar-avec-liens.pdf',
  '2018-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-598-ar-avec-liens.pdf',
  '2018-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-599.pdf',
  '2018-09': 'https://www.education.gov.dz/wp-content/uploads/2025/04/rentree-scolaire-2018-2019.pdf',
  '2018-11': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-600.pdf',

  '2017-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-590-ar.pdf',
  '2017-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-591-ar-avec-liens.pdf',
  '2017-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-592-ar-avec-liens.pdf',
  '2017-09': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-593-ar-avec-liens.pdf',
  '2017-11': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-594-ar-avec-liens.pdf',

  '2016-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-583-ar-avec-liens.pdf',
  '2016-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-584-ar-avec-liens.pdf',
  '2016-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-585-ar.pdf',
  '2016-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-586-ar.pdf',
  '2016-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-587-ar.pdf',
  '2016-08': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-588-ar.pdf',
  '2016-09': 'https://www.education.gov.dz/wp-content/uploads/2025/04/Special-rentree-scolaire-16-17-ar.pdf',
  '2016-12': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-589-ar-avec-liens.pdf',

  '2015-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-575-ar-lien.pdf',
  '2015-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-576.pdf',
  '2015-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-577ar-lien.pdf',
  '2015-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-578-ar-lien.pdf',
  '2015-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-579.pdf',
  '2015-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/copie-boe-580-1.pdf',
  '2015-09': 'https://www.education.gov.dz/wp-content/uploads/2025/04/rentree-scolaire-2015-2016-ar-liens.pdf',
  '2015-11': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-581-ar-lien1.pdf',
  '2015-12': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe-582-ar-liens.pdf',

  '2014-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe565.pdf',
  '2014-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe566.pdf',
  '2014-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe567.pdf',
  '2014-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe568.pdf',
  '2014-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe569.pdf',
  '2014-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe570.pdf',
  '2014-08': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe571.pdf',
  '2014-09': 'https://www.education.gov.dz/wp-content/uploads/2025/04/rentree-scolaire-2014-2015.pdf',
  '2014-10': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe572.pdf',
  '2014-11': 'https://www.education.gov.dz/wp-content/uploads/2026/03/boe573.pdf',
  '2014-12': 'https://www.education.gov.dz/wp-content/uploads/2026/03/boe574.pdf',

  '2013-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe556.pdf',
  '2013-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe557.pdf',
  '2013-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe558.pdf',
  '2013-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe559.pdf',
  '2013-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe560.pdf',
  '2013-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe561.pdf',
  '2013-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe562.pdf',
  '2013-09': 'https://www.education.gov.dz/wp-content/uploads/2025/04/beo111.pdf',
  '2013-11': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe563.pdf',
  '2013-12': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe564.pdf',

  '2012-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe546.pdf',
  '2012-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe547.pdf',
  '2012-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe548.pdf',
  '2012-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe549.pdf',
  '2012-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe550.pdf',
  '2012-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe551.pdf',
  '2012-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe552.pdf',
  '2012-08': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe553.pdf',
  '2012-09': 'https://www.education.gov.dz/wp-content/uploads/2026/03/rentre-sco2012-2013.pdf',
  '2012-11': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe554.pdf',
  '2012-12': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe555.pdf',

  '2011-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe535.pdf',
  '2011-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe536.pdf',
  '2011-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe537.pdf',
  '2011-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe538.pdf',
  '2011-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe539.pdf',
  '2011-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe540.pdf',
  '2011-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe541.pdf',
  '2011-08': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe542.pdf',
  '2011-10': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe543.pdf',
  '2011-11': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe544.pdf',
  '2011-12': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe545.pdf',

  '2010-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe526-1.pdf',
  '2010-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe527.pdf',
  '2010-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe528.pdf',
  '2010-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe529.pdf',
  '2010-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe530.pdf',
  '2010-06': 'https://www.education.gov.dz/wp-content/uploads/2010/06/boe.pdf',
  '2010-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe5321.pdf',
  '2010-09': 'https://www.education.gov.dz/wp-content/uploads/2026/03/ren-sco2010-2011.pdf',
  '2010-10': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe5331.pdf',
  '2010-12': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe5341.pdf',

  '2009-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE516.pdf',
  '2009-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE517.pdf',
  '2009-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE518.pdf',
  '2009-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE519.pdf',
  '2009-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE520.pdf',
  '2009-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe521-1.pdf',
  '2009-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE522.pdf',
  '2009-10': 'https://www.education.gov.dz/wp-content/uploads/2026/03/rentree-sco2009-2010.pdf',
  '2009-11': 'https://www.education.gov.dz/wp-content/uploads/2026/03/boe524.pdf',
  '2009-12': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boe5251.pdf',

  '2008-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE512.pdf',
  '2008-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE513.pdf',
  '2008-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE514.pdf',
  '2008-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE515.pdf',
  '2008-11': 'https://www.education.gov.dz/wp-content/uploads/2026/03/rentree-scolaire-08-09.pdf',

  '2007-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE504.pdf',
  '2007-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE505.pdf',
  '2007-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE506.pdf',
  '2007-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE507-1.pdf',
  '2007-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE508-1.pdf',
  '2007-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE509.pdf',
  '2007-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE510-1.pdf',
  '2007-11': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE511.pdf',

  '2006-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE495-2.pdf',
  '2006-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE496-1.pdf',
  '2006-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE497-2.pdf',
  '2006-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE498.pdf',
  '2006-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE499.pdf',
  '2006-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE500.pdf',
  '2006-07': 'https://www.education.gov.dz/wp-content/uploads/2026/03/BOE501.pdf',
  '2006-10': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE502.pdf',
  '2006-12': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE503.pdf',

  '2005-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE485.pdf',
  '2005-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE486.pdf',
  '2005-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE487.pdf',
  '2005-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE488.pdf',
  '2005-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE489.pdf',
  '2005-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE490.pdf',
  '2005-07': 'https://www.education.gov.dz/wp-content/uploads/2005/07/491.pdf',
  '2005-10': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE492.pdf',
  '2005-11': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE493.pdf',
  '2005-12': 'https://www.education.gov.dz/wp-content/uploads/2026/03/BOE494.pdf',

  '2004-01': 'https://www.education.gov.dz/wp-content/uploads/2026/03/BOE475.pdf',
  '2004-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-476.pdf',
  '2004-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-477.pdf',
  '2004-04': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-478.pdf',
  '2004-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/boen-479.pdf',
  '2004-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE480.pdf',
  '2004-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE481.pdf',
  '2004-09': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE482.pdf',
  '2004-11': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE483.pdf',
  '2004-12': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE484.pdf',

  '2003-01': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE465.pdf',
  '2003-02': 'https://www.education.gov.dz/wp-content/uploads/2025/04/466.pdf',
  '2003-03': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOEN467.pdf',
  '2003-05': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE468.pdf',
  '2003-06': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE469.pdf',
  '2003-07': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOEN470.pdf',
  '2003-09': 'https://www.education.gov.dz/wp-content/uploads/2025/04/471-1.pdf',
  '2003-10': 'https://www.education.gov.dz/wp-content/uploads/2025/04/BOE472.pdf',
  '2003-11': 'https://www.education.gov.dz/wp-content/uploads/2025/04/473-1.pdf',
  '2003-12': 'https://www.education.gov.dz/wp-content/uploads/2025/04/474-1.pdf',
};

export const BULLETIN_YEARS: number[] = Array.from({ length: 24 }, (_, idx) => 2026 - idx);

export const OFFICIAL_BULLETIN_YEARS: BulletinYearGroup[] = BULLETIN_YEARS.map((year) => {
  const editions: BulletinEdition[] = ALGERIAN_BULLETIN_MONTHS.map((m) => {
    const id = `${year}-${String(m.month).padStart(2, '0')}`;
    const pdfUrl = BULLETIN_PDF_URL_MAP[id];
    return {
      id,
      year,
      month: m.month,
      monthName: m.name,
      hasBulletin: Boolean(pdfUrl),
      pdfUrl,
    };
  });

  return {
    year,
    editions,
    availableCount: editions.filter((e) => e.hasBulletin).length,
  };
});

export function getBulletinFileName(pdfUrl?: string): string {
  if (!pdfUrl) return '';
  try {
    const pathname = new URL(pdfUrl).pathname;
    const rawSegment = pathname.split('/').filter(Boolean).pop() || '';
    return decodeURIComponent(rawSegment);
  } catch {
    return '';
  }
}

export function getBulletinSummaryStats(groups: BulletinYearGroup[] = OFFICIAL_BULLETIN_YEARS) {
  let totalSlots = 0;
  let availableCount = 0;

  for (const group of groups) {
    totalSlots += group.editions.length;
    availableCount += group.availableCount;
  }

  return {
    yearsCount: groups.length,
    totalSlots,
    availableCount,
    unavailableCount: totalSlots - availableCount,
  };
}

export function normalizeBulletinSearch(value: string): string {
  return value
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function filterBulletinYearGroups(
  groups: BulletinYearGroup[],
  options: {
    availability?: BulletinAvailabilityFilter;
    selectedYear?: number | 'all';
    searchQuery?: string;
  }
): BulletinYearGroup[] {
  const { availability = 'all', selectedYear = 'all', searchQuery = '' } = options;
  const query = normalizeBulletinSearch(searchQuery);

  return groups
    .filter((group) => selectedYear === 'all' || group.year === selectedYear)
    .map((group) => {
      const editions = group.editions.filter((ed) => {
        if (availability === 'available' && !ed.hasBulletin) return false;
        if (availability === 'unavailable' && ed.hasBulletin) return false;

        if (!query) return true;
        const fileName = getBulletinFileName(ed.pdfUrl);
        const haystack = normalizeBulletinSearch(
          `${ed.year} ${ed.monthName} ${String(ed.month).padStart(2, '0')} ${ed.month} ${fileName}`
        );
        return haystack.includes(query);
      });

      return {
        ...group,
        editions,
      };
    })
    .filter((group) => group.editions.length > 0);
}

export function filterSpecialBulletinDocuments(
  docs: BulletinSpecialDocument[],
  options: {
    availability?: BulletinAvailabilityFilter;
    selectedYear?: number | 'all';
    searchQuery?: string;
  }
): BulletinSpecialDocument[] {
  const { availability = 'all', selectedYear = 'all', searchQuery = '' } = options;
  if (availability === 'unavailable') return [];

  const query = normalizeBulletinSearch(searchQuery);

  return docs.filter((doc) => {
    if (selectedYear !== 'all' && doc.year !== selectedYear) return false;
    if (!query) return true;

    const fileName = getBulletinFileName(doc.pdfUrl);
    const haystack = normalizeBulletinSearch(
      `${doc.title} ${doc.subtitle} ${doc.reference || ''} ${doc.year} ${fileName}`
    );
    return haystack.includes(query);
  });
}
