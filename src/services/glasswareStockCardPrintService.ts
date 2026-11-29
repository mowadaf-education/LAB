import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { GlasswareItem } from '../lib/api/glassware';
import { findGlasswareCatalogMatch, GlasswareCatalogTemplate } from '../data/glasswareCatalog';
import { PrintPreviewData, PrintSettings, StockCardPrintOptions } from '../types/printSettings';
import { isGenericRolePlaceholder } from './chemicalStockCardPrintService';
import { resolveActiveAcademicYear, resolveActiveFiscalYear } from '../lib/utils';
import {
  buildGlasswareSummaryTable,
  GlasswareStockCardSchoolInfo,
  renderGlasswareStockCardsHtml,
  ResolvedGlasswareCardEntry,
} from './glasswareStockCardRenderer';

export type { GlasswareStockCardSchoolInfo };

export interface BuildGlasswareStockCardsOptions {
  includeCatalogImage?: boolean;
  customTemplateMap?: Record<string, GlasswareCatalogTemplate>;
  settings?: PrintSettings;
  cardOptions?: Partial<StockCardPrintOptions>;
}

function resolveEntries(
  items: Partial<GlasswareItem>[],
  customTemplateMap?: Record<string, GlasswareCatalogTemplate>
): ResolvedGlasswareCardEntry[] {
  return items.map((item) => {
    const matched =
      (item.id && customTemplateMap?.[item.id]) ||
      findGlasswareCatalogMatch(item.nameAr, item.designationFr, item.type);
    return { item, matched };
  });
}

export function buildGlasswareStockCardsHtml(
  items: Partial<GlasswareItem>[],
  schoolInfo: GlasswareStockCardSchoolInfo,
  options?: BuildGlasswareStockCardsOptions
): string {
  const entries = resolveEntries(items, options?.customTemplateMap);
  return renderGlasswareStockCardsHtml(entries, schoolInfo, {
    includeCatalogImage: options?.includeCatalogImage,
    settings: options?.settings,
    cardOptions: options?.cardOptions,
  });
}

export async function resolveGlasswareCardSchoolInfo(base: {
  schoolName?: string;
  directorate?: string;
  commune?: string;
  academicYear?: string;
  fiscalYear?: string;
  jobTitle?: string;
  userGrade?: string;
  educationLevel?: string;
  schoolLogo?: string;
}): Promise<GlasswareStockCardSchoolInfo> {
  let settingsJobTitle: string | undefined;
  let settingsCycle: string | undefined;
  let settingsSchoolName: string | undefined;
  let settingsSchoolLogo: string | undefined;
  let settingsAcademicYear: string | undefined;
  let settingsAcademicMode: string | undefined;
  let settingsFiscalYear: string | undefined;
  let settingsFiscalMode: string | undefined;
  let userDocGrade: string | undefined;
  let userDocLevel: string | undefined;

  if (auth.currentUser) {
    const [settingsRes, userRes] = await Promise.allSettled([
      getDoc(doc(db, 'settings', auth.currentUser.uid)),
      getDoc(doc(db, 'users', auth.currentUser.uid)),
    ]);
    if (settingsRes.status === 'fulfilled' && settingsRes.value.exists()) {
      const sData = settingsRes.value.data();
      settingsJobTitle = sData?.jobTitle;
      settingsCycle = sData?.cycle || sData?.educationLevel;
      settingsSchoolName = sData?.schoolName || sData?.school;
      settingsSchoolLogo = sData?.schoolLogo || sData?.logoUrl || sData?.printSettings?.institution?.customLogoUrl;
      settingsAcademicYear = sData?.academicYear || sData?.schoolYear;
      settingsAcademicMode = sData?.academicYearMode;
      settingsFiscalYear = sData?.fiscalYear;
      settingsFiscalMode = sData?.fiscalYearMode;
    }
    if (userRes.status === 'fulfilled' && userRes.value.exists()) {
      const uData = userRes.value.data();
      userDocGrade = uData?.grade;
      userDocLevel = uData?.educationLevel || uData?.cycle;
    }
  }

  const lsJobTitle = typeof window !== 'undefined' ? localStorage.getItem('algeria_lab_job_title') : null;
  const lsStatutory = typeof window !== 'undefined' ? localStorage.getItem('algeria_lab_statutory_grade') : null;
  const lsGradeName = typeof window !== 'undefined' ? localStorage.getItem('algeria_lab_grade_name') : null;
  const lsCycle = typeof window !== 'undefined' ? localStorage.getItem('algeria_lab_education_level') : null;

  const rankCandidates = [
    settingsJobTitle,
    userDocGrade,
    base.userGrade,
    lsJobTitle,
    lsStatutory,
    lsGradeName,
    base.jobTitle,
  ];
  const resolvedRank = rankCandidates.find((r) => !isGenericRolePlaceholder(r)) || '';

  if (resolvedRank && typeof window !== 'undefined') {
    localStorage.setItem('algeria_lab_job_title', resolvedRank);
  }

  const resolvedEducationLevel =
    settingsCycle || userDocLevel || base.educationLevel || lsCycle || '';

  return {
    schoolName: settingsSchoolName || base.schoolName || 'المؤسسة التربوية',
    directorate: base.directorate || 'مديرية التربية',
    commune: base.commune,
    academicYear: base.academicYear || resolveActiveAcademicYear(settingsAcademicYear, settingsAcademicMode),
    fiscalYear: base.fiscalYear || resolveActiveFiscalYear(settingsFiscalYear, settingsFiscalMode),
    officerRank: resolvedRank,
    officerRankCandidates: rankCandidates,
    educationLevel: resolvedEducationLevel,
    schoolLogo: base.schoolLogo || settingsSchoolLogo,
  };
}

export function createGlasswarePrintPreviewData(params: {
  items: Partial<GlasswareItem>[];
  schoolInfo: GlasswareStockCardSchoolInfo;
  title?: string;
  includeCatalogImage?: boolean;
  customTemplateMap?: Record<string, GlasswareCatalogTemplate>;
}): PrintPreviewData {
  const { items, schoolInfo, title, includeCatalogImage, customTemplateMap } = params;
  const entries = resolveEntries(items, customTemplateMap);
  const { headers, rows } = buildGlasswareSummaryTable(entries);
  const defaultCardOptions: Partial<StockCardPrintOptions> = {
    accentTheme: 'ministry_green',
    showCatalogImage: includeCatalogImage !== false,
  };

  const initialHtml = renderGlasswareStockCardsHtml(entries, schoolInfo, {
    includeCatalogImage,
    cardOptions: defaultCardOptions,
  });

  return {
    title: title || `بطاقات مخزون الزجاجيات (${items.length} صنف)`,
    subtitle: `نموذج بطاقة مخزون الزجاجيات (Fiche de Stock) — ${schoolInfo.schoolName || 'المؤسسة'}`,
    type: 'cards',
    stockCardKind: 'glassware',
    defaultStockCardOptions: defaultCardOptions,
    customHtml: initialHtml,
    renderCustomHtml: (effectiveSettings, cardOptions) =>
      renderGlasswareStockCardsHtml(entries, schoolInfo, {
        includeCatalogImage,
        settings: effectiveSettings,
        cardOptions,
      }),
    headers,
    rows,
    suggestedPaperSize: 'a5',
    suggestedOrientation: 'portrait',
  };
}
