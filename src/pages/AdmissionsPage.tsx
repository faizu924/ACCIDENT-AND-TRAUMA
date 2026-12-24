import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BedDouble,
  Brain,
  Building2,
  CalendarCheck,
  ClipboardList,
  Home,
  Hourglass,
  LogOut,
  Plus,
  RefreshCw,
  Scissors,
  Search,
  Stethoscope,
  UserPlus,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { StatusPill } from '../components/StatusPill';
import { WARD_BED_STATUS } from '../data/mockData';
import { getLast7DayLabels } from '../utils/dateHelpers';
import type { AdmissionRecord, PatientRecord } from '../types/hospital';

interface AdmissionsPageProps {
  admissions: AdmissionRecord[];
  onAddAdmission: (record: AdmissionRecord) => void;
  onOpenPatient: (nameOrId: string, fallback?: Partial<PatientRecord>) => void;
}

const AVATAR_TONES = [
  'bg-[#e0f2fe] text-[#0284c7]',
  'bg-[#dcfce7] text-[#15803d]',
  'bg-[#f3e8ff] text-[#7e22ce]',
  'bg-[#ffe4e8] text-[#e11d48]',
  'bg-[#fef3c7] text-[#b45309]',
];

const LAST_7_ADM = getLast7DayLabels();
const ADMISSION_TRENDS = [
  { day: LAST_7_ADM[0], adm: 8, dis: 6 },
  { day: LAST_7_ADM[1], adm: 12, dis: 9 },
  { day: LAST_7_ADM[2], adm: 10, dis: 8 },
  { day: LAST_7_ADM[3], adm: 17, dis: 13 },
  { day: LAST_7_ADM[4], adm: 11, dis: 9 },
  { day: LAST_7_ADM[5], adm: 14, dis: 10 },
  { day: LAST_7_ADM[6], adm: 12, dis: 9 },
];

