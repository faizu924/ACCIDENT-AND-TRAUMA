import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  FlaskConical,
  Heart,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  Pill,
  Plus,
  Printer,
  Search,
  Send,
  ShieldAlert,
  Stethoscope,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { getPatientEMRProfile, type EmrAlertItem } from '../data/patientEmrData';
import { inferScanKind, ScanImageViewer, ScanSvgGraphic } from '../components/ScanImageViewer';
import { formatDayMonth, formatDotDate, formatShortDate } from '../utils/dateHelpers';
import type { PatientRecord } from '../types/hospital';

interface PatientEMRPageProps {
  patient: PatientRecord;
  backLabel: string;
  onBack: () => void;
}

type EmrModalType =
  | null
  | 'vitals'
  | 'lab'
  | 'prescription'
  | 'visit-summary'
  | 'alerts'
  | 'radiology'
  | 'consultation';

export const PatientEMRPage: React.FC<PatientEMRPageProps> = ({
  patient,
  backLabel,
  onBack,
}) => {
  const profile = useMemo(() => getPatientEMRProfile(patient), [patient]);
  const [activeModal, setActiveModal] = useState<EmrModalType>(null);

  // Today's Consultation Form Modal state (seeded from patient's own profile)
  const [consultBp, setConsultBp] = useState(profile.bp);
  const [consultWeight, setConsultWeight] = useState(profile.weight);
  const [consultPulse, setConsultPulse] = useState(profile.pulse);
  const [consultSpo2, setConsultSpo2] = useState(profile.spo2);
  const [consultDiagnosis, setConsultDiagnosis] = useState(patient.chiefComplaint);
  const [consultMeds, setConsultMeds] = useState(
    profile.prescriptions.map((p) => ({
      drug: p.med,
      dose: p.dosage,
      freq: p.freq,
      duration: p.duration,
    }))
  );
  const [consultReferral, setConsultReferral] = useState(false);
  const [consultAdvice, setConsultAdvice] = useState(
    `Continue care under ${patient.attendingDoctor}; monitor clinical progress.`
  );
  const [consultNextVisit, setConsultNextVisit] = useState(
    `${profile.nextAppointment.date} • ${profile.nextAppointment.detail}`
  );
  const [consultLabChecks, setConsultLabChecks] = useState<Record<string, boolean>>({
    [profile.labParams[0]?.name ?? 'CBC']: true,
    [profile.labParams[1]?.name ?? 'Metabolic Panel']: true,
    'Blood Crossmatch': false,
  });
  const [consultRadChecks, setConsultRadChecks] = useState<Record<string, boolean>>({
    [profile.radiologyStudies[0]?.name ?? 'X-Ray']: true,
    'Ultrasound (FAST)': false,
  });
  const [consultVacChecks, setConsultVacChecks] = useState<Record<string, boolean>>({
    'Tetanus Toxoid (TT)': true,
    'DVT Prophylaxis': true,
    'IV Analgesia Cover': false,
  });
  const [consultSavedToast, setConsultSavedToast] = useState(false);

  // Radiology Modal state
  const [radPeriod, setRadPeriod] = useState<'Previous' | 'Present'>('Present');
  const [radFilter, setRadFilter] = useState<'All' | 'Abnormal' | 'Normal'>('All');
  const [activeScanIdx, setActiveScanIdx] = useState(0);

  // Vitals Modal state
  const [vitalsPeriod, setVitalsPeriod] = useState<'Previous' | 'Present'>('Present');
  const [vitalsFilter, setVitalsFilter] = useState<'All' | 'Abnormal' | 'Normal'>('All');

  // Lab Modal state
  const [labPeriod, setLabPeriod] = useState<'Previous' | 'Present'>('Present');
  const [labSearch, setLabSearch] = useState('');
  const [labFilter, setLabFilter] = useState<'All' | 'Abnormal' | 'Normal'>('All');

  // Prescription Modal state
  const [rxPeriod, setRxPeriod] = useState<'Previous' | 'Present'>('Present');

  // Alerts state (seeded per patient)
  const [alerts, setAlerts] = useState<EmrAlertItem[]>(profile.alerts);
  const [alertFilter, setAlertFilter] = useState<'All' | 'Critical' | 'Warning' | 'Info'>('All');
  const [newAlert, setNewAlert] = useState('');
  const [showAlertInput, setShowAlertInput] = useState(false);

  // Messenger state (seeded per patient)
  const [messages, setMessages] = useState<{ sender: string; text: string; time: string }[]>([
    profile.initialMessage,
  ]);
  const [msgInput, setMsgInput] = useState('');

  const allScanStudies = useMemo(() => {
    const base = [...profile.radiologyStudies];
    const extras = [
      {
        name: 'CT Scan – Head (Plain)',
        modality: '64-Slice CT',
        summary: 'No acute intracranial bleed',
        impression: 'Ventricular system & basal cisterns normal; no midline shift.',
        status: 'Normal' as const,
        flag: 'Normal',
        time: '10:32 AM',
      },
      {
        name: 'X-Ray – Chest (PA View)',
        modality: 'Digital X-Ray',
        summary: 'Clear lung fields',
        impression: 'No pneumothorax, hemothorax, or acute rib fracture.',
        status: 'Normal' as const,
        flag: 'Normal',
        time: '10:34 AM',
      },
      {
        name: 'MRI – Cervical Spine',
        modality: '1.5T MRI',
        summary: 'Alignment preserved',
        impression: 'No acute cord compression or ligamentous disruption.',
        status: 'Normal' as const,
        flag: 'Normal',
        time: '10:36 AM',
      },
      {
        name: 'Ultrasound – FAST (Trauma)',
        modality: 'Bedside USG',
        summary: 'Negative for free fluid',
        impression: 'No intraperitoneal or pericardial free fluid detected.',
        status: 'Normal' as const,
        flag: 'Normal',
        time: '10:38 AM',
      },
    ];
    for (const ex of extras) {
      if (base.length >= 5) break;
      if (!base.some((b) => b.name.toLowerCase().includes(ex.name.split(' ')[0].toLowerCase()))) {
        base.push(ex);
      }
    }
    return base.slice(0, 5);
  }, [profile.radiologyStudies]);

  const filteredRadiology = useMemo(() => {
    return allScanStudies.filter((r) => radFilter === 'All' || r.status === radFilter);
  }, [allScanStudies, radFilter]);

  const filteredVitals = useMemo(() => {
    return profile.vitalsParams.filter((v) => vitalsFilter === 'All' || v.status === vitalsFilter);
  }, [profile.vitalsParams, vitalsFilter]);

  const filteredLabs = useMemo(() => {
    const q = labSearch.trim().toLowerCase();
    return profile.labParams.filter((p) => {
      const mFilter = labFilter === 'All' || p.status === labFilter;
      const mSearch = !q || p.name.toLowerCase().includes(q);
      return mFilter && mSearch;
    });
  }, [profile.labParams, labFilter, labSearch]);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => alertFilter === 'All' || a.level === alertFilter);
  }, [alerts, alertFilter]);

  const handleAddAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlert.trim()) return;
    setAlerts((prev) => [
      {
        id: `al-${Date.now()}`,
        title: 'Custom Clinical Alert',
        level: 'Warning',
        badge: 'WARNING MONITOR',
        desc: newAlert.trim(),
        acknowledged: false,
      },
      ...prev,
    ]);
    setNewAlert('');
    setShowAlertInput(false);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      { sender: 'Dr. Rajesh (Trauma Lead)', text: msgInput.trim(), time: 'Just now' },
    ]);
    setMsgInput('');
  };

  const timelineSteps = [
    {
      date: '21 Dec 2026',
      title: 'ER Triage Intake',
      sub: 'Primary ABCDE survey',
      status: 'Completed',
      border: 'border-[#bae6fd]',
      pill: 'bg-[#dcfce7] text-[#15803d]',
      dot: 'bg-[#0ea5e9]',
      icon: User,
    },
    {
      date: '21 Dec 2026',
      title: 'Trauma Review',
      sub: 'Ortho & Neuro check',
      status: 'Completed',
      border: 'border-[#fecdd3]',
      pill: 'bg-[#ffe4e8] text-[#e11d48]',
      dot: 'bg-[#f43f5e]',
      icon: Heart,
    },
    {
      date: '21 Dec 2026',
      title: 'Lab Panel',
      sub: 'CBC, ABG, Crossmatch',
      status: 'Completed',
      border: 'border-[#ddd6fe]',
      pill: 'bg-[#f3e8ff] text-[#7e22ce]',
      dot: 'bg-[#8b5cf6]',
      icon: FlaskConical,
    },
    {
      date: '21 Dec 2026',
      title: 'Imaging Review',
      sub: 'X-Ray / CT findings',
      status: 'Reviewed',
      border: 'border-[#fde68a]',
      pill: 'bg-[#fef3c7] text-[#b45309]',
      dot: 'bg-[#f59e0b]',
      icon: FileText,
    },
    {
      date: '21 Dec 2026',
      title: 'Treatment Plan',
      sub: 'IV analgesia & splint',
      status: 'Active',
      border: 'border-[#bfdbfe]',
      pill: 'bg-[#e0f2fe] text-[#0284c7]',
      dot: 'bg-[#3b82f6]',
      icon: Pill,
    },
    {
      date: '24 Dec 2026',
      title: 'Next Follow-up',
      sub: 'Ward / Ortho review',
      status: 'Upcoming',
      border: 'border-[#bbf7d0]',
      pill: 'bg-[#dcfce7] text-[#15803d]',
      dot: 'bg-[#10b981]',
      icon: ImageIcon,
    },
  ];

  const acknowledgedCount = alerts.filter((a) => a.acknowledged).length;
  const criticalCount = alerts.filter((a) => a.level === 'Critical').length;
  const warningCount = alerts.filter((a) => a.level === 'Warning').length;
  const infoCount = alerts.filter((a) => a.level === 'Info').length;

  return (
    <div className="space-y-4">
      {/* Back Link */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-slate-400" />
          {backLabel}
        </button>
      </div>

      {/* Patient Header Banner */}
      <section className="soft-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-xl font-extrabold text-slate-700">
            {patient.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              {patient.name}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
              <span>
                {patient.age} yrs • {patient.sex === 'M' ? 'Male' : 'Female'}
              </span>
              <span>
                MRN <strong className="text-slate-800">{patient.id}</strong>
              </span>
              <span>
                Blood group <strong className="text-slate-800">{patient.bloodGroup}</strong>
              </span>
              <span className="font-semibold text-slate-700">{patient.phone}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#e0f2fe] px-3 py-1 text-xs font-bold text-[#0369a1]">
            {patient.department}
          </span>
          <span className="rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-bold text-[#15803d]">
            {patient.status}
          </span>
        </div>
      </section>

      {/* Main 3-Column EMR Grid */}
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        {/* Left Column: Vitals, Laboratory, Prescription */}
        <div className="flex flex-col gap-4 lg:col-span-3">
          {/* VITALS - TODAY (Clickable -> Opens Vitals Modal) */}
          <section
            onClick={() => setActiveModal('vitals')}
            className="soft-card cursor-pointer rounded-2xl p-4 transition hover:border-sky-200 hover:shadow-md"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-extrabold tracking-wider text-slate-700 uppercase">
                Vitals – Today
              </h2>
              <span className="text-[10px] font-bold text-sky-600">
                {formatDayMonth(0)} • Details →
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50/80 p-3">
              <div>
                <div className="text-[11px] font-medium text-slate-400">Blood pressure</div>
                <div className="mt-0.5 text-lg font-extrabold text-slate-900">{consultBp}</div>
                <div className="text-[10px] text-slate-400">mmHg</div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-400">Pulse</div>
                <div className="mt-0.5 text-lg font-extrabold text-slate-900">
                  {consultPulse} <span className="text-xs font-semibold text-slate-500">bpm</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-400">Weight</div>
                <div className="mt-0.5 text-sm font-extrabold text-slate-900">
                  {consultWeight} <span className="text-xs font-medium text-slate-500">kg</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-400">Temperature</div>
                <div className="mt-0.5 text-sm font-extrabold text-slate-900">{profile.temp}</div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-400">BMI</div>
                <div className="mt-0.5 text-sm font-extrabold text-slate-900">{profile.bmi}</div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-400">SpO2</div>
                <div className="mt-0.5 text-sm font-extrabold text-slate-900">
                  {consultSpo2} <span className="text-xs font-medium text-slate-500">%</span>
                </div>
              </div>
            </div>
          </section>

          {/* LABORATORY (Clickable -> Opens Laboratory Test Modal) */}
          <section
            onClick={() => setActiveModal('lab')}
            className="soft-card flex flex-1 cursor-pointer flex-col justify-between rounded-2xl p-4 transition hover:border-sky-200 hover:shadow-md"
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-extrabold tracking-wider text-slate-700 uppercase">
                  Laboratory
                </h2>
                <span className="text-[10px] font-bold text-sky-600">
                  View {profile.labParams.length} Params →
                </span>
              </div>
              <div className="space-y-3">
                {profile.labParams.slice(0, 2).map((lp, i) => (
                  <div key={lp.name}>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      {i === 0 ? (
                        <FlaskConical className="h-3.5 w-3.5 text-amber-500" />
                      ) : (
                        <Activity className="h-3.5 w-3.5 text-rose-500" />
                      )}
                      {lp.name}
                    </div>
                    <p className="mt-0.5 pl-5 text-[11px] text-slate-500">
                      {lp.value} {lp.unit} ({lp.flag}) • {lp.ref}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-[#effcf6] px-3 py-1.5 text-[11px]">
              <span className="font-semibold text-slate-600">Blood Group Crossmatch</span>
              <span className="font-bold text-[#15803d]">Ready</span>
            </div>
          </section>

          {/* PRESCRIPTION (Clickable -> Opens Prescription Modal) */}
          <section
            onClick={() => setActiveModal('prescription')}
            className="soft-card flex flex-1 cursor-pointer flex-col justify-between rounded-2xl p-4 transition hover:border-sky-200 hover:shadow-md"
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-extrabold tracking-wider text-slate-700 uppercase">
                  Prescription
                </h2>
                <span className="text-[10px] font-bold text-sky-600">View RX →</span>
              </div>
              <div className="space-y-3">
                {profile.prescriptions.slice(0, 3).map((rx, idx) => (
                  <div key={rx.sno}>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <Pill
                        className={`h-3.5 w-3.5 ${
                          idx === 0
                            ? 'text-amber-500'
                            : idx === 1
                              ? 'text-rose-500'
                              : 'text-emerald-500'
                        }`}
                      />
                      {rx.med}
                    </div>
                    <p className="mt-0.5 pl-5 text-[11px] text-slate-500">{rx.sub}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-1.5 text-[11px]">
              <span className="font-semibold text-slate-500">ER Pharmacy</span>
              <span className="font-bold text-sky-600">
                All {profile.prescriptions.length} Dispensed
              </span>
            </div>
          </section>
        </div>

        {/* Center Column */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          <section
            onClick={() => setActiveModal('consultation')}
            className="soft-card cursor-pointer rounded-2xl p-5 transition hover:border-sky-200 hover:shadow-md"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xs font-extrabold tracking-wider text-slate-700 uppercase">
                Today Consultation Form
              </h2>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveModal('consultation');
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-sky-500 px-3.5 py-1 text-[11px] font-bold text-white shadow-2xs transition hover:bg-sky-600"
              >
                <Mic className="h-3.5 w-3.5" />
                Today&apos;s Consultancy
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eff7ff] text-[#3b82f6]">
                  <User className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-slate-400">Patient</div>
                  <div className="truncate text-xs font-bold text-slate-900">{patient.name}</div>
                  <div className="truncate text-[10px] text-slate-400">UHID: {patient.id}</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#effcf6] text-[#10b981]">
                  <Stethoscope className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-slate-400">Doctor</div>
                  <div className="truncate text-xs font-bold text-slate-900">
                    {patient.attendingDoctor}
                  </div>
                  <div className="truncate text-[10px] text-slate-400">{patient.department}</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f6f2ff] text-[#8b5cf6]">
                  <Calendar className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-slate-400">Arrival / Slot</div>
                  <div className="truncate text-xs font-bold text-slate-900">
                    {patient.lastVisit}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fff9eb] text-[#d97706]">
                  <Activity className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-slate-400">Consultation Type</div>
                  <div className="truncate text-xs font-bold text-slate-900">Trauma Care</div>
                  <div className="truncate text-[10px] text-slate-400">{patient.visitType} Unit</div>
                </div>
              </div>
            </div>
          </section>

          <section className="soft-card rounded-2xl p-5">
            <div className="mb-3">
              <h2 className="text-xs font-extrabold tracking-wider text-slate-700 uppercase">
                Consultation Timeline
              </h2>
              <p className="text-[11px] text-slate-400">Your trauma care visiting history</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
              {timelineSteps.map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="flex flex-col items-center">
                    <div
                      className={`w-full rounded-xl border ${step.border} bg-white p-2.5 text-center`}
                    >
                      <div className="text-[10px] font-semibold text-sky-600">{step.date}</div>
                      <div className="mt-1 text-[11px] font-bold leading-tight text-slate-900">
                        {step.title}
                      </div>
                      <div className="mt-0.5 text-[10px] text-slate-400">{step.sub}</div>
                      <span
                        className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[9px] font-bold ${step.pill}`}
                      >
                        {step.status}
                      </span>
                    </div>
                    <div
                      className={`mt-2.5 flex h-7 w-7 items-center justify-center rounded-full ${step.dot} text-white shadow-xs`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
              <div className="rounded-xl bg-slate-50 p-2.5 text-center">
                <div className="text-sm font-extrabold text-slate-900">06</div>
                <div className="text-[10px] font-medium text-slate-500">Total Visits</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5 text-center">
                <div className="text-sm font-extrabold text-slate-900">04</div>
                <div className="text-[10px] font-medium text-slate-500">Trauma Reviews</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5 text-center">
                <div className="text-sm font-extrabold text-slate-900">02</div>
                <div className="text-[10px] font-medium text-slate-500">Lab Tests</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5 text-center">
                <div className="text-sm font-extrabold text-slate-900">01</div>
                <div className="text-[10px] font-medium text-slate-500">Report Reviewed</div>
              </div>
              <div className="col-span-2 flex items-center gap-2 rounded-xl bg-[#effcf6] p-2.5 sm:col-span-1">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10b981]" />
                <span className="text-[10px] font-semibold leading-tight text-[#15803d]">
                  With you at every step of recovery
                </span>
              </div>
            </div>
          </section>

          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            <section className="soft-card flex flex-col justify-between rounded-2xl p-4">
              <h2 className="mb-3 text-xs font-extrabold tracking-wider text-slate-700 uppercase">
                Next Appointment
              </h2>
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl bg-slate-50/80 p-5 text-center">
                <div className="text-xl font-extrabold text-slate-900">
                  {profile.nextAppointment.date}
                </div>
                <div className="mt-1 text-xs font-medium text-slate-500">
                  {profile.nextAppointment.detail}
                </div>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#dcfce7] px-3 py-1 text-[11px] font-bold text-[#15803d]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
                  {profile.nextAppointment.badge}
                </span>
              </div>
            </section>

            <section className="soft-card flex flex-col justify-between rounded-2xl p-4">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-xs font-extrabold tracking-wider text-slate-700 uppercase">
                  Messenger
                </h2>
                <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
              </div>

              <div className="max-h-36 flex-1 space-y-2 overflow-y-auto rounded-xl bg-slate-50/70 p-3 text-xs">
                {messages.map((m, idx) => (
                  <div key={idx} className="rounded-lg bg-white p-2 ring-1 ring-slate-100">
                    <div className="flex items-center justify-between text-[10px] font-bold text-sky-600">
                      <span>{m.sender}</span>
                      <span className="text-slate-400">{m.time}</span>
                    </div>
                    <p className="mt-0.5 text-slate-700">{m.text}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="mt-2.5 flex items-center gap-2">
                <input
                  type="text"
                  value={msgInput}
                  onChange={(e) => setMsgInput(e.target.value)}
                  placeholder="Message care team..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-1.5 text-xs focus:border-sky-300 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500 text-white hover:bg-sky-600"
                  aria-label="Send message"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </section>
          </div>
        </div>

        {/* Right Column: Higher Alerts, Visit Summary, Radiology */}
        <div className="flex flex-col gap-4 lg:col-span-3">
          {/* HIGHER ALERTS (Clickable -> Opens Higher Alerts Modal) */}
          <section
            onClick={() => setActiveModal('alerts')}
            className="soft-card flex flex-1 cursor-pointer flex-col justify-between rounded-2xl p-4 transition hover:border-sky-200 hover:shadow-md"
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-extrabold tracking-wider text-slate-700 uppercase">
                  Higher Alerts
                </h2>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveModal('alerts');
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-sky-500 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-sky-600"
                >
                  <Plus className="h-3 w-3" />
                  Add Alert
                </button>
              </div>

              <div className="space-y-2.5">
                {alerts.slice(0, 2).map((alert) => (
                  <div
                    key={alert.id}
                    className={`rounded-xl border p-3 text-xs ${
                      alert.level === 'Critical'
                        ? 'border-[#ffe3ea] bg-[#fff1f4]'
                        : 'border-[#fde68a] bg-[#fff9eb]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <Clock
                        className={`h-3.5 w-3.5 ${
                          alert.level === 'Critical' ? 'text-[#e11d48]' : 'text-amber-600'
                        }`}
                      />
                      {alert.title}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-600">
                      {alert.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-[11px]">
              <span className="font-semibold text-slate-500">
                Allergies: <strong className="text-slate-800">{patient.allergies}</strong>
              </span>
              <span className="rounded-full bg-[#ffe4e8] px-2 py-0.5 text-[10px] font-bold text-[#e11d48]">
                {alerts.length} Active
              </span>
            </div>
          </section>

          {/* VISIT SUMMARY (Clickable -> Opens Visit Summary Modal) */}
          <section
            onClick={() => setActiveModal('visit-summary')}
            className="soft-card flex flex-1 cursor-pointer flex-col justify-between rounded-2xl p-4 transition hover:border-sky-200 hover:shadow-md"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-extrabold tracking-wider text-slate-700 uppercase">
                  Visit Summary
                </h2>
                <span className="text-[10px] font-bold text-sky-600">Full Overview →</span>
              </div>
              <div className="rounded-xl bg-slate-50/80 p-3 text-xs leading-relaxed text-slate-700">
                {consultDiagnosis}
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-xl bg-[#effcf6] px-2.5 py-2">
                  <div className="text-[10px] font-medium text-slate-500">Airway / Breathing</div>
                  <div className="font-bold text-[#15803d]">Patent • Clear</div>
                </div>
                <div className="rounded-xl bg-[#eff7ff] px-2.5 py-2">
                  <div className="text-[10px] font-medium text-slate-500">GCS Score</div>
                  <div className="font-bold text-[#0369a1]">15 / 15 (Alert)</div>
                </div>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2 text-[11px] text-slate-600">
              <span className="font-semibold text-slate-500">Disposition:</span>{' '}
              <strong className="text-slate-800">{patient.department}</strong> ({patient.status})
            </div>
          </section>

          {/* RADIOLOGY (Clickable -> Opens Radiology Modal) */}
          <section
            onClick={() => setActiveModal('radiology')}
            className="soft-card flex flex-1 cursor-pointer flex-col justify-between rounded-2xl p-4 transition hover:border-sky-200 hover:shadow-md"
          >
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-extrabold tracking-wider text-slate-700 uppercase">
                  Radiology
                </h2>
                <span className="text-[10px] font-bold text-sky-600">
                  View {profile.radiologyStudies.length} Scans →
                </span>
              </div>
              {profile.radiologyStudies.slice(0, 2).map((rad) => (
                <div key={rad.name}>
                  <div className="font-bold text-slate-800">{rad.name}</div>
                  <p className="mt-1 leading-relaxed text-slate-500">
                    {rad.summary} — {rad.impression}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-[#eff7ff] px-3 py-2 text-[11px]">
              <span className="font-semibold text-slate-600">PACS Images Attached</span>
              <span className="font-bold text-sky-600">Verified 10:38 AM</span>
            </div>
          </section>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 0. VITALS MODAL                                                   */}
      {/* ================================================================= */}
      {activeModal === 'vitals' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                <span>Vitals – Today</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                  {patient.name.charAt(0)}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mb-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{patient.name}</div>
                    <div className="text-[11px] text-slate-500">
                      UHID: {patient.id} | {patient.sex === 'M' ? 'Male' : 'Female'} | {patient.age}{' '}
                      Years
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">Trauma Vitals Monitoring</div>
                    <div className="text-[11px] text-slate-500">{patient.department}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Recorded At</div>
                    <div className="text-xs font-bold text-slate-900">{formatShortDate()}</div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setVitalsPeriod('Previous')}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                      vitalsPeriod === 'Previous'
                        ? 'bg-sky-500 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200'
                    }`}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setVitalsPeriod('Present')}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                      vitalsPeriod === 'Present'
                        ? 'bg-sky-500 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200'
                    }`}
                  >
                    Present
                  </button>
                  <span className="ml-1 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                    <Activity className="h-3.5 w-3.5 text-sky-500" />
                    Compare
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { key: 'All', label: `All (${profile.vitalsParams.length})` },
                      {
                        key: 'Abnormal',
                        label: `Elevated (${profile.vitalsParams.filter((x) => x.status === 'Abnormal').length})`,
                      },
                      {
                        key: 'Normal',
                        label: `Normal (${profile.vitalsParams.filter((x) => x.status === 'Normal').length})`,
                      },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setVitalsFilter(f.key)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        vitalsFilter === f.key
                          ? 'bg-sky-500 text-white'
                          : 'bg-white text-slate-600 ring-1 ring-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {filteredVitals.map((v) => {
                const isAbn = v.status === 'Abnormal';
                return (
                  <div
                    key={v.name}
                    className={`rounded-xl border p-3.5 ${
                      isAbn ? 'border-[#fde68a] bg-[#fffbeb]' : 'border-slate-200/80 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-[11px] font-bold text-slate-700">{v.name}</span>
                      <span
                        className={`shrink-0 text-[10px] font-bold ${
                          isAbn ? 'text-amber-600' : 'text-emerald-600'
                        }`}
                      >
                        {v.flag}
                      </span>
                    </div>
                    <div
                      className={`mt-2 text-xl font-extrabold ${
                        isAbn ? 'text-amber-700' : 'text-slate-900'
                      }`}
                    >
                      {vitalsPeriod === 'Previous' ? v.prevValue : v.value}
                    </div>
                    <div className="text-[10px] font-medium text-slate-400">{v.unit}</div>
                    <div className="mt-1 text-[10px] text-slate-400">{v.ref}</div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-[11px] text-slate-400">
                Continuous trauma vitals monitoring • {vitalsPeriod} reading
              </span>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-sky-600"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 1. LABORATORY TEST MODAL                                          */}
      {/* ================================================================= */}
      {activeModal === 'lab' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                <span>Laboratory Test</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                  {patient.name.charAt(0)}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Patient & Report Summary Strip */}
            <div className="mb-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{patient.name}</div>
                    <div className="text-[11px] text-slate-500">
                      UHID: {patient.id} | {patient.sex === 'M' ? 'Male' : 'Female'} | {patient.age}{' '}
                      Years
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-50 text-rose-500">
                    <FlaskConical className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      {profile.labPanelTitle}
                    </div>
                    <div className="text-[11px] text-slate-500">Blood (EDTA)</div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Report Date</div>
                    <div className="text-xs font-bold text-slate-900">{formatShortDate()}</div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLabPeriod('Previous')}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                    labPeriod === 'Previous'
                      ? 'bg-sky-500 text-white'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200'
                  }`}
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setLabPeriod('Present')}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                    labPeriod === 'Present'
                      ? 'bg-sky-500 text-white'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200'
                  }`}
                >
                  Present
                </button>
                <span className="ml-1 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                  <Activity className="h-3.5 w-3.5 text-sky-500" />
                  Compare
                </span>
              </div>
            </div>

            {/* Test Parameters Toolbar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <FlaskConical className="h-4 w-4 text-sky-500" />
                <span>Test Parameters</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-sky-500 px-3 py-1.5 text-[11px] font-bold text-white">
                  {labPeriod} Report
                </span>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={labSearch}
                    onChange={(e) => setLabSearch(e.target.value)}
                    placeholder="Search parameters..."
                    className="rounded-lg border border-slate-200 py-1.5 pr-3 pl-8 text-xs focus:border-sky-400 focus:outline-none"
                  />
                </div>
                {(
                  [
                    { key: 'All', label: `All (${profile.labParams.length})` },
                    {
                      key: 'Abnormal',
                      label: `Abnormal (${profile.labParams.filter((x) => x.status === 'Abnormal').length})`,
                    },
                    {
                      key: 'Normal',
                      label: `Normal (${profile.labParams.filter((x) => x.status === 'Normal').length})`,
                    },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setLabFilter(f.key)}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                      labFilter === f.key
                        ? 'bg-sky-500 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Parameters Grid */}
            <div className="grid max-h-72 grid-cols-2 gap-2.5 overflow-y-auto sm:grid-cols-3 lg:grid-cols-6">
              {filteredLabs.map((p) => {
                const isAbn = p.status === 'Abnormal';
                return (
                  <div
                    key={p.name}
                    className={`rounded-xl border p-3 ${
                      isAbn ? 'border-[#fecdd3] bg-[#fff5f6]' : 'border-slate-200/80 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-[11px] font-bold text-slate-700">{p.name}</span>
                      <span
                        className={`shrink-0 text-[10px] font-bold ${
                          isAbn ? 'text-[#e11d48]' : 'text-emerald-600'
                        }`}
                      >
                        {p.flag}
                      </span>
                    </div>
                    <div
                      className={`mt-2 text-lg font-extrabold ${
                        isAbn ? 'text-[#e11d48]' : 'text-slate-900'
                      }`}
                    >
                      {labPeriod === 'Previous' ? p.prevValue : p.value}
                    </div>
                    <div className="text-[10px] font-medium text-slate-400">{p.unit}</div>
                    <div className="mt-1 text-[10px] text-slate-400">{p.ref}</div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-[11px] text-slate-400">Laboratory test parameters</span>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-sky-600"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 2. PRESCRIPTION MODAL                                             */}
      {/* ================================================================= */}
      {activeModal === 'prescription' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                  <Pill className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900">BloomLife Hospital</div>
                  <div className="text-xs font-semibold text-sky-600">Prescription</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRxPeriod('Previous')}
                  className={`rounded-lg px-3 py-1 text-xs font-bold ${
                    rxPeriod === 'Previous'
                      ? 'bg-sky-500 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setRxPeriod('Present')}
                  className={`rounded-lg px-3 py-1 text-xs font-bold ${
                    rxPeriod === 'Present'
                      ? 'bg-sky-500 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Present
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="ml-1 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50/80 p-3 text-xs sm:grid-cols-4">
              <div>
                <div className="text-[10px] text-slate-400">Patient</div>
                <div className="font-bold text-slate-900">{patient.name}</div>
                <div className="text-[10px] text-slate-500">UHID: {patient.id}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Prescription Date</div>
                <div className="font-bold text-slate-900">{formatDotDate()}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Prescribed By</div>
                <div className="font-bold text-slate-900">{patient.attendingDoctor}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Prescription ID</div>
                <div className="font-bold text-slate-900">{profile.rxId}</div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-100">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-sky-500 text-[11px] font-bold text-white">
                    <th className="px-3 py-2.5">S.No</th>
                    <th className="px-3 py-2.5">Medicine / Supplement</th>
                    <th className="px-3 py-2.5">Dosage</th>
                    <th className="px-3 py-2.5">Frequency</th>
                    <th className="px-3 py-2.5">Duration</th>
                    <th className="px-3 py-2.5">Instructions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {profile.prescriptions.map((item) => (
                    <tr key={item.sno}>
                      <td className="px-3 py-3 font-semibold text-slate-500">{item.sno}</td>
                      <td className="px-3 py-3">
                        <div className="font-bold text-slate-900">{item.med}</div>
                        <div className="text-[10px] text-slate-400">{item.sub}</div>
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-700">{item.dosage}</td>
                      <td className="px-3 py-3">
                        <div className="font-bold text-slate-800">{item.freq}</div>
                        <div className="text-[10px] text-slate-400">{item.freqSub}</div>
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-700">{item.duration}</td>
                      <td className="px-3 py-3 text-slate-600">{item.instructions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs text-slate-600">
              <div className="mb-1 flex items-center gap-1.5 font-bold text-slate-800">
                <FileText className="h-3.5 w-3.5 text-sky-600" />
                Advice / Notes
              </div>
              <ul className="list-disc space-y-0.5 pl-5 text-[11px]">
                <li>Follow the IV/oral analgesia schedule strictly as prescribed.</li>
                <li>Monitor for any rash, respiratory distress, or increased limb swelling.</li>
                <li>Report immediately to {patient.attendingDoctor} if pain escalates.</li>
              </ul>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-bold text-slate-600"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-sky-600"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Prescription
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 3. VISIT SUMMARY MODAL                                            */}
      {/* ================================================================= */}
      {activeModal === 'visit-summary' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <ClipboardList className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900">Visit Summary</div>
                  <div className="text-[11px] text-slate-400">Patient consultation overview</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50/80 p-3 text-xs sm:grid-cols-4">
              <div>
                <div className="text-[10px] text-slate-400">Visit Date</div>
                <div className="font-bold text-slate-900">{formatDotDate()}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Visit Type</div>
                <div className="font-bold text-slate-900">{patient.visitType} Trauma Care</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Attending Doctor</div>
                <div className="font-bold text-slate-900">{patient.attendingDoctor}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Department</div>
                <div className="font-bold text-slate-900">{patient.department}</div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 p-4">
              <div className="mb-3 flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <ClipboardList className="h-3.5 w-3.5 text-sky-600" />
                Visit Summary
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {profile.visitEvents.map((row) => (
                  <div key={row.title} className="flex items-start justify-between gap-3 py-2.5">
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                        <Stethoscope className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{row.title}</div>
                        <div className="text-[11px] text-slate-500">{row.desc}</div>
                      </div>
                    </div>
                    <span className="shrink-0 text-[10px] font-medium text-slate-400">
                      {row.date}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs">
              <div className="mb-1 flex items-center gap-1.5 font-bold text-slate-800">
                <Heart className="h-3.5 w-3.5 text-emerald-500" />
                Clinical Context
              </div>
              <p className="text-[11px] leading-relaxed text-slate-600">
                <strong>Primary Complaint:</strong> {patient.chiefComplaint} •{' '}
                <strong>Vitals:</strong> BP 118/76 mmHg, HR 84 bpm, SpO2 98%. Next scheduled review
                on <strong>24 Dec 2026</strong>.
              </p>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-600"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Summary
              </button>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-sky-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 4. HIGHER ALERTS MODAL                                            */}
      {/* ================================================================= */}
      {activeModal === 'alerts' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900">Higher Alerts</div>
                  <div className="text-[11px] text-slate-400">
                    Trauma red-flag warnings, precautions &amp; active clinical escalations
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAlertInput((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full bg-sky-500 px-3 py-1 text-xs font-bold text-white hover:bg-sky-600"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Alert
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {showAlertInput && (
              <form onSubmit={handleAddAlert} className="mb-3 flex gap-2">
                <input
                  type="text"
                  value={newAlert}
                  onChange={(e) => setNewAlert(e.target.value)}
                  placeholder="Enter new trauma clinical alert..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-sky-500 px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  Save
                </button>
              </form>
            )}

            <div className="mb-3 grid grid-cols-2 gap-3 rounded-xl bg-slate-50/80 p-3 text-xs sm:grid-cols-4">
              <div>
                <div className="text-[10px] text-slate-400">Patient</div>
                <div className="font-bold text-slate-900">{patient.name}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Department</div>
                <div className="font-bold text-slate-900">{patient.department}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Critical Flags</div>
                <div className="font-bold text-[#e11d48]">{criticalCount} Critical</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Reviewed</div>
                <div className="font-bold text-emerald-600">
                  {acknowledgedCount} / {alerts.length} Acknowledged
                </div>
              </div>
            </div>

            <div className="mb-3 flex flex-wrap gap-2">
              {(
                [
                  { key: 'All', label: `All (${alerts.length})` },
                  { key: 'Critical', label: `Critical (${criticalCount})` },
                  { key: 'Warning', label: `Warning (${warningCount})` },
                  { key: 'Info', label: `Info (${infoCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setAlertFilter(tab.key)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    alertFilter === tab.key
                      ? 'bg-sky-500 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {filteredAlerts.map((a) => {
                const style =
                  a.level === 'Critical'
                    ? 'border-[#fecdd3] bg-[#fff5f6]'
                    : a.level === 'Warning'
                      ? 'border-[#fde68a] bg-[#fffbeb]'
                      : 'border-[#a7f3d0] bg-[#ecfdf5]';
                const badgeBg =
                  a.level === 'Critical'
                    ? 'bg-[#e11d48]'
                    : a.level === 'Warning'
                      ? 'bg-[#f59e0b]'
                      : 'bg-[#0d9488]';

                return (
                  <div key={a.id} className={`rounded-2xl border p-3.5 text-xs ${style}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <AlertTriangle
                          className={`h-4 w-4 ${
                            a.level === 'Critical'
                              ? 'text-[#e11d48]'
                              : a.level === 'Warning'
                                ? 'text-amber-600'
                                : 'text-teal-600'
                          }`}
                        />
                        <span className="font-bold text-slate-900">{a.title}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold text-white ${badgeBg}`}
                        >
                          {a.badge}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1.5 pl-6 text-[11px] text-slate-600">{a.desc}</p>

                    <div className="mt-3 flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setAlerts((prev) =>
                            prev.map((item) =>
                              item.id === a.id
                                ? { ...item, acknowledged: !item.acknowledged }
                                : item
                            )
                          )
                        }
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                          a.acknowledged
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {a.acknowledged ? 'Acknowledged' : 'Acknowledge'}
                      </button>

                      {a.level !== 'Critical' && (
                        <button
                          type="button"
                          onClick={() =>
                            setAlerts((prev) =>
                              prev.map((item) =>
                                item.id === a.id
                                  ? { ...item, level: 'Critical', badge: 'CRITICAL RED FLAG' }
                                  : item
                              )
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#e11d48] hover:bg-rose-50"
                        >
                          Escalate to Critical
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setAlerts((prev) => prev.filter((item) => item.id !== a.id))}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        Resolve &amp; Dismiss
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-600"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Alerts
              </button>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-sky-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ================================================================= */}
      {/* 5. RADIOLOGY MODAL                                                */}
      {/* ================================================================= */}
      {activeModal === 'radiology' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                <span>Radiology &amp; Imaging</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                  {patient.name.charAt(0)}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mb-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{patient.name}</div>
                    <div className="text-[11px] text-slate-500">
                      UHID: {patient.id} | {patient.sex === 'M' ? 'Male' : 'Female'} | {patient.age}{' '}
                      Years
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                    <ImageIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">Trauma Imaging Series</div>
                    <div className="text-[11px] text-slate-500">X-Ray • CT • MRI • FAST USG</div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Verified At</div>
                    <div className="text-xs font-bold text-slate-900">21 Dec 2026, 10:38 AM</div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRadPeriod('Previous')}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                      radPeriod === 'Previous'
                        ? 'bg-sky-500 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200'
                    }`}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setRadPeriod('Present')}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                      radPeriod === 'Present'
                        ? 'bg-sky-500 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200'
                    }`}
                  >
                    Present
                  </button>
                  <span className="ml-1 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                    <Activity className="h-3.5 w-3.5 text-sky-500" />
                    PACS Attached
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { key: 'All', label: `All (${allScanStudies.length})` },
                      {
                        key: 'Abnormal',
                        label: `Findings (${allScanStudies.filter((x) => x.status === 'Abnormal').length})`,
                      },
                      {
                        key: 'Normal',
                        label: `Normal (${allScanStudies.filter((x) => x.status === 'Normal').length})`,
                      },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => {
                        setRadFilter(f.key);
                        setActiveScanIdx(0);
                      }}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        radFilter === f.key
                          ? 'bg-sky-500 text-white'
                          : 'bg-white text-slate-600 ring-1 ring-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Scan Image Viewer + Report */}
            {filteredRadiology.length > 0 && (() => {
              const safeIdx = Math.min(activeScanIdx, filteredRadiology.length - 1);
              const currentScan = filteredRadiology[safeIdx];
              const isAbn = currentScan.status === 'Abnormal';

              return (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="relative lg:col-span-7">
                      <ScanImageViewer
                        kind={inferScanKind(currentScan.name, safeIdx)}
                        patientId={patient.id}
                        patientName={patient.name}
                        studyTitle={currentScan.name}
                        modality={currentScan.modality}
                        time={currentScan.time}
                      />

                      {/* Prev / Next Buttons on Image Left & Right Borders */}
                      <button
                        type="button"
                        disabled={safeIdx === 0}
                        onClick={() => setActiveScanIdx((i) => Math.max(0, i - 1))}
                        aria-label="Previous scan"
                        className="absolute top-1/2 left-2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-600/80 bg-slate-900/80 text-white shadow-md backdrop-blur-xs transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={safeIdx >= filteredRadiology.length - 1}
                        onClick={() =>
                          setActiveScanIdx((i) => Math.min(filteredRadiology.length - 1, i + 1))
                        }
                        aria-label="Next scan"
                        className="absolute top-1/2 right-2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-600/80 bg-slate-900/80 text-white shadow-md backdrop-blur-xs transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>

                    <div
                      className={`flex flex-col justify-between rounded-xl border p-4 lg:col-span-5 ${
                        isAbn ? 'border-[#fecdd3] bg-[#fff5f6]' : 'border-slate-200 bg-slate-50/50'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                              Scan Report ({safeIdx + 1} of {filteredRadiology.length})
                            </div>
                            <div className="mt-0.5 text-sm font-extrabold text-slate-900">
                              {currentScan.name}
                            </div>
                            <div className="text-[11px] font-medium text-slate-500">
                              {currentScan.modality} • Acquired {currentScan.time}
                            </div>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              isAbn
                                ? 'bg-[#ffe4e8] text-[#e11d48]'
                                : 'bg-[#dcfce7] text-[#15803d]'
                            }`}
                          >
                            {currentScan.flag}
                          </span>
                        </div>

                        <div className="mt-4">
                          <div className="text-[10px] font-bold text-slate-400 uppercase">
                            Primary Finding
                          </div>
                          <div
                            className={`mt-1 text-base font-extrabold ${
                              isAbn ? 'text-[#e11d48]' : 'text-slate-900'
                            }`}
                          >
                            {currentScan.summary}
                          </div>
                        </div>

                        <div className="mt-3">
                          <div className="text-[10px] font-bold text-slate-400 uppercase">
                            Radiologist Impression
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {currentScan.impression}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 rounded-xl bg-white/90 px-3 py-2 text-[11px] text-slate-500 ring-1 ring-slate-200/70">
                        Verified by <strong className="text-slate-800">Dr. Meera (Radiology)</strong>
                      </div>
                    </div>
                  </div>

                  {/* Pure Visual Image Previews Strip (no text wording) */}
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {filteredRadiology.map((r, idx) => {
                      const active = idx === safeIdx;
                      return (
                        <button
                          key={r.name}
                          type="button"
                          onClick={() => setActiveScanIdx(idx)}
                          aria-label={r.name}
                          className={`group relative h-16 cursor-pointer overflow-hidden rounded-xl border-2 bg-slate-950 p-1 transition sm:h-20 ${
                            active
                              ? 'border-sky-500 ring-2 ring-sky-200'
                              : 'border-slate-200 opacity-75 hover:border-sky-300 hover:opacity-100'
                          }`}
                        >
                          <ScanSvgGraphic kind={inferScanKind(r.name, idx)} viewLabel="" />
                        </button>
                      );
                    })}
                  </div>

                  {/* Back Button Below All Images */}
                  <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Viewing Scan {safeIdx + 1} of {filteredRadiology.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Back
                    </button>
                  </div>
                </div>
              );
            })()}

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-[11px] text-slate-400">
                PACS Radiology Report • {radPeriod} studies
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-600"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Report
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-sky-600"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ================================================================= */}
      {/* 6. TODAY'S CONSULTATION FORM MODAL                                */}
      {/* ================================================================= */}
      {activeModal === 'consultation' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                Today&apos;s consultation form
              </h2>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-400">
                  21 Dec 2026 • {patient.visitType} Trauma • Visit #6
                </span>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 text-slate-600 hover:bg-slate-100"
                  aria-label="Close consultation form"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Left Form Area */}
              <div className="space-y-4 lg:col-span-8">
                <div>
                  <label className="mb-1.5 block text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Vitals Recorded Today
                  </label>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <input
                      type="text"
                      value={consultBp}
                      onChange={(e) => setConsultBp(e.target.value)}
                      placeholder="BP"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-teal-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={consultWeight}
                      onChange={(e) => setConsultWeight(e.target.value)}
                      placeholder="Weight"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-teal-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={consultPulse}
                      onChange={(e) => setConsultPulse(e.target.value)}
                      placeholder="Pulse"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-teal-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={consultSpo2}
                      onChange={(e) => setConsultSpo2(e.target.value)}
                      placeholder="SpO2"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Assessment / Diagnosis
                  </label>
                  <textarea
                    rows={2}
                    value={consultDiagnosis}
                    onChange={(e) => setConsultDiagnosis(e.target.value)}
                    placeholder="e.g. Closed right femur fracture, GCS 15/15, hemodynamically stable..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Medications Prescribed Today
                  </label>
                  <div className="mb-1.5 grid grid-cols-12 gap-2 text-[10px] font-bold text-slate-400 uppercase">
                    <span className="col-span-5">Drug</span>
                    <span className="col-span-2">Dose</span>
                    <span className="col-span-2">Frequency</span>
                    <span className="col-span-3">Duration</span>
                  </div>
                  <div className="space-y-2">
                    {consultMeds.map((med, i) => (
                      <div key={i} className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={med.drug}
                          onChange={(e) =>
                            setConsultMeds((prev) =>
                              prev.map((m, idx) => (idx === i ? { ...m, drug: e.target.value } : m))
                            )
                          }
                          className="col-span-5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={med.dose}
                          onChange={(e) =>
                            setConsultMeds((prev) =>
                              prev.map((m, idx) => (idx === i ? { ...m, dose: e.target.value } : m))
                            )
                          }
                          className="col-span-2 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={med.freq}
                          onChange={(e) =>
                            setConsultMeds((prev) =>
                              prev.map((m, idx) => (idx === i ? { ...m, freq: e.target.value } : m))
                            )
                          }
                          className="col-span-2 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={med.duration}
                          onChange={(e) =>
                            setConsultMeds((prev) =>
                              prev.map((m, idx) =>
                                idx === i ? { ...m, duration: e.target.value } : m
                              )
                            )
                          }
                          className="col-span-3 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setConsultMeds((prev) => [
                          ...prev,
                          { drug: 'Tab. Pantoprazole 40 mg', dose: '1 tab', freq: 'OD', duration: '14 Days' },
                        ])
                      }
                      className="rounded-lg bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 hover:bg-teal-100"
                    >
                      + Add medication
                    </button>
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={consultReferral}
                        onChange={(e) => setConsultReferral(e.target.checked)}
                        className="h-3.5 w-3.5 rounded accent-teal-600"
                      />
                      Move to Referral
                    </label>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Advice / Notes
                  </label>
                  <input
                    type="text"
                    value={consultAdvice}
                    onChange={(e) => setConsultAdvice(e.target.value)}
                    placeholder="Immobilization, warning signs, follow-up instructions..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Next Visit
                  </label>
                  <input
                    type="text"
                    value={consultNextVisit}
                    onChange={(e) => setConsultNextVisit(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Right Orders & Checklists */}
              <div className="flex flex-col justify-between gap-4 lg:col-span-4">
                <div className="space-y-4 rounded-2xl border border-[#dceee8] bg-[#f4faf8] p-4 text-xs">
                  {/* Laboratory */}
                  <div>
                    <div className="mb-2 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                      Laboratory
                    </div>
                    <div className="space-y-2">
                      {Object.entries(consultLabChecks).map(([label, checked]) => (
                        <label
                          key={label}
                          className="flex cursor-pointer items-center gap-2 border-b border-dashed border-slate-200 pb-1.5 font-medium text-slate-700"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setConsultLabChecks((prev) => ({
                                ...prev,
                                [label]: e.target.checked,
                              }))
                            }
                            className="h-3.5 w-3.5 rounded accent-teal-600"
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setConsultLabChecks((prev) => ({ ...prev, 'Renal & Electrolytes': true }))
                      }
                      className="mt-2 rounded-lg bg-teal-100/80 px-2.5 py-1 text-[11px] font-bold text-teal-800 hover:bg-teal-200/70"
                    >
                      + Add test
                    </button>
                  </div>

                  {/* Radiology */}
                  <div>
                    <div className="mb-2 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                      Radiology
                    </div>
                    <div className="space-y-2">
                      {Object.entries(consultRadChecks).map(([label, checked]) => (
                        <label
                          key={label}
                          className="flex cursor-pointer items-center gap-2 border-b border-dashed border-slate-200 pb-1.5 font-medium text-slate-700"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setConsultRadChecks((prev) => ({
                                ...prev,
                                [label]: e.target.checked,
                              }))
                            }
                            className="h-3.5 w-3.5 rounded accent-teal-600"
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setConsultRadChecks((prev) => ({ ...prev, 'MRI (Spine)': true }))
                      }
                      className="mt-2 rounded-lg bg-teal-100/80 px-2.5 py-1 text-[11px] font-bold text-teal-800 hover:bg-teal-200/70"
                    >
                      + Add Radiology
                    </button>
                  </div>

                  {/* Prophylaxis / Vaccine */}
                  <div>
                    <div className="mb-2 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                      Prophylaxis / Vaccine
                    </div>
                    <div className="space-y-2">
                      {Object.entries(consultVacChecks).map(([label, checked]) => (
                        <label
                          key={label}
                          className="flex cursor-pointer items-center gap-2 border-b border-dashed border-slate-200 pb-1.5 font-medium text-slate-700"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setConsultVacChecks((prev) => ({
                                ...prev,
                                [label]: e.target.checked,
                              }))
                            }
                            className="h-3.5 w-3.5 rounded accent-teal-600"
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setConsultSavedToast(true);
                        setTimeout(() => setConsultSavedToast(false), 2500);
                        setActiveModal(null);
                      }}
                      className="flex-1 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-teal-800"
                    >
                      Save to record
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Print Rx
                    </button>
                  </div>
                  <p className="mt-2 text-[10px] leading-tight text-slate-400">
                    {consultSavedToast
                      ? 'Saved to trauma record.'
                      : 'Saving updates this patient consultation in the current session.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
