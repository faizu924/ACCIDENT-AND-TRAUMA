import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BedDouble,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Droplets,
  HeartPulse,
  Hourglass,
  Layers,
  Plus,
  Scissors,
  Search,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { StatusPill } from '../components/StatusPill';
import { INITIAL_OT_STATUS } from '../data/mockData';
import { getLast7DayLabels } from '../utils/dateHelpers';
import type { EmergencySurgeryItem, PatientRecord } from '../types/hospital';

interface ProceduresPageProps {
  procedures: EmergencySurgeryItem[];
  onAddProcedure: (proc: EmergencySurgeryItem) => void;
  onOpenPatient: (nameOrId: string, fallback?: Partial<PatientRecord>) => void;
}

const AVATAR_TONES = [
  'bg-[#e0f2fe] text-[#0284c7]',
  'bg-[#fef3c7] text-[#b45309]',
  'bg-[#f3e8ff] text-[#7e22ce]',
  'bg-[#ffe4e8] text-[#e11d48]',
];

const LAST_7 = getLast7DayLabels();
const TREND_DAYS = [
  { day: LAST_7[0], val: 11, bar: 'from-sky-300/70 to-sky-400' },
  { day: LAST_7[1], val: 14, bar: 'from-emerald-300/70 to-emerald-400' },
  { day: LAST_7[2], val: 17, bar: 'from-violet-300/70 to-violet-400' },
  { day: LAST_7[3], val: 13, bar: 'from-amber-200/80 to-amber-300' },
  { day: LAST_7[4], val: 18, bar: 'from-sky-300/70 to-sky-400' },
  { day: LAST_7[5], val: 19, bar: 'from-emerald-300/70 to-emerald-400' },
  { day: LAST_7[6], val: 24, bar: 'from-violet-300/80 to-purple-400' },
];

const TOP_PROCEDURES = [
  { name: 'Appendectomy', count: 32, pct: 85, bar: 'from-sky-400 to-blue-400' },
  { name: 'Lap Cholecystectomy', count: 24, pct: 66, bar: 'from-emerald-400 to-teal-400' },
  { name: 'Hernia Repair', count: 16, pct: 46, bar: 'from-violet-400 to-purple-400' },
  { name: 'Arthroscopy', count: 12, pct: 34, bar: 'from-amber-300 to-orange-300' },
  { name: 'Others', count: 8, pct: 22, bar: 'from-rose-300 to-pink-400' },
];

