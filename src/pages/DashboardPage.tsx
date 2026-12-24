import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ambulance,
  ArrowRight,
  BedDouble,
  Calendar,
  ClipboardList,
  FlaskConical,
  Pill,
  Scissors,
  Search,
  Siren,
  Stethoscope,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { PriorityPill, StatusPill } from '../components/StatusPill';
import { Modal } from '../components/Modal';
import type {
  BedAreaStatus,
  EmergencySurgeryItem,
  ERQueueItem,
  NavPage,
  PatientRecord,
} from '../types/hospital';

interface DashboardPageProps {
  erQueue: ERQueueItem[];
  bedAreas: BedAreaStatus[];
  surgeries: EmergencySurgeryItem[];
  onNavigate: (page: NavPage) => void;
  onOpenPatient: (nameOrId: string, fallback?: Partial<PatientRecord>) => void;
}

const RECENT_ACTIVITIES = [
  {
    id: 'a1',
    icon: UserPlus,
    iconBg: 'bg-[#e6f9f0] text-[#10b981]',
    prefix: 'New ER intake:',
    text: 'Patient Arun K. (ER1024) moved to Resuscitation Bay 1.',
    time: '2 minutes ago',
  },
  {
    id: 'a2',
    icon: Stethoscope,
    iconBg: 'bg-[#e6f3ff] text-[#3b82f6]',
    prefix: 'Trauma review:',
    text: 'Ortho assessment completed for Karthik R. (ER1026) by Dr. Arjun.',
    time: '15 minutes ago',
  },
  {
    id: 'a3',
    icon: Pill,
    iconBg: 'bg-[#f3ebff] text-[#8b5cf6]',
    prefix: 'Medication:',
    text: 'IV analgesia & tetanus prophylaxis updated for Divya P. (ER1027).',
    time: '28 minutes ago',
  },
  {
    id: 'a4',
    icon: FlaskConical,
    iconBg: 'bg-[#fff1f4] text-[#e11d48]',
    prefix: 'Investigation:',
    text: 'CT Head scan images uploaded for Meena S. (ER1025).',
    time: '40 minutes ago',
  },
];

