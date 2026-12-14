/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HashRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import React, { useEffect, useState, Suspense, useCallback } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { HelmetProvider } from 'react-helmet-async';
import { auth, authPersistenceReady, testFirestoreConnection } from './firebase';
import { getUserAiKeyStatus, resetCachedUserAiKeyStatus } from './services/userAiKeyService';
import {
  isAuthBootstrapReady,
  isAuthTransactionActive,
  subscribeAuthTransaction,
  syncActiveAuthStorageUid,
} from './utils/authSessionBootstrap';
import { waitForAuthStateReady } from './utils/authPersistence';

import { ROUTES } from './config/routes';
import ErrorBoundary from './components/ErrorBoundary';
import NotFound from './pages/NotFound';
import OfflineBanner from './components/OfflineBanner';
import ScrollToTop from './components/ScrollToTop';
import { ThemeProvider } from './context/ThemeContext';
import { FeedbackProvider } from './context/FeedbackContext';
import { SystemConfigProvider } from './context/SystemConfigContext';
import { PageAiProvider } from './context/PageAiContext';
import { PageActionsProvider } from './context/PageActionsContext';

const Login = React.lazy(() => import('./pages/Login'));
const Layout = React.lazy(() => import('./components/Layout'));
const FirebaseSetup = React.lazy(() => import('./components/FirebaseSetup'));
const GlobalAiCopilotDrawer = React.lazy(() => import('./components/ai/GlobalAiCopilotDrawer'));
const CameraInspectionModal = React.lazy(() => import('./components/ai/CameraInspectionModal'));
const StemTutorPanel = React.lazy(() => import('./components/ai/StemTutorPanel'));
const AiProposalPreviewModal = React.lazy(() => import('./components/ai/AiProposalPreviewModal'));
const ArLabScannerModal = React.lazy(() => import('./components/ai/ArLabScannerModal'));