export const ProceduresPage: React.FC<ProceduresPageProps> = ({
  procedures,
  onAddProcedure,
  onOpenPatient,
}) => {
  const [search, setSearch] = useState('');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showPostOpModal, setShowPostOpModal] = useState(false);
  const [postOpFilter, setPostOpFilter] = useState<'All' | 'Recovery' | 'Observation' | 'Discharged'>('All');

  const [newPatient, setNewPatient] = useState('');
  const [newProc, setNewProc] = useState('ORIF – Femur');
  const [newOt, setNewOt] = useState('OT-3');
  const [newSurgeon, setNewSurgeon] = useState('Dr. Vivek');
  const [newTime, setNewTime] = useState('04:30 PM');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return procedures.filter(
      (p) =>
        !q ||
        p.patient.toLowerCase().includes(q) ||
        p.procedure.toLowerCase().includes(q) ||
        p.surgeon.toLowerCase().includes(q)
    );
  }, [procedures, search]);

  const totalProcedures = procedures.length;
  const scheduledProcCount = procedures.filter((p) => p.status === 'Scheduled').length;
  const inProgressProcCount = procedures.filter((p) => p.status === 'In Progress').length;
  const completedProcCount = procedures.filter((p) => p.status === 'Completed').length;
  const pendingProcCount = procedures.filter((p) => p.status === 'Pending').length;
  const otInUse = INITIAL_OT_STATUS.filter((o) => o.status === 'In Use').length;
  const otScheduled = INITIAL_OT_STATUS.filter((o) => o.status === 'Scheduled').length;
  const otUtilPct = Math.round(((otInUse + otScheduled) / INITIAL_OT_STATUS.length) * 100);
  const [hoveredTrendDay, setHoveredTrendDay] = useState<string | null>(null);
  const [procFilterModal, setProcFilterModal] = useState<{ title: string; list: EmergencySurgeryItem[] } | null>(null);

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatient.trim()) return;
    onAddProcedure({
      id: `pr-${Date.now()}`,
      time: newTime,
      patient: newPatient.trim(),
      procedure: newProc,
      ot: newOt,
      surgeon: newSurgeon,
      status: 'Scheduled',
    });
    setNewPatient('');
    setShowScheduleModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e6f9f0] text-[#10b981]">
            <Scissors className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Procedures &amp; Surgery
            </h1>
            <p className="text-xs font-medium text-slate-500">
              Surgical Cases • Minor Procedures • OT Schedule • Post-Op Care
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-72 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Patient ID, Name, Procedure..."
              className="w-full rounded-xl border border-slate-200/80 bg-white py-2 pr-4 pl-10 text-xs font-medium text-slate-700 focus:border-sky-300 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowScheduleModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:brightness-105"
          >
            <Plus className="h-4 w-4" />
            Schedule Procedure
          </button>
        </div>
      </div>

      {/* 5 Pastel KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-5">
        <button
          type="button"
          onClick={() => setProcFilterModal({ title: "Today's Procedures", list: procedures })}
          className="kpi-soft bg-[#eff7ff] border-[#e1effe] cursor-pointer p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#dceeff] text-[#3b82f6]">
              <Scissors className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-500">Today&apos;s Procedures</div>
              <div className="mt-0.5 text-2xl font-extrabold text-slate-900">
                {String(totalProcedures).padStart(2, '0')}
              </div>
              <div className="text-[10px] font-semibold text-slate-500">
                {pendingProcCount} pending review
              </div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setProcFilterModal({
              title: 'Scheduled Procedures',
              list: procedures.filter((p) => p.status === 'Scheduled'),
            })
          }
          className="kpi-soft bg-[#f6f2ff] border-[#ebe2ff] cursor-pointer p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#eadfff] text-[#8b5cf6]">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-500">Scheduled</div>
              <div className="mt-0.5 text-2xl font-extrabold text-slate-900">
                {String(scheduledProcCount).padStart(2, '0')}
              </div>
              <div className="text-[10px] font-semibold text-slate-500">OT-1, OT-2 &amp; OT-3</div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setProcFilterModal({
              title: 'In Progress Surgeries',
              list: procedures.filter((p) => p.status === 'In Progress'),
            })
          }
          className="kpi-soft bg-[#fff9eb] border-[#fef0c7] cursor-pointer p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fef0c7] text-[#d97706]">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-500">In Progress</div>
              <div className="mt-0.5 text-2xl font-extrabold text-slate-900">
                {String(inProgressProcCount).padStart(2, '0')}
              </div>
              <div className="text-[10px] font-semibold text-slate-500">Active in OT</div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setProcFilterModal({
              title: 'Completed Surgeries',
              list: procedures.filter((p) => p.status === 'Completed'),
            })
          }
          className="kpi-soft bg-[#effcf6] border-[#d7f7e7] cursor-pointer p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#d4f5e4] text-[#10b981]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-500">Completed</div>
              <div className="mt-0.5 text-2xl font-extrabold text-slate-900">
                {String(completedProcCount).padStart(2, '0')}
              </div>
              <div className="text-[10px] font-semibold text-slate-500">Zero complications</div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setProcFilterModal({ title: 'OT Utilization Schedule', list: procedures })}
          className="kpi-soft col-span-2 bg-[#eef9ff] border-[#d9f0ff] cursor-pointer p-4 text-left md:col-span-1"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#d6eeff] text-[#0284c7]">
              <BedDouble className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="text-[11px] font-semibold text-slate-500">OT Utilization</div>
              <div className="mt-0.5 text-2xl font-extrabold text-slate-900">{otUtilPct}%</div>
              <div className="text-[10px] font-semibold text-slate-500">
                {otInUse + otScheduled} of {INITIAL_OT_STATUS.length} OTs booked
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* Middle Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="soft-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-7">
          <div>
            <div className="mb-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f3ff] text-[#3b82f6]">
                  <Calendar className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Today&apos;s Procedure Schedule</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowScheduleModal(true)}
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-800"
              >
                View Full Schedule <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="soft-table-head text-[11px] font-bold text-slate-500">
                    <th className="rounded-l-xl px-3 py-2.5">Time</th>
                    <th className="px-3 py-2.5">Patient</th>
                    <th className="px-3 py-2.5">Procedure</th>
                    <th className="px-3 py-2.5">OT</th>
                    <th className="px-3 py-2.5">Surgeon</th>
                    <th className="rounded-r-xl px-3 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-3 font-medium text-slate-500 whitespace-nowrap">
                        {item.time}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              AVATAR_TONES[idx % AVATAR_TONES.length]
                            }`}
                          >
                            {item.patient.charAt(0)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenPatient(item.patient)}
                            className="font-bold text-sky-700 hover:underline"
                          >
                            {item.patient}
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-semibold text-slate-800">{item.procedure}</td>
                      <td className="px-3 py-3 font-semibold text-slate-600">{item.ot}</td>
                      <td className="px-3 py-3 font-medium text-slate-600">{item.surgeon}</td>
                      <td className="px-3 py-3 text-right">
                        <StatusPill status={item.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#d7f7e7] bg-[#effcf6] px-3.5 py-2.5 text-xs">
            <span className="flex items-center gap-2 font-semibold text-slate-700">
              <Droplets className="h-4 w-4 text-[#10b981]" />
              Blood Bank Readiness: 8 PRBC &amp; 4 FFP Crossmatched
            </span>
            <span className="font-bold text-[#15803d]">Anesthesia Team On Floor</span>
          </div>
        </section>

        <section className="soft-card rounded-2xl p-5 lg:col-span-5">
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f9f0] text-[#10b981]">
                <BedDouble className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">OT (Operating Theatre) Status</h2>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">4 Theatres</span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            {INITIAL_OT_STATUS.map((ot) => {
              const cardBg =
                ot.status === 'In Use'
                  ? 'bg-[#effcf6] border-[#d7f7e7]'
                  : ot.status === 'Scheduled'
                    ? 'bg-[#eff7ff] border-[#e1effe]'
                    : ot.id === 'OT-3'
                      ? 'bg-[#f6f2ff] border-[#ebe2ff]'
                      : 'bg-slate-50 border-slate-200/70';

              return (
                <button
                  type="button"
                  key={ot.id}
                  onClick={() =>
                    setProcFilterModal({
                      title: `${ot.name} — ${ot.status}`,
                      list: procedures.filter((p) => p.ot === ot.name),
                    })
                  }
                  className={`flex cursor-pointer flex-col items-center justify-between rounded-2xl border p-3 text-center transition hover:brightness-97 ${cardBg}`}
                >
                  <div className="flex flex-col items-center">
                    <div className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-sky-600 shadow-2xs">
                      <Scissors className="h-4 w-4" />
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">{ot.name}</div>
                    <div className="mt-1">
                      <StatusPill status={ot.status} />
                    </div>
                  </div>
                  <div className="mt-2.5">
                    <div className="text-xs font-bold text-slate-800">
                      {ot.procedure ??
                        (ot.id === 'OT-3' ? 'Next: Arthroscopy' : 'Trauma Reserve')}
                    </div>
                    <div className="mt-1 flex items-center justify-center gap-1 text-[10px] font-medium text-slate-500">
                      <Clock className="h-3 w-3 shrink-0" />
                      <span>
                        {ot.timeSlot ?? (ot.id === 'OT-3' ? '03:30 PM Slot' : 'Sterile • Ready')}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom 3-Column Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="soft-card rounded-2xl p-5 lg:col-span-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f3e8ff] text-[#8b5cf6]">
              <BarChart3 className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              Procedure Trends <span className="text-xs font-normal text-slate-400">(7 Days)</span>
            </h2>
          </div>

          <div className="relative mt-4 flex">
            <div className="flex h-44 flex-col justify-between pr-2 pb-6 text-right text-[10px] font-semibold text-slate-400">
              <span>24</span>
              <span>18</span>
              <span>12</span>
              <span>6</span>
              <span>0</span>
            </div>
            <div className="relative flex-1">
              <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
                {[0, 1, 2, 3, 4].map((line) => (
                  <div
                    key={line}
                    className={`w-full ${
                      line === 4 ? 'border-b border-slate-200' : 'border-b border-dashed border-slate-100'
                    }`}
                  />
                ))}
              </div>
              <div className="relative flex h-44 items-end justify-between gap-2 px-1 pb-6">
                {TREND_DAYS.map((d, i) => {
                  const val = i === TREND_DAYS.length - 1 ? totalProcedures : d.val;
                  const isHov = hoveredTrendDay === d.day;
                  return (
                    <div
                      key={d.day}
                      onMouseEnter={() => setHoveredTrendDay(d.day)}
                      onMouseLeave={() => setHoveredTrendDay(null)}
                      className="relative flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-1"
                    >
                      {isHov && (
                        <div className="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 rounded-lg bg-slate-800 px-2 py-1 text-[10px] font-semibold whitespace-nowrap text-white shadow-md">
                          {d.day}: {val} cases
                        </div>
                      )}
                      <span className="text-[10px] font-bold text-slate-600">{val}</span>
                      <div
                        className={`w-full max-w-7 rounded-t-md bg-gradient-to-b transition-opacity ${d.bar} ${
                          hoveredTrendDay !== null && !isHov ? 'opacity-55' : 'opacity-100'
                        }`}
                        style={{ height: `${Math.min(120, (val / 24) * 120)}px` }}
                      />
                      <span className="absolute -bottom-6 text-[10px] font-semibold text-slate-400">
                        {d.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="soft-card rounded-2xl p-5 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f3ff] text-[#3b82f6]">
                <Layers className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">Top Procedures</h2>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">This Month</span>
          </div>

          <div className="space-y-3">
            {TOP_PROCEDURES.map((tp) => (
              <div key={tp.name} className="grid grid-cols-12 items-center gap-2 text-xs">
                <div className="col-span-5 truncate font-bold text-slate-700">{tp.name}</div>
                <div className="col-span-5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${tp.bar}`}
                    style={{ width: `${tp.pct}%` }}
                  />
                </div>
                <div className="col-span-2 text-right font-extrabold text-slate-800">
                  {String(tp.count).padStart(2, '0')}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="soft-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-4">
          <div>
            <div className="mb-3.5 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#fff1f4] text-[#e11d48]">
                <HeartPulse className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">Post-Operative Care</h2>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPostOpFilter('Recovery');
                  setShowPostOpModal(true);
                }}
                className="cursor-pointer rounded-xl border border-[#e1effe] bg-[#eff7ff] p-3 text-center transition hover:brightness-97"
              >
                <BedDouble className="mx-auto h-5 w-5 text-[#3b82f6]" />
                <div className="mt-1.5 text-[10px] font-semibold text-slate-500">Recovery</div>
                <div className="mt-0.5 text-xl font-extrabold text-slate-900">28</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPostOpFilter('Observation');
                  setShowPostOpModal(true);
                }}
                className="cursor-pointer rounded-xl border border-[#ebe2ff] bg-[#f6f2ff] p-3 text-center transition hover:brightness-97"
              >
                <Hourglass className="mx-auto h-5 w-5 text-[#8b5cf6]" />
                <div className="mt-1.5 text-[10px] font-semibold text-slate-500">Observation</div>
                <div className="mt-0.5 text-xl font-extrabold text-slate-900">06</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPostOpFilter('Discharged');
                  setShowPostOpModal(true);
                }}
                className="cursor-pointer rounded-xl border border-[#d7f7e7] bg-[#effcf6] p-3 text-center transition hover:brightness-97"
              >
                <CheckCircle2 className="mx-auto h-5 w-5 text-[#10b981]" />
                <div className="mt-1.5 text-[10px] font-semibold text-slate-500">Discharged</div>
                <div className="mt-0.5 text-xl font-extrabold text-slate-900">14</div>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setPostOpFilter('All');
              setShowPostOpModal(true);
            }}
            className="mt-4 flex w-full items-center justify-between rounded-xl border border-[#e1effe] bg-[#eff7ff] px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:brightness-97"
          >
            <span className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-[#3b82f6]" />
              Post-Op Patient List
            </span>
            <ArrowRight className="h-4 w-4 text-[#3b82f6]" />
          </button>
        </section>
      </div>

      {/* Modals */}
      <Modal
        open={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        title="Schedule Surgical Procedure"
        subtitle="Assign an Operating Theatre and surgical team"
      >
        <form onSubmit={handleSchedule} className="space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Patient Name</label>
            <input
              type="text"
              required
              value={newPatient}
              onChange={(e) => setNewPatient(e.target.value)}
              placeholder="e.g. Ramesh V."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Procedure</label>
              <input
                type="text"
                value={newProc}
                onChange={(e) => setNewProc(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Surgeon</label>
              <input
                type="text"
                value={newSurgeon}
                onChange={(e) => setNewSurgeon(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Operating Theatre</label>
              <select
                value={newOt}
                onChange={(e) => setNewOt(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
              >
                <option>OT-1</option>
                <option>OT-2</option>
                <option>OT-3</option>
                <option>OT-4</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Time</label>
              <input
                type="text"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowScheduleModal(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-white"
            >
              Confirm Schedule
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={showPostOpModal}
        onClose={() => setShowPostOpModal(false)}
        title={`Post-Operative Care — ${postOpFilter}`}
        subtitle="Active PACU & Post-Op Trauma Monitoring"
      >
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Recovery', 'Observation', 'Discharged'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setPostOpFilter(tab)}
                className={`rounded-full px-3 py-1 font-bold ${
                  postOpFilter === tab
                    ? 'bg-sky-500 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {[
              { name: 'Manoj Tiwari', proc: 'External Fixation – Tibia', cat: 'Recovery', status: 'Recovery Bay 2 • Vitals Stable' },
              { name: 'Sonia M.', proc: 'Lap Appendectomy', cat: 'Observation', status: 'Observation • Pain Controlled' },
              { name: 'Vikram D.', proc: 'Wrist Fixation', cat: 'Discharged', status: 'Discharged • Summary Issued' },
              { name: 'Anand K.', proc: 'ORIF – Clavicle', cat: 'Recovery', status: 'Recovery Bay 4 • Monitoring' },
            ]
              .filter((item) => postOpFilter === 'All' || item.cat === postOpFilter)
              .map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
                >
                  <div>
                    <div className="font-bold text-slate-900">{item.name}</div>
                    <div className="text-slate-500">{item.proc}</div>
                  </div>
                  <span className="rounded-full bg-[#dcfce7] px-2.5 py-1 font-semibold text-[#15803d]">
                    {item.status}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </Modal>
      <Modal
        open={Boolean(procFilterModal)}
        onClose={() => setProcFilterModal(null)}
        title={procFilterModal?.title ?? 'Procedures'}
        subtitle="Active surgical schedule details"
      >
        <div className="space-y-2.5 text-xs">
          {procFilterModal?.list.length ? (
            procFilterModal.list.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
              >
                <div>
                  <div className="font-bold text-slate-900">
                    {p.patient} — {p.procedure}
                  </div>
                  <div className="text-slate-500">
                    {p.time} • {p.ot} • {p.surgeon}
                  </div>
                </div>
                <StatusPill status={p.status} />
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 text-center text-slate-600">
              <div className="font-bold text-emerald-700">Sterile &amp; Ready for Trauma Reserve</div>
              <div className="mt-1 text-[11px]">
                Anesthesia workstation, C-Arm &amp; trauma surgical tray prepped.
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