export const DashboardPage: React.FC<DashboardPageProps> = ({
  erQueue,
  bedAreas,
  surgeries,
  onNavigate,
  onOpenPatient,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [search, setSearch] = useState('');
  const [uhid, setUhid] = useState('');
  const [doctor, setDoctor] = useState('All Doctors');
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  );
  const [kpiModal, setKpiModal] = useState<{ title: string; items: { label: string; detail: string; badge: string }[] } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDateDay = now.toLocaleDateString('en-US', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).toLowerCase();

  const filteredQueue = useMemo(() => {
    const q = search.trim().toLowerCase();
    const u = uhid.trim().toLowerCase();
    return erQueue.filter((item) => {
      const mQ =
        !q ||
        item.patientName.toLowerCase().includes(q) ||
        item.condition.toLowerCase().includes(q);
      const mU = !u || item.erNumber.toLowerCase().includes(u);
      return mQ && mU;
    });
  }, [erQueue, search, uhid]);

  const filteredSurgeries = useMemo(() => {
    if (doctor === 'All Doctors') return surgeries;
    return surgeries.filter((s) => s.surgeon.toLowerCase().includes(doctor.toLowerCase()));
  }, [surgeries, doctor]);

  const p1Count = erQueue.filter((q) => q.priority === 'P1').length;
  const p2Count = erQueue.filter((q) => q.priority === 'P2').length;
  const p3Count = erQueue.filter((q) => q.priority === 'P3').length;
  const totalAvailableBeds = bedAreas.reduce((sum, b) => sum + b.available, 0);
  const totalBeds = bedAreas.reduce((sum, b) => sum + b.totalBeds, 0);
  const totalOccupiedBeds = bedAreas.reduce((sum, b) => sum + b.occupied, 0);
  const inProgressSurgeries = surgeries.filter((s) => s.status === 'In Progress').length;

  const kpis = [
    {
      label: 'ER Arrivals (Today)',
      value: String(erQueue.length).padStart(2, '0'),
      sub: `${p1Count + p2Count} urgent/critical`,
      icon: Ambulance,
      cardBg: 'bg-[#eff7ff] border-[#e1effe]',
      iconBg: 'bg-[#dceeff] text-[#3b82f6]',
    },
    {
      label: 'Critical Patients',
      value: String(p1Count).padStart(2, '0'),
      sub: 'Priority P1 cases',
      icon: AlertTriangle,
      cardBg: 'bg-[#fff1f4] border-[#ffe3ea]',
      iconBg: 'bg-[#ffe0e8] text-[#e11d48]',
    },
    {
      label: 'Awaiting Assessment',
      value: String(erQueue.filter((q) => q.status === 'In Triage' || q.status === 'Ortho Review').length).padStart(2, '0'),
      sub: 'Avg wait: 6 min',
      icon: ClipboardList,
      cardBg: 'bg-[#fff9eb] border-[#fef0c7]',
      iconBg: 'bg-[#fef0c7] text-[#d97706]',
    },
    {
      label: 'Under Treatment',
      value: String(erQueue.filter((q) => q.status === 'In Resuscitation' || q.status === 'Treatment' || q.status === 'CT Scan' || q.status === 'X-Ray').length).padStart(2, '0'),
      sub: 'ER & Trauma Bays',
      icon: Stethoscope,
      cardBg: 'bg-[#effcf6] border-[#d7f7e7]',
      iconBg: 'bg-[#d4f5e4] text-[#10b981]',
    },
    {
      label: 'Available Beds',
      value: String(totalAvailableBeds).padStart(2, '0'),
      sub: `${totalOccupiedBeds} / ${totalBeds} occupied`,
      icon: BedDouble,
      cardBg: 'bg-[#f6f2ff] border-[#ebe2ff]',
      iconBg: 'bg-[#eadfff] text-[#8b5cf6]',
    },
    {
      label: 'Emergency Surgeries',
      value: String(surgeries.length).padStart(2, '0'),
      sub: `${inProgressSurgeries} In Progress • ${surgeries.length - inProgressSurgeries} Queued`,
      icon: Scissors,
      cardBg: 'bg-[#eef9ff] border-[#d9f0ff]',
      iconBg: 'bg-[#d6eeff] text-[#0284c7]',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top Department Title & Live Timestamp */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f3e8ff] text-[#9333ea]">
            <Siren className="h-4 w-4" />
          </div>
          <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
            Accident &amp; Trauma Care
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <span>{formattedDateDay}</span>
          <span className="font-bold text-slate-800">{formattedTime}</span>
        </div>
      </div>

      {/* Filter & Quick Action Bar */}
      <div className="soft-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient..."
              className="w-full rounded-xl border border-slate-200/80 bg-slate-50/50 py-2 pr-3 pl-9 text-xs font-medium text-slate-700 focus:border-sky-300 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="relative w-full sm:w-44">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={uhid}
              onChange={(e) => setUhid(e.target.value)}
              placeholder="Type ER / UHID no..."
              className="w-full rounded-xl border border-slate-200/80 bg-slate-50/50 py-2 pr-3 pl-8 text-xs font-medium text-slate-700 focus:border-sky-300 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={doctor}
            onChange={(e) => setDoctor(e.target.value)}
            className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-sky-300 focus:bg-white focus:outline-none"
          >
            <option>All Doctors</option>
            <option>Dr. Vivek</option>
            <option>Dr. Priya</option>
            <option>Dr. Arjun</option>
          </select>

          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/50 px-3 py-2 text-xs font-semibold text-slate-700">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent focus:outline-none"
            >
              <option>
                {now.toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </option>
              <option>22 Dec 2026</option>
              <option>21 Dec 2026</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('er-triage')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:brightness-105"
          >
            <UserPlus className="h-3.5 w-3.5" />
            ER Registration
          </button>
        </div>
      </div>

      {/* 6 Pastel KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const openKpiDetails = () => {
            if (kpi.label === 'Available Beds') {
              setKpiModal({
                title: 'Available Beds Breakdown',
                items: bedAreas.map((b) => ({
                  label: b.area,
                  detail: `${b.occupied} occupied of ${b.totalBeds} total`,
                  badge: `${b.available} Available`,
                })),
              });
            } else if (kpi.label === 'Emergency Surgeries') {
              setKpiModal({
                title: 'Emergency Surgeries (Today)',
                items: surgeries.map((s) => ({
                  label: `${s.patient} — ${s.procedure}`,
                  detail: `${s.time} • ${s.surgeon}`,
                  badge: s.status,
                })),
              });
            } else {
              const filtered =
                kpi.label === 'Critical Patients'
                  ? erQueue.filter((q) => q.priority === 'P1')
                  : kpi.label === 'Awaiting Assessment'
                    ? erQueue.filter((q) => q.status === 'In Triage' || q.status === 'Ortho Review')
                    : erQueue;
              setKpiModal({
                title: kpi.label,
                items: filtered.map((q) => ({
                  label: `${q.patientName} (${q.erNumber})`,
                  detail: `${q.age}/${q.sex} • ${q.condition}`,
                  badge: `${q.priority} • ${q.status}`,
                })),
              });
            }
          };
          return (
            <button
              type="button"
              key={kpi.label}
              onClick={openKpiDetails}
              className={`kpi-soft ${kpi.cardBg} cursor-pointer p-4 text-left`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${kpi.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[11px] font-semibold text-slate-500">
                    {kpi.label}
                  </div>
                  <div className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900">
                    {kpi.value}
                  </div>
                  <div className="truncate text-[10px] font-semibold text-slate-500">{kpi.sub}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Live Emergency Queue */}
        <section className="soft-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-7">
          <div>
            <div className="mb-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f3e8ff] text-[#9333ea]">
                  <ClipboardList className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Live Emergency Queue</h2>
              </div>
              <span className="rounded-full bg-[#f3e8ff] px-3 py-1 text-[11px] font-bold text-[#7e22ce]">
                {filteredQueue.length} Active Cases
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="soft-table-head text-[11px] font-bold text-slate-500">
                    <th className="rounded-l-xl px-3 py-2.5">Priority</th>
                    <th className="px-3 py-2.5">Patient</th>
                    <th className="px-3 py-2.5">Age/Sex</th>
                    <th className="px-3 py-2.5">Injury / Condition</th>
                    <th className="rounded-r-xl px-3 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredQueue.slice(0, 5).map((item) => (
                    <tr
                      key={item.id}
                      onClick={() =>
                        onOpenPatient(item.patientName, {
                          id: item.erNumber,
                          name: item.patientName,
                          age: item.age,
                          sex: item.sex,
                          chiefComplaint: item.condition,
                        })
                      }
                      className="cursor-pointer transition hover:bg-sky-50/50"
                    >
                      <td className="px-3 py-3">
                        <PriorityPill priority={item.priority} />
                      </td>
                      <td className="px-3 py-3 font-bold text-sky-700 hover:underline">
                        {item.patientName}
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-600">
                        {item.age} / {item.sex}
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-700">{item.condition}</td>
                      <td className="px-3 py-3 text-right">
                        <StatusPill status={item.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Enriched Footer inside Live Emergency Queue */}
          <div className="mt-4 space-y-3 border-t border-slate-100 pt-3.5">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-[#ffe3ea] bg-[#fff1f4] px-3 py-2">
                <div className="text-[10px] font-semibold text-slate-500">Triage Breakdown</div>
                <div className="mt-0.5 text-xs font-bold text-slate-800">
                  {p1Count} Critical • {p2Count} Urgent • {p3Count} Stable
                </div>
              </div>
              <div className="rounded-xl border border-[#e1effe] bg-[#eff7ff] px-3 py-2">
                <div className="text-[10px] font-semibold text-slate-500">Inbound Ambulance</div>
                <div className="mt-0.5 text-xs font-bold text-slate-800">
                  1 RTA Case (ETA 6 min)
                </div>
              </div>
              <div className="rounded-xl border border-[#d7f7e7] bg-[#effcf6] px-3 py-2">
                <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                  <UserCheck className="h-3 w-3 text-[#10b981]" />
                  On-Call Trauma Team
                </div>
                <div className="mt-0.5 truncate text-xs font-bold text-slate-800">
                  Dr. Vivek • Dr. Priya • Dr. Arjun
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-400">
                Auto-synced with ER Triage &amp; Ambulance Dispatch
              </span>
              <button
                type="button"
                onClick={() => onNavigate('er-triage')}
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 transition hover:text-sky-800"
              >
                View All Emergency Queue <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Right: Bed & Area Status + Emergency Surgeries */}
        <div className="space-y-4 lg:col-span-5">
          <section className="soft-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f3ff] text-[#3b82f6]">
                  <BedDouble className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Bed &amp; Area Status</h2>
              </div>
              <span className="text-[11px] font-bold text-slate-500">
                {totalOccupiedBeds} / {totalBeds} Occupied
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="soft-table-head text-[11px] font-bold text-slate-500">
                    <th className="rounded-l-xl px-3 py-2">Area</th>
                    <th className="px-3 py-2 text-center">Total</th>
                    <th className="px-3 py-2 text-center">Occupied</th>
                    <th className="rounded-r-xl px-3 py-2 text-center">Available</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bedAreas.map((b) => (
                    <tr key={b.area}>
                      <td className="px-3 py-2.5 font-bold text-slate-800">{b.area}</td>
                      <td className="px-3 py-2.5 text-center font-semibold text-slate-600">
                        {b.totalBeds}
                      </td>
                      <td className="px-3 py-2.5 text-center font-semibold text-slate-600">
                        {b.occupied}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <span className="inline-flex min-w-8 items-center justify-center rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-xs font-bold text-[#15803d]">
                          {b.available}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="soft-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f9f0] text-[#10b981]">
                  <Scissors className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Emergency Surgeries (Today)</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('procedures')}
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-800"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-xs">
                <thead>
                  <tr className="soft-table-head text-[11px] font-bold text-slate-500">
                    <th className="rounded-l-xl px-2.5 py-2">Time</th>
                    <th className="px-2.5 py-2">Patient</th>
                    <th className="px-2.5 py-2">Procedure</th>
                    <th className="px-2.5 py-2">Surgeon</th>
                    <th className="rounded-r-xl px-2.5 py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSurgeries.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => onOpenPatient(s.patient)}
                      className="cursor-pointer transition hover:bg-sky-50/50"
                    >
                      <td className="px-2.5 py-2.5 font-medium text-slate-500 whitespace-nowrap">
                        {s.time}
                      </td>
                      <td className="px-2.5 py-2.5 font-bold text-sky-700 hover:underline whitespace-nowrap">
                        {s.patient}
                      </td>
                      <td className="px-2.5 py-2.5 font-medium text-slate-700">{s.procedure}</td>
                      <td className="px-2.5 py-2.5 font-medium text-slate-500 whitespace-nowrap">
                        {s.surgeon}
                      </td>
                      <td className="px-2.5 py-2.5 text-right">
                        <StatusPill status={s.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Feed: Recent Trauma Activities */}
      <section className="soft-card rounded-2xl p-5">
        <div className="mb-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f3ff] text-[#3b82f6]">
              <ClipboardList className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Recent Trauma Activities</h2>
          </div>
          <span className="text-[11px] font-semibold text-slate-400">Live Event Stream</span>
        </div>

        <div className="divide-y divide-slate-100">
          {RECENT_ACTIVITIES.map((act) => {
            const Icon = act.icon;
            return (
              <div
                key={act.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${act.iconBg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="text-xs text-slate-600 sm:text-sm">
                    <span className="font-bold text-slate-900">{act.prefix}</span> {act.text}
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
                  {act.time}
                </span>
              </div>
            );
          })}
        </div>
      </section>
      <Modal
        open={Boolean(kpiModal)}
        onClose={() => setKpiModal(null)}
        title={kpiModal?.title ?? 'Details'}
        subtitle="Live breakdown from current trauma unit data"
      >
        <div className="space-y-2.5 text-xs">
          {kpiModal?.items.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
            >
              <div>
                <div className="font-bold text-slate-900">{item.label}</div>
                <div className="text-slate-500">{item.detail}</div>
              </div>
              <span className="rounded-full bg-[#e0f2fe] px-2.5 py-1 font-bold text-[#0369a1]">
                {item.badge}
              </span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