// Lazy-loaded pages
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const DashboardOverview = React.lazy(() => import('./pages/DashboardOverview'));
const DashboardLabHealth = React.lazy(() => import('./pages/DashboardLabHealth'));
const DashboardTeacherActivity = React.lazy(() => import('./pages/DashboardTeacherActivity'));
const InventoryAuditTrail = React.lazy(() => import('./pages/InventoryAuditTrail'));
const InventoryReorder = React.lazy(() => import('./pages/InventoryReorder'));
const DocumentLibrary = React.lazy(() => import('./pages/DocumentLibrary'));
const Chemicals = React.lazy(() => import('./pages/Chemicals'));
const Equipment = React.lazy(() => import('./pages/Equipment'));
const Safety = React.lazy(() => import('./pages/Safety'));
const Reports = React.lazy(() => import('./pages/Reports'));
const Archive = React.lazy(() => import('./pages/Archive'));
const Teachers = React.lazy(() => import('./pages/Teachers'));
const DailyReport = React.lazy(() => import('./pages/DailyReport'));
const Settings = React.lazy(() => import('./pages/Settings'));
const InventoryDashboard = React.lazy(() => import('./pages/InventoryDashboard'));
const Maintenance = React.lazy(() => import('./pages/Maintenance'));
const PedagogicalDashboard = React.lazy(() => import('./pages/PedagogicalDashboard'));
const SafetyDashboard = React.lazy(() => import('./pages/SafetyDashboard'));
const ScientificDashboard = React.lazy(() => import('./pages/ScientificDashboard'));
const ManagementDashboard = React.lazy(() => import('./pages/ManagementDashboard'));
const ImportantLinks = React.lazy(() => import('./pages/ImportantLinks'));
const SchoolCalendar = React.lazy(() => import('./pages/SchoolCalendar'));
const OfficialBulletin = React.lazy(() => import('./pages/OfficialBulletin'));
const EducationDirectorates = React.lazy(() => import('./pages/EducationDirectorates'));
const ProfessionalExams = React.lazy(() => import('./pages/ProfessionalExams'));
const PrivacyPolicy = React.lazy(() => import('./pages/PrivacyPolicy'));
const DataDeletion = React.lazy(() => import('./pages/DataDeletion'));
const TermsOfService = React.lazy(() => import('./pages/TermsOfService'));
const TechInventory = React.lazy(() => import('./pages/TechInventory'));
const GlasswareBreakage = React.lazy(() => import('./pages/GlasswareBreakage'));
const GlasswareStore = React.lazy(() => import('./pages/GlasswareStore'));
const SmartForms = React.lazy(() => import('./pages/SmartForms'));
const ChemicalWaste = React.lazy(() => import('./pages/ChemicalWaste'));
const EducationalMap = React.lazy(() => import('./pages/EducationalMap'));
const ConsumablesSDS = React.lazy(() => import('./pages/ConsumablesSDS'));
const BackupCenter = React.lazy(() => import('./pages/BackupCenter'));
const DatabaseManagement = React.lazy(() => import('./pages/DatabaseManagement'));
const Timetable = React.lazy(() => import('./pages/Timetable'));
const LabSchedule = React.lazy(() => import('./pages/LabSchedule'));
const LabExperiments = React.lazy(() => import('./pages/LabExperiments'));
const LabAssistant = React.lazy(() => import('./pages/LabAssistant'));
const PedagogicalTracking = React.lazy(() => import('./pages/PedagogicalTracking'));
const FollowUpRegistry = React.lazy(() => import('./pages/FollowUpRegistry'));
const Sync = React.lazy(() => import('./pages/Sync'));
const ActivityRequest = React.lazy(() => import('./pages/ActivityRequest'));
const LoanRequest = React.lazy(() => import('./pages/LoanRequest'));
const EquipmentScrapping = React.lazy(() => import('./pages/EquipmentScrapping'));
const InventoryCardsRegistry = React.lazy(() => import('./pages/InventoryCardsRegistry'));
const OfficialRegistries = React.lazy(() => import('./pages/OfficialRegistries'));
const QRPrintCenter = React.lazy(() => import('./pages/QRPrintCenter'));
const StudentGroups = React.lazy(() => import('./pages/StudentGroups'));
const BudgetPurchases = React.lazy(() => import('./pages/BudgetPurchases'));
const ChemicalStorage = React.lazy(() => import('./pages/ChemicalStorage'));
const SchoolLegislation = React.lazy(() => import('./pages/SchoolLegislation'));
const SafetyGuide = React.lazy(() => import('./pages/SafetyGuide'));
const LabCalculators = React.lazy(() => import('./pages/LabCalculators'));
const AdministrativeDocuments = React.lazy(() => import('./pages/AdministrativeDocuments'));
import { SchoolProvider, useSchool } from './context/SchoolContext';
import { UserRoleProvider, useUserRole } from './context/UserRoleContext';
import { PrintSettingsProvider } from './context/PrintSettingsContext';
import { PdfPreviewProvider } from './context/PdfPreviewContext';
const PrintPreviewModal = React.lazy(() => import('./components/PrintPreviewModal'));
const PrintSettingsModal = React.lazy(() => import('./components/PrintSettingsModal'));
const PdfReviewModal = React.lazy(() => import('./components/PdfReviewModal'));
const Diagnostic = React.lazy(() => import('./pages/Diagnostic'));
const DesignSystem = React.lazy(() => import('./pages/DesignSystem'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const Support = React.lazy(() => import('./pages/Support'));
const TeacherPortal = React.lazy(() => import('./pages/TeacherPortal'));
const CensorPortal = React.lazy(() => import('./pages/CensorPortal'));
const DirectorPortal = React.lazy(() => import('./pages/DirectorPortal'));
const EconomistPortal = React.lazy(() => import('./pages/EconomistPortal'));
const Signup = React.lazy(() => import('./pages/Signup'));

const PeriodicTable = React.lazy(() => import('./pages/PeriodicTable'));
const ChemistryTools = React.lazy(() => import('./pages/ChemistryTools'));
const Atom3D = React.lazy(() => import('./pages/Atom3D'));
const VirtualLab = React.lazy(() => import('./pages/VirtualLab'));
const WorksheetGenerator = React.lazy(() => import('./pages/WorksheetGenerator'));
const Exao = React.lazy(() => import('./pages/Exao'));
const PhysicsSimulations = React.lazy(() => import('./pages/PhysicsSimulations'));
const VirtualMicroscope = React.lazy(() => import('./pages/VirtualMicroscope'));
const ScientificCalculator = React.lazy(() => import('./pages/ScientificCalculator'));
const MolecularViewer = React.lazy(() => import('./pages/MolecularViewer'));
const Astronomy = React.lazy(() => import('./pages/Astronomy'));
const EarthSciences = React.lazy(() => import('./pages/EarthSciences'));
const Anatomy = React.lazy(() => import('./pages/Anatomy'));

function BootstrapLoadingScreen({ subtitle }: { subtitle?: string }) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
      <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
      <div className="text-lg font-black text-primary animate-pulse">جاري تهيئة النظام...</div>
      {subtitle ? <div className="text-xs text-on-surface/50">{subtitle}</div> : null}
    </div>
  );
}

