export type ImportantLinkCategoryId =
  | 'national_institutions'
  | 'ministries'
  | 'national_education';

export interface ImportantLinkItem {
  id: string;
  title: string;
  href: string;
  domain: string;
}

export interface ImportantLinkCategory {
  id: ImportantLinkCategoryId;
  title: string;
  links: ImportantLinkItem[];
}

export function extractCleanDomain(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
}

function createLink(id: string, title: string, href: string): ImportantLinkItem {
  return {
    id,
    title,
    href,
    domain: extractCleanDomain(href),
  };
}

export const IMPORTANT_LINK_CATEGORIES: ImportantLinkCategory[] = [
  {
    id: 'national_institutions',
    title: 'المؤسسات الوطنية',
    links: [
      createLink('el-mouradia', 'رئاسة الجمهورية', 'http://www.el-mouradia.dz'),
      createLink('premier-ministre', 'الوزارة الأولى', 'http://www.premier-ministre.gov.dz'),
      createLink('apn', 'المجلس الشعبي الوطني', 'http://www.apn.dz'),
      createLink('majliselouma', 'مجلس الأمة', 'http://www.majliselouma.dz'),
      createLink('cour-constitutionnelle', 'المحكمة الدستورية', 'https://cour-constitutionnelle.dz'),
      createLink('conseildetat', 'مجلس الدولة', 'https://www.conseildetat.dz'),
      createLink('coursupreme', 'المحكمة العليا', 'http://www.coursupreme.dz'),
      createLink('ccomptes', 'مجلس المحاسبة', 'https://www.ccomptes.dz'),
      createLink('cnese', 'المجلس الوطني الاقتصادي والاجتماعي والبيئي', 'http://www.cnese.dz'),
      createLink(
        'dgfp',
        'المديرية العامة للوظيفة العمومية والإصلاح الإداري',
        'http://www.dgfp.gov.dz'
      ),
    ],
  },
  {
    id: 'ministries',
    title: 'الوزارات',
    links: [
      createLink('mdn', 'وزارة الدفاع الوطني', 'http://www.mdn.dz'),
      createLink('mae', 'وزارة الشؤون الخارجية', 'http://www.mae.gov.dz'),
      createLink(
        'interieur',
        'وزارة الداخلية والجماعات المحلية والتهيئة العمرانية',
        'http://www.interieur.gov.dz'
      ),
      createLink('mjustice', 'وزارة العدل', 'https://www.mjustice.dz'),
      createLink('mf', 'وزارة المالية', 'http://www.mf.gov.dz'),
      createLink('energy', 'وزارة الطاقة والمناجم', 'http://www.energy.gov.dz'),
      createLink('m-moudjahidine', 'وزارة المجاهدين وذوي الحقوق', 'http://www.m-moudjahidine.dz'),
      createLink('marw', 'وزارة الشؤون الدينية والأوقاف', 'http://www.marw.dz'),
      createLink('mesrs', 'وزارة التعليم العالي والبحث العلمي', 'http://www.mesrs.dz'),
      createLink('mfep', 'وزارة التكوين والتعليم المهنيين', 'http://www.mfep.gov.dz'),
      createLink('m-culture', 'وزارة الثقافة والفنون', 'http://www.m-culture.gov.dz'),
      createLink('mpt', 'وزارة البريد والمواصلات السلكية واللاسلكية', 'https://www.mpt.gov.dz'),
      createLink('mjs', 'وزارة الشباب والرياضة', 'http://www.mjs.gov.dz'),
      createLink('mns', 'وزارة الرقمنة والإحصائيات', 'https://mns.gov.dz'),
      createLink('industrie', 'وزارة الصناعة والإنتاج الصيدلاني', 'https://www.industrie.gov.dz'),
      createLink('madr', 'وزارة الفلاحة والتنمية الريفية', 'https://madr.gov.dz'),
      createLink('mhuv', 'وزارة السكن والعمران والمدينة', 'http://www.mhuv.gov.dz'),
      createLink('commerce', 'وزارة التجارة وترقية الصادرات', 'https://www.commerce.gov.dz'),
      createLink(
        'ministerecommunication',
        'وزارة الاتصال',
        'http://www.ministerecommunication.gov.dz'
      ),
      createLink('mtp', 'وزارة الأشغال العمومية والمنشآت القاعدية', 'http://www.mtp.gov.dz'),
      createLink('mt', 'وزارة النقل', 'http://www.mt.gov.dz'),
      createLink('mta', 'وزارة السياحة والصناعة التقليدية', 'http://www.mta.gov.dz'),
      createLink('mtess', 'وزارة العمل والتشغيل والضمان الاجتماعي', 'http://www.mtess.gov.dz'),
      createLink('mrp', 'وزارة العلاقات مع البرلمان', 'http://www.mrp.gov.dz'),
      createLink('meer', 'وزارة البيئة والطاقات المتجددة', 'http://www.meer.gov.dz'),
      createLink('mre', 'وزارة الموارد المائية', 'https://www.mre.gov.dz'),
      createLink('mpeche', 'وزارة الصيد البحري والموارد الصيدية', 'http://www.mpeche.gov.dz'),
    ],
  },
  {
    id: 'national_education',
    title: 'قطاع التربية الوطنية',
    links: [
      createLink('education-gov', 'الموقع الرسمي لوزارة التربية الوطنية', 'https://education.gov.dz/'),
      createLink('mowadaf', 'فضاء الموظف', 'https://mowadaf.education.dz/'),
      createLink('tawdif', 'بوابة التوظيف', 'https://tawdif.education.dz/'),
      createLink(
        'infpe',
        'المعهد الوطني لتكوين مستخدمي التربية وتحسين مستواهم',
        'http://www.infpe.edu.dz'
      ),
      createLink('inre', 'المعهد الوطني للبحث في التربية (INRE)', 'https://www.inre.dz'),
      createLink('cndp', 'المركز الوطني للوثائق البيداغوجية (CNDP)', 'http://www.cndp.dz'),
      createLink(
        'cniipdtice',
        'المركز الوطني لإدماج الابتكارات البيداغوجية وتنمية تكنولوجيات الإعلام والاتصال (CNIIPDTICE)',
        'http://www.cniipdtice.dz'
      ),
      createLink(
        'cnplet',
        'المركز الوطني البيداغوجي واللغوي لتدريس الأمازيغية (CNPLET)',
        'http://www.cnplet.dz'
      ),
      createLink('onps', 'الديوان الوطني للمطبوعات المدرسية (ONPS)', 'https://www.onps.dz'),
      createLink(
        'onefd',
        'الديوان الوطني للتعليم والتكوين عن بعد (ONEFD)',
        'https://onefd.edu.dz/'
      ),
      createLink('onec', 'الديوان الوطني للامتحانات والمسابقات (ONEC)', 'https://onec.dz/'),
    ],
  },
];

export function normalizeLinkSearchText(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function filterImportantLinkCategories(
  categories: ImportantLinkCategory[],
  activeCategory: ImportantLinkCategoryId | 'all',
  searchQuery: string
): ImportantLinkCategory[] {
  const normalizedQuery = normalizeLinkSearchText(searchQuery);

  return categories
    .filter((category) => activeCategory === 'all' || category.id === activeCategory)
    .map((category) => {
      if (!normalizedQuery) return category;
      const filteredLinks = category.links.filter((link) => {
        const titleNorm = normalizeLinkSearchText(link.title);
        const domainNorm = link.domain.toLowerCase();
        const hrefNorm = link.href.toLowerCase();
        return (
          titleNorm.includes(normalizedQuery) ||
          domainNorm.includes(normalizedQuery) ||
          hrefNorm.includes(normalizedQuery)
        );
      });
      return { ...category, links: filteredLinks };
    })
    .filter((category) => category.links.length > 0);
}