export const AdmissionsPage: React.FC<AdmissionsPageProps> = ({
  admissions,
  onAddAdmission,
  onOpenPatient,
}) => {
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [detailModal, setDetailModal] = useState<null | 'wards' | 'discharges'>(null);
  const [selectedWard, setSelectedWard] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [newDept, setNewDept] = useState('General Medicine');
  const [newRoom, setNewRoom] = useState('W-204 / B-2');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return admissions.filter(
      (a) =>
        !q ||
        a.admissionNo.toLowerCase().includes(q) ||
        a.patientName.toLowerCase().includes(q) ||
        a.department.toLowerCase().includes(q)
    );
  }, [admissions, search]);

  const totalWardBeds = WARD_BED_STATUS.reduce((s, w) => s + w.total, 0);
  const occupiedWardBeds = WARD_BED_STATUS.reduce((s, w) => s + w.occupied, 0);
  const availableWardBeds = totalWardBeds - occupiedWardBeds;
  const occupancyPct = totalWardBeds ? Math.round((occupiedWardBeds / totalWardBeds) * 100) : 0;
  const occArc = (occupancyPct / 100) * 238.76;
  const [hoveredAdmDay, setHoveredAdmDay] = useState<number | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddAdmission({
      admissionNo: `ADM${10456 + admissions.length}`,
      patientName: newName.trim(),
      age: 35,
      sex: 'M',
      department: newDept,
      roomBed: newRoom,
      status: 'Admitted',
      admittedDate: 'Dec 21, 2026',
    });
    setNewName('');
    setShowModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e6f3ff] text-[#3b82f6]">
            <BedDouble className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">Admissions</h1>
            <p className="text-xs font-medium text-slate-500">
              IPD Admissions • Bed Management • Ward &amp; Room • Discharge Planning
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-80 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Patient ID, Name, or Admission No..."
              className="w-full rounded-xl border border-slate-200/80 bg-white py-2 pr-4 pl-10 text-xs font-medium text-slate-700 focus:border-sky-300 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:brightness-105"
          >
            <Plus className="h-4 w-4" />
            New Admission
          </button>
        </div>
      </div>

      {/* 5 Pastel KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-5">
        <button
          type="button"
          onClick={() => setSearch('')}
          className="kpi-soft bg-[#eff7ff] border-[#e1effe] cursor-pointer p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#dceeff] text-[#3b82f6]">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-500">New Admissions</div>
              <div className="mt-0.5 text-2xl font-extrabold text-slate-900">
                {String(admissions.length).padStart(2, '0')}
              </div>
              <div className="text-[10px] font-semibold text-slate-500">Today&apos;s IPD intake</div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setDetailModal('wards')}
          className="kpi-soft bg-[#f6f2ff] border-[#ebe2ff] cursor-pointer p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#eadfff] text-[#8b5cf6]">
              <BedDouble className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-500">Total Beds</div>
              <div className="mt-0.5 text-2xl font-extrabold text-slate-900">{totalWardBeds}</div>
              <div className="text-[10px] font-semibold text-slate-500">Across 4 trauma wards</div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setDetailModal('wards')}
          className="kpi-soft bg-[#effcf6] border-[#d7f7e7] cursor-pointer p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#d4f5e4] text-[#10b981]">
              <BedDouble className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-500">Available Beds</div>
              <div className="mt-0.5 text-2xl font-extrabold text-slate-900">{availableWardBeds}</div>
              <div className="text-[10px] font-semibold text-slate-500">Ready for allocation</div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setDetailModal('wards')}
          className="kpi-soft bg-[#fff1f4] border-[#ffe3ea] cursor-pointer p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ffe0e8] text-[#e11d48]">
              <BedDouble className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-500">Occupied Beds</div>
              <div className="mt-0.5 flex items-center gap-2">
                <span className="text-2xl font-extrabold text-slate-900">{occupiedWardBeds}</span>
                <span className="rounded-full bg-[#ffe0e8] px-2 py-0.5 text-[10px] font-bold text-[#e11d48]">
                  {occupancyPct}%
                </span>
              </div>
              <div className="text-[10px] font-semibold text-slate-500">Normal capacity</div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setDetailModal('discharges')}
          className="kpi-soft col-span-2 bg-[#eef9ff] border-[#d9f0ff] cursor-pointer p-4 text-left md:col-span-1"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#d6eeff] text-[#0284c7]">
              <LogOut className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-500">Discharges (Today)</div>
              <div className="mt-0.5 text-2xl font-extrabold text-slate-900">08</div>
              <div className="text-[10px] font-semibold text-slate-500">6 more planned</div>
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
                  <BedDouble className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Recent Admissions</h2>
              </div>
              <button
                type="button"
                onClick={() => setSearch('')}
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-800"
              >
                Show All <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="soft-table-head text-[11px] font-bold text-slate-500">
                    <th className="rounded-l-xl px-3 py-2.5">Admission No.</th>
                    <th className="px-3 py-2.5">Patient Name</th>
                    <th className="px-3 py-2.5">Age / Sex</th>
                    <th className="px-3 py-2.5">Department</th>
                    <th className="px-3 py-2.5">Room / Bed</th>
                    <th className="rounded-r-xl px-3 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((a, idx) => (
                    <tr key={a.admissionNo} className="hover:bg-slate-50/70">
                      <td className="px-3 py-3 font-semibold text-slate-500">{a.admissionNo}</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              AVATAR_TONES[idx % AVATAR_TONES.length]
                            }`}
                          >
                            {a.patientName.charAt(0)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onOpenPatient(a.patientName, {
                                id: a.admissionNo,
                                name: a.patientName,
                                age: a.age,
                                sex: a.sex,
                                department: a.department,
                                visitType: 'IPD',
                              })
                            }
                            className="font-bold text-sky-700 hover:underline"
                          >
                            {a.patientName}
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-600">
                        {a.age} / {a.sex}
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-700">{a.department}</td>
                      <td className="px-3 py-3 font-semibold text-slate-800">{a.roomBed}</td>
                      <td className="px-3 py-3 text-right">
                        <StatusPill status={a.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-3.5 sm:grid-cols-3">
            <div className="rounded-xl border border-[#e1effe] bg-[#eff7ff] px-3 py-2 text-xs">
              <span className="font-semibold text-slate-500">Trauma ICU: </span>
              <span className="font-bold text-slate-800">6 / 10 Beds</span>
            </div>
            <div className="rounded-xl border border-[#d7f7e7] bg-[#effcf6] px-3 py-2 text-xs">
              <span className="font-semibold text-slate-500">Step-Down HDU: </span>
              <span className="font-bold text-slate-800">8 / 12 Beds</span>
            </div>
            <div className="rounded-xl border border-[#fef0c7] bg-[#fff9eb] px-3 py-2 text-xs">
              <span className="font-semibold text-slate-500">Pending Allocation: </span>
              <span className="font-bold text-[#b45309]">1 Case</span>
            </div>
          </div>
        </section>

        <div className="space-y-4 lg:col-span-5">
          <section className="soft-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f9f0] text-[#10b981]">
                  <BedDouble className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Bed Occupancy</h2>
              </div>
              <span className="text-[11px] font-semibold text-emerald-600">Target &lt; 85%</span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="relative h-28 w-28 shrink-0">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#f1f5f9" strokeWidth="13" />
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#60a5fa"
                    strokeWidth="13"
                    strokeDasharray={`${occArc} 239`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-xl font-extrabold text-slate-900">{occupancyPct}%</span>
                  <span className="text-[11px] font-semibold text-slate-400">Occupied</span>
                </div>
              </div>

              <div className="flex-1 space-y-2 text-xs sm:text-sm">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#60a5fa]" />
                    Occupied
                  </span>
                  <span className="font-bold text-slate-900">{occupiedWardBeds}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#6ee7b7]" />
                    Available
                  </span>
                  <span className="font-bold text-slate-900">{availableWardBeds}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                    Total Beds
                  </span>
                  <span className="font-bold text-slate-900">{totalWardBeds}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="soft-card rounded-2xl p-5">
            <div className="mb-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f3e8ff] text-[#8b5cf6]">
                  <Building2 className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Bed Status by Ward</h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailModal('wards')}
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-800"
              >
                View Details <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {WARD_BED_STATUS.map((w, idx) => {
                const Icon =
                  idx === 0 ? Stethoscope : idx === 1 ? Scissors : idx === 2 ? BedDouble : Brain;
                const pct = Math.round((w.occupied / w.total) * 100);
                const barColor =
                  w.color === 'emerald'
                    ? 'bg-emerald-400'
                    : w.color === 'sky'
                      ? 'bg-sky-400'
                      : w.color === 'teal'
                        ? 'bg-teal-400'
                        : 'bg-violet-400';
                const cardBg =
                  w.color === 'emerald'
                    ? 'bg-[#effcf6] border-[#d7f7e7]'
                    : w.color === 'sky'
                      ? 'bg-[#eff7ff] border-[#e1effe]'
                      : w.color === 'teal'
                        ? 'bg-[#eef9ff] border-[#d9f0ff]'
                        : 'bg-[#f6f2ff] border-[#ebe2ff]';

                return (
                  <button
                    type="button"
                    key={w.ward}
                    onClick={() => {
                      setSelectedWard(w.ward);
                      setDetailModal('wards');
                    }}
                    className={`cursor-pointer rounded-2xl border p-3 text-left transition hover:brightness-97 ${cardBg}`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                      <span className="leading-tight">{w.ward}</span>
                    </div>
                    <div className="mt-2 text-sm font-extrabold text-slate-900">
                      {w.occupied}{' '}
                      <span className="text-xs font-semibold text-slate-400">/ {w.total}</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="soft-card rounded-2xl p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f3ff] text-[#3b82f6]">
                <BarChart3 className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Admission &amp; Discharge Trends{' '}
                <span className="text-xs font-normal text-slate-400">(7 Days)</span>
              </h2>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#6ee7b7]" />
                Admissions
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#60a5fa]" />
                Discharges
              </span>
            </div>
          </div>

          <div className="relative mt-3 flex">
            {/* Y-Axis */}
            <div className="flex h-44 flex-col justify-between pr-2.5 pb-6 text-right text-[10px] font-semibold text-slate-400">
              <span>20</span>
              <span>15</span>
              <span>10</span>
              <span>5</span>
              <span>0</span>
            </div>

            {/* Chart Area */}
            <div className="relative flex-1">
              {/* Dashed Gridlines */}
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

              {/* Bars */}
              <div className="relative flex h-44 items-end justify-between gap-2 px-2 pb-6">
                {ADMISSION_TRENDS.map((t, idx) => {
                  const isHov = hoveredAdmDay === idx;
                  return (
                    <div
                      key={t.day}
                      onMouseEnter={() => setHoveredAdmDay(idx)}
                      onMouseLeave={() => setHoveredAdmDay(null)}
                      className="relative flex h-full flex-1 cursor-pointer items-end justify-center gap-1.5"
                    >
                      {isHov && (
                        <div className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 rounded-lg bg-slate-800 px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap text-white shadow-md">
                          {t.day}: {t.adm} Adm • {t.dis} Dis
                        </div>
                      )}
                      <div
                        className={`w-4 rounded-t-md bg-gradient-to-t from-emerald-500 to-teal-400 transition-opacity ${
                          hoveredAdmDay !== null && !isHov ? 'opacity-55' : 'opacity-100'
                        }`}
                        style={{ height: `${(t.adm / 20) * 140}px` }}
                      />
                      <div
                        className={`w-4 rounded-t-md bg-gradient-to-t from-sky-500 to-cyan-400 transition-opacity ${
                          hoveredAdmDay !== null && !isHov ? 'opacity-55' : 'opacity-100'
                        }`}
                        style={{ height: `${(t.dis / 20) * 140}px` }}
                      />
                      <span className="absolute -bottom-6 text-[11px] font-semibold text-slate-500">
                        {t.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="soft-card rounded-2xl p-5 lg:col-span-5">
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f9f0] text-[#10b981]">
                <ClipboardList className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">Discharge Planning</h2>
            </div>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-800"
            >
              Show All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            <button
              type="button"
              onClick={() => setDetailModal('discharges')}
              className="cursor-pointer rounded-2xl border border-[#d7f7e7] bg-[#effcf6] p-3 text-center transition hover:brightness-97"
            >
              <CalendarCheck className="mx-auto h-5 w-5 text-[#10b981]" />
              <div className="mt-1.5 text-[10px] font-semibold text-slate-500">
                Planned Discharges
              </div>
              <div className="mt-1 text-xl font-extrabold text-slate-900">14</div>
            </button>
            <button
              type="button"
              onClick={() => setDetailModal('discharges')}
              className="cursor-pointer rounded-2xl border border-[#ebe2ff] bg-[#f6f2ff] p-3 text-center transition hover:brightness-97"
            >
              <Hourglass className="mx-auto h-5 w-5 text-[#8b5cf6]" />
              <div className="mt-1.5 text-[10px] font-semibold text-slate-500">Under Review</div>
              <div className="mt-1 text-xl font-extrabold text-slate-900">06</div>
            </button>
            <button
              type="button"
              onClick={() => setDetailModal('discharges')}
              className="cursor-pointer rounded-2xl border border-[#e1effe] bg-[#eff7ff] p-3 text-center transition hover:brightness-97"
            >
              <Home className="mx-auto h-5 w-5 text-[#3b82f6]" />
              <div className="mt-1.5 text-[10px] font-semibold text-slate-500">Avg. Stay</div>
              <div className="mt-1 text-lg font-extrabold text-slate-900">4.8 Days</div>
            </button>
            <button
              type="button"
              onClick={() => setDetailModal('discharges')}
              className="cursor-pointer rounded-2xl border border-[#fef0c7] bg-[#fff9eb] p-3 text-center transition hover:brightness-97"
            >
              <RefreshCw className="mx-auto h-5 w-5 text-[#d97706]" />
              <div className="mt-1.5 text-[10px] font-semibold text-slate-500">Bed Turnover</div>
              <div className="mt-1 text-xl font-extrabold text-slate-900">2.1</div>
            </button>
          </div>
        </section>
      </div>

      {/* Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="New IPD Admission"
        subtitle="Admit a trauma or emergency patient to an inpatient ward"
      >
        <form onSubmit={handleCreate} className="space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Patient Name</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Anand K."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Department</label>
              <select
                value={newDept}
                onChange={(e) => setNewDept(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
              >
                <option>General Medicine</option>
                <option>General Surgery</option>
                <option>Orthopedics</option>
                <option>Neuro Surgery</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Room / Bed</label>
              <input
                type="text"
                value={newRoom}
                onChange={(e) => setNewRoom(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-white"
            >
              Admit Patient
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        open={detailModal === 'wards'}
        onClose={() => {
          setDetailModal(null);
          setSelectedWard(null);
        }}
        title={selectedWard ? `${selectedWard} — Ward Details` : 'Ward Bed Allocation Details'}
        subtitle="Real-time bed availability & admitted patients"
      >
        <div className="space-y-3 text-xs">
          {WARD_BED_STATUS.filter((w) => !selectedWard || w.ward === selectedWard).map((w) => (
            <div
              key={w.ward}
              className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
            >
              <div>
                <div className="font-bold text-slate-900">{w.ward}</div>
                <div className="text-slate-500">
                  {w.occupied} Occupied • {w.total - w.occupied} Available (Total {w.total})
                </div>
              </div>
              <span className="rounded-full bg-[#dcfce7] px-2.5 py-1 font-bold text-[#15803d]">
                {Math.round((w.occupied / w.total) * 100)}% Full
              </span>
            </div>
          ))}

          {selectedWard && (
            <div className="space-y-2 pt-1">
              <div className="text-[11px] font-bold text-slate-500 uppercase">
                Admitted Patients in {selectedWard}
              </div>
              {admissions
                .filter((a) => a.department === selectedWard)
                .map((a) => (
                  <div
                    key={a.admissionNo}
                    className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5"
                  >
                    <div>
                      <span className="font-bold text-slate-900">{a.patientName}</span>{' '}
                      <span className="text-slate-400">({a.admissionNo})</span>
                      <div className="text-[11px] text-slate-500">Room / Bed: {a.roomBed}</div>
                    </div>
                    <StatusPill status={a.status} />
                  </div>
                ))}
            </div>
          )}
        </div>
      </Modal>

      <Modal
        open={detailModal === 'discharges'}
        onClose={() => setDetailModal(null)}
        title="Planned Discharges (Today)"
        subtitle="Patients cleared for discharge or awaiting final billing summary"
      >
        <div className="space-y-2.5 text-xs">
          {[
            { name: 'Ramesh V.', ward: 'W-202 / B-1', status: 'Summary Ready' },
            { name: 'Sonia M.', ward: 'W-204 / B-3', status: 'Pharmacy Cleared' },
            { name: 'Vikram D.', ward: 'W-205 / B-2', status: 'Under Ortho Review' },
          ].map((d) => (
            <div
              key={d.name}
              className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
            >
              <div>
                <div className="font-bold text-slate-900">{d.name}</div>
                <div className="text-slate-500">{d.ward}</div>
              </div>
              <span className="rounded-full bg-[#e0f2fe] px-2.5 py-1 font-bold text-[#0369a1]">
                {d.status}
              </span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
