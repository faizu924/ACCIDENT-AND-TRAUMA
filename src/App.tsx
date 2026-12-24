import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from './components/Navbar';
import {
  INITIAL_ADMISSIONS,
  INITIAL_BED_AREAS,
  INITIAL_EMERGENCY_SURGERIES,
  INITIAL_ER_QUEUE,
  INITIAL_INVESTIGATIONS,
  INITIAL_PATIENTS,
  INITIAL_PROCEDURES_SCHEDULE,
} from './data/mockData';
import { AdmissionsPage } from './pages/AdmissionsPage';
import { DashboardPage } from './pages/DashboardPage';
import { ERTriagePage } from './pages/ERTriagePage';
import { InvestigationsPage } from './pages/InvestigationsPage';
import { PatientEMRPage } from './pages/PatientEMRPage';
import { PatientsPage } from './pages/PatientsPage';
import { ProceduresPage } from './pages/ProceduresPage';
import { ReportsPage } from './pages/ReportsPage';
import type {
  AdmissionRecord,
  EmergencySurgeryItem,
  ERQueueItem,
  InvestigationOrder,
  NavPage,
  PatientRecord,
} from './types/hospital';

const PAGE_LABELS: Record<NavPage, string> = {
  dashboard: 'Back to Dashboard',
  'er-triage': 'Back to ER / Triage',
  patients: 'Back to Patients',
  investigations: 'Back to Investigations',
  procedures: 'Back to Procedures & Surgery',
  admissions: 'Back to Admissions',
  reports: 'Back to Reports',
};

const VALID_PAGES: NavPage[] = [
  'dashboard',
  'er-triage',
  'patients',
  'investigations',
  'procedures',
  'admissions',
  'reports',
];

function parseRoute(pathname: string): { page: NavPage; emrId: string | null } {
  const clean = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!clean) return { page: 'dashboard', emrId: null };
  if (clean.startsWith('emr/')) {
    const id = clean.slice(4);
    return { page: 'patients', emrId: id || null };
  }
  if ((VALID_PAGES as string[]).includes(clean)) {
    return { page: clean as NavPage, emrId: null };
  }
  return { page: 'dashboard', emrId: null };
}

