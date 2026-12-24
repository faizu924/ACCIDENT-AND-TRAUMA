import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Ambulance,
  ArrowRight,
  BedDouble,
  Calendar,
  ClipboardCheck,
  Clock,
  FlaskConical,
  LogOut,
  PieChart,
  Siren,
  Stethoscope,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { PriorityPill, StatusPill } from '../components/StatusPill';
import type { ERQueueItem, NavPage, PatientRecord, TriagePriority } from '../types/hospital';

interface ERTriagePageProps {
  erQueue: ERQueueItem[];
  onAddERPatient: (patient: ERQueueItem) => void;
  onNavigate: (page: NavPage) => void;
  onOpenPatient: (nameOrId: string, fallback?: Partial<PatientRecord>) => void;
}

export const ERTriagePage: React.FC<ERTriagePageProps> = ({
  erQueue,
  onAddERPatient,
  onNavigate,
  onOpenPatient,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  const [modalMode, setModalMode] = useState<null | 'register' | 'triage' | 'kpi'>(null);
  const [kpiDetail, setKpiDetail] = useState<{ title: string; items: { label: string; detail: string; badge: string }[] } | null>(null);

  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('30');
  const [newSex, setNewSex] = useState<'M' | 'F'>('M');
  const [newPriority, setNewPriority] = useState<TriagePriority>('P2');
  const [newCondition, setNewCondition] = useState('');

  const p1Count = erQueue.filter((q) => q.priority === 'P1').length;
  const p2Count = erQueue.filter((q) => q.priority === 'P2').length;
  const p3Count = erQueue.filter((q) => q.priority === 'P3').length;
  const totalTriage = erQueue.length;
  const obsCount = erQueue.filter((q) => q.status === 'Observation' || q.status === 'Ortho Review').length;
  const inResusCount = erQueue.filter((q) => q.status === 'In Resuscitation').length;

  const p1Pct = totalTriage ? Math.round((p1Count / totalTriage) * 100) : 0;
  const p2Pct = totalTriage ? Math.round((p2Count / totalTriage) * 100) : 0;
  const p3Pct = totalTriage ? Math.max(0, 100 - p1Pct - p2Pct) : 0;

  // Dynamic semi-circle gauge arc lengths (radius 80 -> half circumference = pi * 80 ≈ 251.3)
  const halfCirc = 251.3;
  const p1Arc = (p1Pct / 100) * halfCirc;
  const p2Arc = (p2Pct / 100) * halfCirc;
  const p3Arc = (p3Pct / 100) * halfCirc;
  const [hoveredTriage, setHoveredTriage] = useState<string | null>(null);

  const kpis = [
    {
      label: 'In Triage',
      value: String(totalTriage).padStart(2, '0'),
      sub: 'Active intake queue',
      icon: Users,
      cardBg: 'bg-[#eff7ff] border-[#e1effe]',
      iconBg: 'bg-[#dceeff] text-[#3b82f6]',
    },
    {
      label: 'Under Observation',
      value: String(obsCount).padStart(2, '0'),
      sub: 'Vitals monitored',
      icon: BedDouble,
      cardBg: 'bg-[#f6f2ff] border-[#ebe2ff]',
      iconBg: 'bg-[#eadfff] text-[#8b5cf6]',
    },
    {
      label: 'Critical (P1)',
      value: String(p1Count).padStart(2, '0'),
      sub: `${inResusCount} in resus bay`,
      icon: Siren,
      cardBg: 'bg-[#fff1f4] border-[#ffe3ea]',
      iconBg: 'bg-[#ffe0e8] text-[#e11d48]',
    },
    {
      label: 'Urgent (P2)',
      value: String(p2Count).padStart(2, '0'),
      sub: 'Review < 15 min',
      icon: AlertTriangle,
      cardBg: 'bg-[#fff9eb] border-[#fef0c7]',
      iconBg: 'bg-[#fef0c7] text-[#d97706]',
    },
    {
      label: 'Non-Urgent (P3)',
      value: String(p3Count).padStart(2, '0'),
      sub: 'Fast-track bay',
      icon: Stethoscope,
      cardBg: 'bg-[#effcf6] border-[#d7f7e7]',
      iconBg: 'bg-[#d4f5e4] text-[#10b981]',
    },
    {
      label: 'Discharged Today',
      value: '18',
      sub: 'Cleared from ER',
      icon: LogOut,
      cardBg: 'bg-[#eef9ff] border-[#d9f0ff]',
      iconBg: 'bg-[#d6eeff] text-[#0284c7]',
    },
  ];

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCondition.trim()) return;
    const nextNum = 1024 + erQueue.length;
    onAddERPatient({
      id: String(Date.now()),
      erNumber: `ER${nextNum}`,
      patientName: newName.trim(),
      age: Number(newAge) || 30,
      sex: newSex,
      arrivalTime: '10:48 AM',
      priority: newPriority,
      condition: newCondition.trim(),
      status: newPriority === 'P1' ? 'In Resuscitation' : 'In Triage',
    });
    setNewName('');
    setNewCondition('');
    setModalMode(null);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ffe4e8] text-[#e11d48]">
            <Siren className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">ER / Triage</h1>
            <p className="text-xs font-medium text-slate-500">
              Emergency Intake • Triage Assessment • Case Prioritization
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#effcf6] px-3 py-1.5 text-xs font-semibold text-[#15803d] ring-1 ring-[#d4f5e4]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#10b981]" />
            Live (Real-time)
          </span>
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600">
            <Calendar className="h-3.5 w-3.5 text-sky-500" />
            <span>
              {now.toLocaleDateString('en-US', {
                weekday: 'short',
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}{' '}
              |{' '}
              {now
                .toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                  hour12: true,
                })
                .toLowerCase()}
            </span>
          </div>
        </div>
      </div>

      {/* 6 Pastel KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const handleCardClick = () => {
            const list =
              kpi.label.includes('P1')
                ? erQueue.filter((q) => q.priority === 'P1')
                : kpi.label.includes('P2')
                  ? erQueue.filter((q) => q.priority === 'P2')
                  : kpi.label.includes('P3')
                    ? erQueue.filter((q) => q.priority === 'P3')
                    : erQueue;
            setKpiDetail({
              title: `${kpi.label} — Live Cases`,
              items: list.map((q) => ({
                label: `${q.patientName} (${q.erNumber})`,
                detail: `${q.age}/${q.sex} • ${q.condition} • Arrived ${q.arrivalTime}`,
                badge: `${q.priority} • ${q.status}`,
              })),
            });
            setModalMode('kpi');
          };
          return (
            <button
              type="button"
              key={kpi.label}
              onClick={handleCardClick}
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
                  <div className="mt-0.5 text-2xl font-extrabold text-slate-900">{kpi.value}</div>
                  <div className="truncate text-[10px] font-semibold text-slate-500">{kpi.sub}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Middle Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Live ER Queue */}
        <section className="soft-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-7">
          <div>
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f3ff] text-[#3b82f6]">
                  <Clock className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Live ER Queue</h2>
                <button
                  type="button"
                  onClick={() => setAutoRefresh((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/80"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      autoRefresh ? 'bg-[#10b981] animate-pulse' : 'bg-slate-400'
                    }`}
                  />
                  Auto Refresh (30s)
                </button>
              </div>

              <button
                type="button"
                onClick={() => setModalMode('register')}
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-800"
              >
                Add Case <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="soft-table-head text-[11px] font-bold text-slate-500">
                    <th className="rounded-l-xl px-3 py-2.5">#</th>
                    <th className="px-3 py-2.5">Patient</th>
                    <th className="px-3 py-2.5">Age / Sex</th>
                    <th className="px-3 py-2.5">Arrival</th>
                    <th className="px-3 py-2.5">Triage</th>
                    <th className="px-3 py-2.5">Condition</th>
                    <th className="rounded-r-xl px-3 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {erQueue.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() =>
                        onOpenPatient(row.patientName, {
                          id: row.erNumber,
                          name: row.patientName,
                          age: row.age,
                          sex: row.sex,
                          chiefComplaint: row.condition,
                        })
                      }
                      className="cursor-pointer transition hover:bg-sky-50/50"
                    >
                      <td className="px-3 py-3 font-semibold text-slate-500">{row.erNumber}</td>
                      <td className="px-3 py-3 font-bold text-sky-700 hover:underline">
                        {row.patientName}
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-600">
                        {row.age} / {row.sex}
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-500 whitespace-nowrap">
                        {row.arrivalTime}
                      </td>
                      <td className="px-3 py-3">
                        <PriorityPill priority={row.priority} />
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-700">{row.condition}</td>
                      <td className="px-3 py-3 text-right">
                        <StatusPill status={row.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e1effe] bg-[#eff7ff] px-3.5 py-2.5 text-xs">
            <span className="flex items-center gap-2 font-semibold text-slate-700">
              <Ambulance className="h-4 w-4 text-[#3b82f6]" />
              Inbound EMS: 2 Trauma Ambulances (ETA 6 min &amp; 11 min)
            </span>
            <span className="font-bold text-sky-700">Resus Bay 4 Prepped</span>
          </div>
        </section>

        {/* Right Column */}
        <div className="space-y-4 lg:col-span-5">
          {/* Triage Distribution */}
          <section className="soft-card rounded-2xl p-5">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f3e8ff] text-[#9333ea]">
                <PieChart className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">Triage Distribution</h2>
            </div>

            <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
              <div className="relative flex h-28 w-48 items-end justify-center">
                <svg viewBox="0 0 200 110" className="h-full w-full">
                  <path
                    d="M 20 98 A 80 80 0 0 1 180 98"
                    fill="none"
                    stroke="#f1f5f9"
                    strokeWidth="16"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 20 98 A 80 80 0 0 1 180 98"
                    fill="none"
                    stroke="#fda4af"
                    strokeWidth="16"
                    strokeDasharray={`${p1Arc} ${halfCirc}`}
                    strokeDashoffset="0"
                    className="cursor-pointer transition-opacity hover:opacity-80"
                    onMouseEnter={() => setHoveredTriage(`P1 Critical: ${p1Count} (${p1Pct}%)`)}
                    onMouseLeave={() => setHoveredTriage(null)}
                  />
                  <path
                    d="M 20 98 A 80 80 0 0 1 180 98"
                    fill="none"
                    stroke="#fde047"
                    strokeWidth="16"
                    strokeDasharray={`${p2Arc} ${halfCirc}`}
                    strokeDashoffset={-p1Arc}
                    className="cursor-pointer transition-opacity hover:opacity-80"
                    onMouseEnter={() => setHoveredTriage(`P2 Urgent: ${p2Count} (${p2Pct}%)`)}
                    onMouseLeave={() => setHoveredTriage(null)}
                  />
                  <path
                    d="M 20 98 A 80 80 0 0 1 180 98"
                    fill="none"
                    stroke="#6ee7b7"
                    strokeWidth="16"
                    strokeDasharray={`${p3Arc} ${halfCirc}`}
                    strokeDashoffset={-(p1Arc + p2Arc)}
                    className="cursor-pointer transition-opacity hover:opacity-80"
                    onMouseEnter={() => setHoveredTriage(`P3 Non-Urgent: ${p3Count} (${p3Pct}%)`)}
                    onMouseLeave={() => setHoveredTriage(null)}
                  />
                </svg>
                <div className="absolute bottom-2 text-center">
                  <div className="text-2xl font-extrabold text-slate-900">{totalTriage}</div>
                  <div className="text-[11px] font-semibold text-slate-500">
                    {hoveredTriage ?? 'In Triage'}
                  </div>
                </div>
              </div>

              <div className="w-full flex-1 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#fb7185]" />
                    P1 – Critical
                  </span>
                  <span className="font-bold text-slate-900">
                    {p1Pct}% ({p1Count})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#facc15]" />
                    P2 – Urgent
                  </span>
                  <span className="font-bold text-slate-900">
                    {p2Pct}% ({p2Count})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#34d399]" />
                    P3 – Non-Urgent
                  </span>
                  <span className="font-bold text-slate-900">
                    {p3Pct}% ({p3Count})
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* ER Turnaround Time */}
          <section className="soft-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f9f0] text-[#10b981]">
                  <Clock className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">ER Turnaround Time</h2>
              </div>
              <span className="text-[11px] font-semibold text-emerald-600">Within Target SLA</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-[#e1effe] bg-[#eff7ff] p-3 text-center">
                <div className="text-[11px] font-semibold text-slate-500">Registration</div>
                <div className="mt-1 text-xl font-extrabold text-slate-900">
                  4 <span className="text-xs font-bold text-slate-500">min</span>
                </div>
              </div>
              <div className="rounded-xl border border-[#d7f7e7] bg-[#effcf6] p-3 text-center">
                <div className="text-[11px] font-semibold text-slate-500">Triage</div>
                <div className="mt-1 text-xl font-extrabold text-slate-900">
                  6 <span className="text-xs font-bold text-slate-500">min</span>
                </div>
              </div>
              <div className="rounded-xl border border-[#ebe2ff] bg-[#f6f2ff] p-3 text-center">
                <div className="text-[11px] font-semibold text-slate-500">Doctor Review</div>
                <div className="mt-1 text-xl font-extrabold text-slate-900">
                  12 <span className="text-xs font-bold text-slate-500">min</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="soft-card rounded-2xl p-5 lg:col-span-6">
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f3ff] text-[#3b82f6]">
                <BedDouble className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">Bed Utilization (ER)</h2>
            </div>
            <span className="text-xs font-bold text-slate-700">14 / 20 Beds (70%)</span>
          </div>

          <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
              style={{ width: '70%' }}
            />
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-slate-600">
            <div className="flex items-center gap-5">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                Occupied: 14
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                Available: 6
              </span>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-full bg-[#fff1f4] px-2.5 py-0.5 font-bold text-[#e11d48]">
                Resus: 3/4
              </span>
              <span className="rounded-full bg-[#eff7ff] px-2.5 py-0.5 font-bold text-[#0284c7]">
                Obs: 7/10
              </span>
              <span className="rounded-full bg-[#effcf6] px-2.5 py-0.5 font-bold text-[#15803d]">
                Trauma: 4/6
              </span>
            </div>
          </div>
        </section>

        <section className="soft-card rounded-2xl p-5 lg:col-span-6">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#fff9eb] text-[#d97706]">
              <Zap className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Quick Actions</h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => setModalMode('register')}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#e1effe] bg-[#eff7ff] p-3 text-center transition hover:brightness-97"
            >
              <UserPlus className="h-5 w-5 text-[#3b82f6]" />
              <span className="text-[11px] font-bold text-slate-700">Register ER Patient</span>
            </button>
            <button
              type="button"
              onClick={() => setModalMode('triage')}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#ebe2ff] bg-[#f6f2ff] p-3 text-center transition hover:brightness-97"
            >
              <ClipboardCheck className="h-5 w-5 text-[#8b5cf6]" />
              <span className="text-[11px] font-bold text-slate-700">Start Triage</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('investigations')}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#fef0c7] bg-[#fff9eb] p-3 text-center transition hover:brightness-97"
            >
              <FlaskConical className="h-5 w-5 text-[#d97706]" />
              <span className="text-[11px] font-bold text-slate-700">Order Investigation</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#d7f7e7] bg-[#effcf6] p-3 text-center transition hover:brightness-97"
            >
              <BedDouble className="h-5 w-5 text-[#10b981]" />
              <span className="text-[11px] font-bold text-slate-700">Admit / Transfer</span>
            </button>
          </div>
        </section>
      </div>

      {/* Modals */}
      <Modal
        open={modalMode === 'register'}
        onClose={() => setModalMode(null)}
        title="Register ER Patient"
        subtitle="Add a new emergency intake case to the Live ER Queue"
      >
        <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Patient Name</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Suresh B."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Age</label>
              <input
                type="number"
                value={newAge}
                onChange={(e) => setNewAge(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Sex</label>
              <select
                value={newSex}
                onChange={(e) => setNewSex(e.target.value as 'M' | 'F')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
              >
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Triage</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as TriagePriority)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
              >
                <option value="P1">P1 – Critical</option>
                <option value="P2">P2 – Urgent</option>
                <option value="P3">P3 – Non-Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Injury / Condition
            </label>
            <input
              type="text"
              required
              value={newCondition}
              onChange={(e) => setNewCondition(e.target.value)}
              placeholder="e.g. Blunt Chest Trauma (RTA)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-white"
            >
              Add to ER Queue
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={modalMode === 'triage'}
        onClose={() => setModalMode(null)}
        title="Triage Assessment Checklist"
        subtitle="Rapid primary survey (ABCDE) for incoming trauma cases"
      >
        <div className="space-y-3 text-sm text-slate-700">
          <div className="rounded-xl border border-[#ffe3ea] bg-[#fff1f4] p-3">
            <div className="font-bold text-[#e11d48]">P1 – Critical (Immediate Resuscitation)</div>
            <p className="mt-0.5 text-xs text-slate-600">
              Airway compromise, SpO2 &lt; 90%, SBP &lt; 90 mmHg, GCS &le; 8, active hemorrhage.
            </p>
          </div>
          <div className="rounded-xl border border-[#fef0c7] bg-[#fff9eb] p-3">
            <div className="font-bold text-[#b45309]">P2 – Urgent (Within 15 min)</div>
            <p className="mt-0.5 text-xs text-slate-600">
              Long bone fractures, moderate pain, stable vitals with suspected internal injury.
            </p>
          </div>
          <div className="rounded-xl border border-[#d7f7e7] bg-[#effcf6] p-3">
            <div className="font-bold text-[#15803d]">P3 – Non-Urgent (Within 45 min)</div>
            <p className="mt-0.5 text-xs text-slate-600">
              Minor lacerations, sprains, isolated soft tissue injuries, normal vitals.
            </p>
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => setModalMode('register')}
              className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-white"
            >
              Proceed to Register Case
            </button>
          </div>
        </div>
      </Modal>
      <Modal
        open={modalMode === 'kpi' && Boolean(kpiDetail)}
        onClose={() => setModalMode(null)}
        title={kpiDetail?.title ?? 'ER Cases'}
        subtitle="Click any patient row in Live ER Queue to open full EMR"
      >
        <div className="space-y-2.5 text-xs">
          {kpiDetail?.items.map((item) => (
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