function RoleBasedRedirect() {
  const { roleConfig } = useUserRole();
  return <Navigate to={roleConfig?.defaultPath || ROUTES.HOME} replace />;
}

interface AppRoutesProps {
  user: User | null;
  authReady: boolean;
  setupCompletedUid: string | null;
  onSetupComplete: () => void;
  connectionError: string | null;
  setConnectionError: (v: string | null) => void;
}

function AppRoutes({
  user,
  authReady,
  setupCompletedUid,
  onSetupComplete,
  connectionError,
  setConnectionError,
}: AppRoutesProps) {
  const { roleLoading, syncedUid } = useUserRole();
  const { loading: schoolLoading, loadedUid: schoolLoadedUid } = useSchool();
  const [authTransactionActive, setAuthTransactionActive] = useState<boolean>(() => isAuthTransactionActive());

  useEffect(() => {
    setAuthTransactionActive(isAuthTransactionActive());
    return subscribeAuthTransaction(setAuthTransactionActive);
  }, []);

  const userUid = user?.uid || null;
  const bootstrapReady = isAuthBootstrapReady({
    userUid,
    authTransactionActive,
    roleLoading,
    syncedUid,
    schoolLoading,
    schoolLoadedUid,
  });
  const setupReady = !userUid || setupCompletedUid === userUid;
  const isAuthenticatedReady = Boolean(userUid) && bootstrapReady && setupReady;

  return (
    <Router>
      <ScrollToTop />
      <PageAiProvider>
        <PageActionsProvider>
          <OfflineBanner />
          <Suspense fallback={null}>
            <PrintPreviewModal />
            <PrintSettingsModal />
            <PdfReviewModal />
            {user && <GlobalAiCopilotDrawer />}
            {user && <CameraInspectionModal />}
            {user && <StemTutorPanel />}
            {user && <AiProposalPreviewModal />}
            {user && <ArLabScannerModal />}
          </Suspense>
      {user && connectionError && (
        <div className="fixed bottom-4 end-4 z-[100] bg-error text-on-error px-6 py-4 rounded-2xl shadow-2xl flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300 max-w-sm w-[calc(100vw-2rem)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black">{connectionError}</span>
            <button onClick={() => setConnectionError(null)} className="opacity-50 hover:opacity-100">✕</button>
          </div>
          <Link 
            to={ROUTES.DIAGNOSTIC} 
            className="bg-white/20 hover:bg-white/30 transition-colors py-2 px-4 rounded-xl text-[10px] font-bold text-center flex items-center justify-center gap-2"
          >
            تشغيل أداة التشخيص
          </Link>
        </div>
      )}
      {user && bootstrapReady && !setupReady && (
        <Suspense fallback={null}>
          <FirebaseSetup onComplete={onSetupComplete} />
        </Suspense>
      )}

      <ErrorBoundary>
        <Suspense fallback={<BootstrapLoadingScreen subtitle="جاري تحميل الواجهة..." />}>
          <Routes>
            <Route
              path={ROUTES.LOGIN}
              element={
                isAuthenticatedReady ? (
                  <RoleBasedRedirect />
                ) : user && !authTransactionActive ? (
                  <BootstrapLoadingScreen subtitle="جاري استعادة الجلسة وتحديث البيانات..." />
                ) : (
                  <Login />
                )
              }
            />
            <Route
              path={ROUTES.SIGNUP}
              element={
                isAuthenticatedReady ? (
                  <RoleBasedRedirect />
                ) : user && !authTransactionActive ? (
                  <BootstrapLoadingScreen subtitle="جاري استعادة الجلسة وتحديث البيانات..." />
                ) : (
                  <Signup />
                )
              }
            />
            <Route path="/admin-setup" element={<Navigate to={ROUTES.ADMIN} replace />} />
            <Route path={ROUTES.PRIVACY_POLICY} element={<PrivacyPolicy />} />
            <Route path={ROUTES.DATA_DELETION} element={<DataDeletion />} />
            <Route path={ROUTES.TERMS_OF_SERVICE} element={<TermsOfService />} />
            <Route
              path={ROUTES.HOME}
              element={
                !authReady ? (
                  <BootstrapLoadingScreen subtitle="جاري التحقق من حالة الجلسة..." />
                ) : !user ? (
                  <Navigate to={ROUTES.LOGIN} replace />
                ) : isAuthenticatedReady ? (
                  <Layout key={user.uid} />
                ) : (
                  <BootstrapLoadingScreen subtitle="جاري مزامنة بيانات المؤسسة والرتبة الوظيفية..." />
                )
              }
            >
                <Route index element={<Dashboard />} />
                <Route path={ROUTES.DASHBOARD_OVERVIEW.substring(1)} element={<DashboardOverview />} />
                <Route path={ROUTES.DASHBOARD_LAB_HEALTH.substring(1)} element={<DashboardLabHealth />} />
                <Route path={ROUTES.DASHBOARD_TEACHER_ACTIVITY.substring(1)} element={<DashboardTeacherActivity />} />
                <Route path={ROUTES.INVENTORY_AUDIT_TRAIL.substring(1)} element={<InventoryAuditTrail />} />
                <Route path={ROUTES.INVENTORY_REORDER.substring(1)} element={<InventoryReorder />} />
                  {/* Role Portals */}
                  <Route path={ROUTES.TEACHER_PORTAL.substring(1)} element={<TeacherPortal />} />
                  <Route path={ROUTES.CENSOR_PORTAL.substring(1)} element={<CensorPortal />} />
                  <Route path={ROUTES.DIRECTOR_PORTAL.substring(1)} element={<DirectorPortal />} />
                  <Route path={ROUTES.ECONOMIST_PORTAL.substring(1)} element={<EconomistPortal />} />

                  <Route path={ROUTES.ADMIN.substring(1)} element={<AdminDashboard />} />
                  <Route path={ROUTES.SUPPORT.substring(1)} element={<Support />} />
                  <Route path={ROUTES.DOCUMENT_LIBRARY.substring(1)} element={<DocumentLibrary />} />
                <Route path={ROUTES.INVENTORY_DASHBOARD.substring(1)} element={<InventoryDashboard />} />
                <Route path={ROUTES.PEDAGOGICAL_DASHBOARD.substring(1)} element={<PedagogicalDashboard />} />
                <Route path={ROUTES.SAFETY_HUB.substring(1)} element={<SafetyDashboard />} />
                <Route path={ROUTES.SCIENTIFIC_HUB.substring(1)} element={<ScientificDashboard />} />
                <Route path={ROUTES.SETTINGS_HUB.substring(1)} element={<ManagementDashboard />} />
                <Route path={ROUTES.IMPORTANT_LINKS.substring(1)} element={<ImportantLinks />} />
                <Route path={ROUTES.SCHOOL_CALENDAR.substring(1)} element={<SchoolCalendar />} />
                <Route path={ROUTES.OFFICIAL_BULLETIN.substring(1)} element={<OfficialBulletin />} />
                <Route path={ROUTES.EDUCATION_DIRECTORATES.substring(1)} element={<EducationDirectorates />} />
                <Route path={ROUTES.MAINTENANCE.substring(1)} element={<Maintenance />} />
                <Route path={ROUTES.CHEMICALS.substring(1)} element={<Chemicals />} />
                <Route path={ROUTES.EQUIPMENT.substring(1)} element={<Equipment />} />
                <Route path={ROUTES.INVENTORY_CARDS.substring(1)} element={<InventoryCardsRegistry />} />
                <Route path={ROUTES.OFFICIAL_REGISTRIES.substring(1)} element={<OfficialRegistries />} />
                <Route path={ROUTES.TECH_INVENTORY.substring(1)} element={<TechInventory />} />
                <Route path={ROUTES.GLASSWARE_BREAKAGE.substring(1)} element={<GlasswareBreakage />} />
                <Route path={ROUTES.GLASSWARE_STORE.substring(1)} element={<GlasswareStore />} />
                <Route path={ROUTES.SMART_FORMS.substring(1)} element={<SmartForms />} />
                <Route path={ROUTES.CHEMICAL_WASTE.substring(1)} element={<ChemicalWaste />} />
                <Route path={ROUTES.CHEMICAL_STORAGE.substring(1)} element={<ChemicalStorage />} />
                <Route path={ROUTES.SCHOOL_LEGISLATION.substring(1)} element={<SchoolLegislation />} />
                <Route path={ROUTES.SAFETY_GUIDE.substring(1)} element={<SafetyGuide />} />
                <Route path={ROUTES.CALCULATORS.substring(1)} element={<LabCalculators />} />
                <Route path={ROUTES.EDUCATIONAL_MAP.substring(1)} element={<EducationalMap />} />
                <Route path={ROUTES.CONSUMABLES_SDS.substring(1)} element={<ConsumablesSDS />} />
                <Route path={ROUTES.BACKUP_CENTER.substring(1)} element={<BackupCenter />} />
                <Route path={ROUTES.ADMIN_TEMPLATES.substring(1)} element={<AdministrativeDocuments />} />
                <Route path={ROUTES.BUDGET_PURCHASES.substring(1)} element={<BudgetPurchases />} />
                <Route path={ROUTES.DATABASE_MANAGEMENT.substring(1)} element={<DatabaseManagement />} />
                <Route path={ROUTES.QR_PRINT_CENTER.substring(1)} element={<QRPrintCenter />} />
                <Route path={ROUTES.STUDENT_GROUPS.substring(1)} element={<StudentGroups />} />
                <Route path={ROUTES.TIMETABLE.substring(1)} element={<Timetable />} />
                <Route path={ROUTES.LAB_SCHEDULE.substring(1)} element={<LabSchedule />} />
                <Route path={ROUTES.LAB_EXPERIMENTS.substring(1)} element={<LabExperiments />} />
                <Route path={ROUTES.LAB_ASSISTANT.substring(1)} element={<LabAssistant />} />
                <Route path={ROUTES.PEDAGOGICAL_TRACKING.substring(1)} element={<PedagogicalTracking />} />
                <Route path={ROUTES.FOLLOW_UP_REGISTRY.substring(1)} element={<FollowUpRegistry />} />
                <Route path={ROUTES.SYNC.substring(1)} element={<Sync />} />
                <Route path={ROUTES.ACTIVITY_REQUEST.substring(1)} element={<ActivityRequest />} />
                <Route path={ROUTES.LOAN_REQUEST.substring(1)} element={<LoanRequest />} />
                <Route path={ROUTES.SCRAPPING.substring(1)} element={<EquipmentScrapping />} />
                <Route path={ROUTES.SAFETY.substring(1)} element={<Safety />} />
                <Route path={ROUTES.REPORTS.substring(1)} element={<Reports />} />
                <Route path={ROUTES.ARCHIVE.substring(1)} element={<Archive />} />
                <Route path={ROUTES.TEACHERS.substring(1)} element={<Teachers />} />
                <Route path={ROUTES.DAILY_REPORT.substring(1)} element={<DailyReport />} />
                <Route path={ROUTES.PROFESSIONAL_EXAMS.substring(1)} element={<ProfessionalExams />} />
                <Route path={ROUTES.SETTINGS.substring(1)} element={<Settings />} />
                <Route path={ROUTES.DESIGN_SYSTEM.substring(1)} element={<DesignSystem />} />
                <Route path={ROUTES.DIAGNOSTIC.substring(1)} element={<Diagnostic />} />
                {/* Catch-all 404 route for authenticated users */}
                <Route path={ROUTES.PERIODIC_TABLE.substring(1)} element={<PeriodicTable />} />
                <Route path={ROUTES.CHEMISTRY_TOOLS.substring(1)} element={<ChemistryTools />} />
                <Route path={ROUTES.ATOM_3D.substring(1)} element={<Atom3D />} />
                <Route path={ROUTES.VIRTUAL_LAB.substring(1)} element={<VirtualLab />} />
                <Route path={ROUTES.WORKSHEET_GENERATOR.substring(1)} element={<WorksheetGenerator />} />
                <Route path={ROUTES.EXAO.substring(1)} element={<Exao />} />
                <Route path={ROUTES.PHYSICS_SIMULATIONS.substring(1)} element={<PhysicsSimulations />} />
                <Route path={ROUTES.VIRTUAL_MICROSCOPE.substring(1)} element={<VirtualMicroscope />} />
                <Route path={ROUTES.SCIENTIFIC_CALCULATOR.substring(1)} element={<ScientificCalculator />} />
                <Route path={ROUTES.MOLECULAR_VIEWER.substring(1)} element={<MolecularViewer />} />
                <Route path={ROUTES.ASTRONOMY.substring(1)} element={<Astronomy />} />
                <Route path={ROUTES.EARTH_SCIENCES.substring(1)} element={<EarthSciences />} />
                <Route path={ROUTES.ANATOMY.substring(1)} element={<Anatomy />} />
                <Route path="*" element={<Navigate to="/not-found" replace />} />
              </Route>
              {/* Catch-all 404 route matching the base path */}
              <Route path="/not-found" element={<NotFound />} />
              <Route path="*" element={<Navigate to="/not-found" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
        </PageActionsProvider>
      </PageAiProvider>
    </Router>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [setupCompletedUid, setSetupCompletedUid] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    let unsubscribe: (() => void) | null = null;
    let connTimer: ReturnType<typeof setTimeout> | null = null;

    const applyAuthState = (currentUser: User | null) => {
      if (!isActive) return;
      syncActiveAuthStorageUid(currentUser?.uid || null);
      setUser(currentUser);
      setConnectionError(null);
      if (connTimer) {
        clearTimeout(connTimer);
        connTimer = null;
      }

      if (!currentUser) {
        setSetupCompletedUid(null);
        resetCachedUserAiKeyStatus();
      } else {
        setSetupCompletedUid((prev) => (prev === currentUser.uid ? prev : null));
        getUserAiKeyStatus().catch((): null => null);
        const uidSnapshot = currentUser.uid;
        connTimer = setTimeout(() => {
          if (isActive && auth.currentUser?.uid === uidSnapshot) {
            testFirestoreConnection(2).then((ok) => {
              if (isActive && !ok && auth.currentUser?.uid === uidSnapshot) {
                setConnectionError('تنبيه: تعذر الاتصال بخادم Firestore. قد تكون البيانات غير محدثة أو النطاق (Domain) غير مضاف في الإعدادات.');
              }
            });
          }
        }, 500);
      }
      setLoading(false);
    };

    const initAuth = async () => {
      try {
        await authPersistenceReady;
        const settledUser = await waitForAuthStateReady(auth);
        if (!isActive) return;
        applyAuthState(settledUser);
      } catch {
        if (!isActive) return;
        applyAuthState(auth.currentUser ?? null);
      }

      if (!isActive) return;
      unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        applyAuthState(currentUser);
      });
    };

    void initAuth();

    return () => {
      isActive = false;
      if (connTimer) clearTimeout(connTimer);
      unsubscribe?.();
    };
  }, []);

  const handleSetupComplete = useCallback(() => {
    const uid = auth.currentUser?.uid || null;
    if (uid) {
      setSetupCompletedUid(uid);
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-primary rounded-2xl"></div>
          <div className="h-4 w-32 bg-primary/20 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <HelmetProvider>
      <ErrorBoundary>
        <ThemeProvider>
          <FeedbackProvider>
            <SystemConfigProvider>
              <SchoolProvider>
                <UserRoleProvider>
                  <PrintSettingsProvider>
                    <PdfPreviewProvider>
                      <AppRoutes
                        user={user}
                        authReady={!loading}
                        setupCompletedUid={setupCompletedUid}
                        onSetupComplete={handleSetupComplete}
                        connectionError={connectionError}
                        setConnectionError={setConnectionError}
                      />
                    </PdfPreviewProvider>
                  </PrintSettingsProvider>
                </UserRoleProvider>
              </SchoolProvider>
            </SystemConfigProvider>
          </FeedbackProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </HelmetProvider>
  );
}