export function App() {
  const [activePage, setActivePage] = useState<NavPage>(() => {
    return parseRoute(window.location.pathname).page;
  });
  const [selectedEmrPatient, setSelectedEmrPatient] = useState<PatientRecord | null>(() => {
    const { emrId } = parseRoute(window.location.pathname);
    if (!emrId) return null;
    return INITIAL_PATIENTS.find((p) => p.id.toLowerCase() === emrId.toLowerCase()) ?? null;
  });

  const [erQueue, setErQueue] = useState<ERQueueItem[]>(INITIAL_ER_QUEUE);
  const [patients, setPatients] = useState<PatientRecord[]>(INITIAL_PATIENTS);
  const [investigations, setInvestigations] =
    useState<InvestigationOrder[]>(INITIAL_INVESTIGATIONS);
  const [procedures, setProcedures] = useState<EmergencySurgeryItem[]>(INITIAL_PROCEDURES_SCHEDULE);
  const [admissions, setAdmissions] = useState<AdmissionRecord[]>(INITIAL_ADMISSIONS);

  // Normalize root "/" to "/dashboard" and handle browser Back/Forward
  useEffect(() => {
    if (window.location.pathname === '/' || window.location.pathname === '') {
      window.history.replaceState(null, '', '/dashboard');
    }

    const onPopState = () => {
      const { page, emrId } = parseRoute(window.location.pathname);
      setActivePage(page);
      if (emrId) {
        const match =
          patients.find((p) => p.id.toLowerCase() === emrId.toLowerCase()) ??
          INITIAL_PATIENTS[0];
        setSelectedEmrPatient(match);
      } else {
        setSelectedEmrPatient(null);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [patients]);

  const handleNavigate = (page: NavPage) => {
    setSelectedEmrPatient(null);
    setActivePage(page);
    const targetPath = `/${page}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPatientEMR = (nameOrId: string, fallback?: Partial<PatientRecord>) => {
    const needle = nameOrId.trim().toLowerCase();
    const firstWord = needle.split(' ')[0];
    const found =
      patients.find((p) => p.id.toLowerCase() === needle || p.name.toLowerCase() === needle) ??
      patients.find((p) => p.name.toLowerCase().startsWith(firstWord));

    const record: PatientRecord = found ?? {
      id: fallback?.id ?? 'BLH10499',
      name: fallback?.name ?? nameOrId,
      age: fallback?.age ?? 32,
      sex: fallback?.sex ?? 'M',
      department: fallback?.department ?? 'Trauma Care',
      visitType: fallback?.visitType ?? 'ER',
      status: fallback?.status ?? 'In Treatment',
      lastVisit: fallback?.lastVisit ?? 'Today, 10:45 AM',
      phone: fallback?.phone ?? '+91 98765 43210',
      bloodGroup: fallback?.bloodGroup ?? 'O+',
      allergies: fallback?.allergies ?? 'None known',
      attendingDoctor: fallback?.attendingDoctor ?? 'Dr. Vivek Nair',
      chiefComplaint:
        fallback?.chiefComplaint ?? 'Acute trauma evaluation and stabilization in progress.',
    };

    setSelectedEmrPatient(record);
    window.history.pushState(null, '', `/emr/${record.id.toLowerCase()}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseEMR = () => {
    setSelectedEmrPatient(null);
    window.history.pushState(null, '', `/${activePage}`);
  };

  return (
    <div className="min-h-screen pb-20">
      <Navbar activePage={activePage} onNavigate={handleNavigate} />

      <main className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6">
        {selectedEmrPatient ? (
          <PatientEMRPage
            key={selectedEmrPatient.id}
            patient={selectedEmrPatient}
            backLabel={PAGE_LABELS[activePage]}
            onBack={handleCloseEMR}
          />
        ) : (
          <>
            {activePage !== 'dashboard' && (
              <div className="mb-3">
                <button
                  type="button"
                  onClick={() => handleNavigate('dashboard')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-slate-400" />
                  Back to Dashboard
                </button>
              </div>
            )}

            {activePage === 'dashboard' && (
              <DashboardPage
                erQueue={erQueue}
                bedAreas={INITIAL_BED_AREAS}
                surgeries={INITIAL_EMERGENCY_SURGERIES}
                onNavigate={handleNavigate}
                onOpenPatient={handleOpenPatientEMR}
              />
            )}

            {activePage === 'er-triage' && (
              <ERTriagePage
                erQueue={erQueue}
                onAddERPatient={(item) => setErQueue((prev) => [item, ...prev])}
                onNavigate={handleNavigate}
                onOpenPatient={handleOpenPatientEMR}
              />
            )}

            {activePage === 'patients' && (
              <PatientsPage
                patients={patients}
                onAddPatient={(p) => setPatients((prev) => [p, ...prev])}
                onOpenPatient={handleOpenPatientEMR}
              />
            )}

            {activePage === 'investigations' && (
              <InvestigationsPage
                orders={investigations}
                onAddOrder={(o) => setInvestigations((prev) => [o, ...prev])}
                onOpenPatient={handleOpenPatientEMR}
              />
            )}

            {activePage === 'procedures' && (
              <ProceduresPage
                procedures={procedures}
                onAddProcedure={(proc) => setProcedures((prev) => [proc, ...prev])}
                onOpenPatient={handleOpenPatientEMR}
              />
            )}

            {activePage === 'admissions' && (
              <AdmissionsPage
                admissions={admissions}
                onAddAdmission={(adm) => setAdmissions((prev) => [adm, ...prev])}
                onOpenPatient={handleOpenPatientEMR}
              />
            )}

            {activePage === 'reports' && <ReportsPage />}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
