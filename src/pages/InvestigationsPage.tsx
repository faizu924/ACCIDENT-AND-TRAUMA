import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Eye,
  FlaskConical,
  Gauge,
  Hourglass,
  Monitor,
  Plus,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { StatusPill } from '../components/StatusPill';
import { INITIAL_INVESTIGATION_SCHEDULE } from '../data/mockData';
import { getLast7DayLabels } from '../utils/dateHelpers';
import type { InvestigationOrder, PatientRecord } from '../types/hospital';

interface InvestigationsPageProps {
  orders: InvestigationOrder[];
  onAddOrder: (order: InvestigationOrder) => void;
  onOpenPatient: (nameOrId: string, fallback?: Partial<PatientRecord>) => void;
}

const AVATAR_COLORS = [
  'bg-[#e0f2fe] text-[#0284c7]',
  'bg-[#dcfce7] text-[#15803d]',
  'bg-[#f3e8ff] text-[#7e22ce]',
  'bg-[#ffe4e8] text-[#e11d48]',
  'bg-[#fef3c7] text-[#b45309]',
];

const TAT_DAYS = getLast7DayLabels();
const IMAGING_TAT = [50, 40, 35, 44, 40, 47, 43];
const LAB_TAT = [20, 22, 16, 20, 16, 16, 18];

export const InvestigationsPage: React.FC<InvestigationsPageProps> = ({
  orders,
  onAddOrder,
  onOpenPatient,
}) => {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All Departments');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [selectedOrder, setSelectedOrder] = useState<InvestigationOrder | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showModalityModal, setShowModalityModal] = useState(false);

  const [newPatient, setNewPatient] = useState('');
  const [newTests, setNewTests] = useState('CT Scan (Head)');
  const [newDept, setNewDept] = useState('Trauma Care');

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const mDept = deptFilter === 'All Departments' || o.department === deptFilter;
      const mStatus = statusFilter === 'All Status' || o.status === statusFilter;
      const mSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.patientName.toLowerCase().includes(q) ||
        o.tests.toLowerCase().includes(q);
      return mDept && mStatus && mSearch;
    });
  }, [orders, deptFilter, statusFilter, search]);

  const totalOrders = orders.length;
  const inProgressCount = orders.filter((o) => o.status === 'In Progress').length;
  const completedCount = orders.filter((o) => o.status === 'Completed').length;
  const pendingCount = orders.filter((o) => o.status === 'Pending' || o.status === 'Scheduled').length;
  const abnormalCount = orders.filter((o) => o.isAbnormal).length;

  const compPct = totalOrders ? Math.round((completedCount / totalOrders) * 100) : 0;
  const progPct = totalOrders ? Math.round((inProgressCount / totalOrders) * 100) : 0;
  const pendPct = totalOrders ? Math.max(0, 100 - compPct - progPct) : 0;

  const donutCirc = 238.76;
  const compArc = (compPct / 100) * donutCirc;
  const progArc = (progPct / 100) * donutCirc;
  const pendArc = (pendPct / 100) * donutCirc;
  const [hoveredTatIdx, setHoveredTatIdx] = useState<number | null>(null);

  const kpis = [
    {
      label: 'Total Orders (Today)',
      value: String(totalOrders).padStart(2, '0'),
      sub: 'Live lab & imaging',
      icon: ClipboardList,
      cardBg: 'bg-[#eff7ff] border-[#e1effe]',
      iconBg: 'bg-[#dceeff] text-[#3b82f6]',
    },
    {
      label: 'In Progress',
      value: String(inProgressCount).padStart(2, '0'),
      sub: 'Lab & Radiology',
      icon: FlaskConical,
      cardBg: 'bg-[#f6f2ff] border-[#ebe2ff]',
      iconBg: 'bg-[#eadfff] text-[#8b5cf6]',
    },
    {
      label: 'Completed',
      value: String(completedCount).padStart(2, '0'),
      sub: 'Reports verified',
      icon: CheckCircle2,
      cardBg: 'bg-[#effcf6] border-[#d7f7e7]',
      iconBg: 'bg-[#d4f5e4] text-[#10b981]',
    },
    {
      label: 'Pending / Scheduled',
      value: String(pendingCount).padStart(2, '0'),
      sub: 'Sample / Scan queue',
      icon: Hourglass,
      cardBg: 'bg-[#fff9eb] border-[#fef0c7]',
      iconBg: 'bg-[#fef0c7] text-[#d97706]',
    },
    {
      label: 'Abnormal Results',
      value: String(abnormalCount).padStart(2, '0'),
      sub: 'Flagged for review',
      icon: AlertTriangle,
      cardBg: 'bg-[#fff1f4] border-[#ffe3ea]',
      iconBg: 'bg-[#ffe0e8] text-[#e11d48]',
    },
  ];

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatient.trim()) return;
    onAddOrder({
      id: `INV${1001 + orders.length}`,
      patientName: newPatient.trim(),
      patientId: 'BLH10461',
      age: 34,
      sex: 'M',
      tests: newTests,
      department: newDept,
      status: 'Pending',
      orderedAt: '10:52 AM',
      resultSummary: 'Order queued for sample collection / imaging.',
    });
    setNewPatient('');
    setShowNewModal(false);
  };

  const toSvgPoints = (values: number[]) =>
    values
      .map((val, idx) => {
        const x = 42 + idx * 66;
        const y = 135 - (val / 60) * 110;
        return `${x},${y}`;
      })
      .join(' ');

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3e8ff] text-[#8b5cf6]">
            <FlaskConical className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">Investigations</h1>
            <p className="text-xs font-medium text-slate-500">
              Lab Tests • Imaging • Test Orders • Results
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
              placeholder="Search by Patient ID, Name, or Test..."
              className="w-full rounded-xl border border-slate-200/80 bg-white py-2 pr-4 pl-10 text-xs font-medium text-slate-700 focus:border-sky-300 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:brightness-105"
          >
            <Plus className="h-4 w-4" />
            New Test Order
          </button>
        </div>
      </div>

      {/* 5 Pastel KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const nextStatus =
            kpi.label === 'In Progress'
              ? 'In Progress'
              : kpi.label === 'Completed'
                ? 'Completed'
                : kpi.label === 'Pending / Scheduled'
                  ? 'Pending'
                  : 'All Status';
          return (
            <button
              type="button"
              key={kpi.label}
              onClick={() => setStatusFilter(nextStatus)}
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
        {/* Table */}
        <section className="soft-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-8">
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f3ff] text-[#3b82f6]">
                  <ClipboardList className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  Investigation Orders <span className="font-normal text-slate-400">(Today)</span>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 focus:outline-none"
                >
                  <option>All Departments</option>
                  <option>Trauma Care</option>
                  <option>Neuro Surgery</option>
                  <option>General Surgery</option>
                  <option>Orthopedics</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 focus:outline-none"
                >
                  <option>All Status</option>
                  <option>In Progress</option>
                  <option>Pending</option>
                  <option>Scheduled</option>
                  <option>Completed</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setDeptFilter('All Departments');
                    setStatusFilter('All Status');
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-100 bg-sky-50 text-sky-600 hover:bg-sky-100"
                  title="Reset Filters"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="soft-table-head text-[11px] font-bold text-slate-500">
                    <th className="rounded-l-xl px-3 py-2.5">#</th>
                    <th className="px-3 py-2.5">Patient</th>
                    <th className="px-3 py-2.5">Age / Sex</th>
                    <th className="px-3 py-2.5">Test(s)</th>
                    <th className="px-3 py-2.5">Department</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="rounded-r-xl px-3 py-2.5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((o, idx) => (
                    <tr key={o.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-3 font-semibold text-slate-500">{o.id}</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              AVATAR_COLORS[idx % AVATAR_COLORS.length]
                            }`}
                          >
                            {o.patientName.charAt(0)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenPatient(o.patientId, { name: o.patientName })}
                            className="font-bold text-sky-700 hover:underline"
                          >
                            {o.patientName}
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-600">
                        {o.age} / {o.sex}
                      </td>
                      <td className="px-3 py-3 font-semibold text-slate-800">{o.tests}</td>
                      <td className="px-3 py-3 font-medium text-slate-600">{o.department}</td>
                      <td className="px-3 py-3">
                        <StatusPill status={o.status} withDot />
                      </td>
                      <td className="px-3 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(o)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-sky-50 hover:text-sky-600"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ffe3ea] bg-[#fff1f4] px-3.5 py-2.5 text-xs">
            <span className="flex items-center gap-2 font-semibold text-slate-700">
              <AlertTriangle className="h-4 w-4 text-[#e11d48]" />
              Critical Lab Alert: Arun K. Hb 10.8 g/dL • Meena S. CT Head Preliminary Ready
            </span>
            <span className="font-bold text-[#e11d48]">Stat Priority</span>
          </div>
        </section>

        {/* Right Column */}
        <div className="space-y-4 lg:col-span-4">
          <section className="soft-card rounded-2xl p-5">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f3e8ff] text-[#8b5cf6]">
                <BarChart2 className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">Order Insights</h2>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="relative h-28 w-28 shrink-0">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#f1f5f9" strokeWidth="14" />
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#6ee7b7"
                    strokeWidth="14"
                    strokeDasharray={`${compArc} ${donutCirc}`}
                    strokeDashoffset="0"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#60a5fa"
                    strokeWidth="14"
                    strokeDasharray={`${progArc} ${donutCirc}`}
                    strokeDashoffset={-compArc}
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#fde047"
                    strokeWidth="14"
                    strokeDasharray={`${pendArc} ${donutCirc}`}
                    strokeDashoffset={-(compArc + progArc)}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-lg font-extrabold text-slate-900">{totalOrders}</span>
                  <span className="text-[11px] font-semibold text-slate-400">Orders</span>
                </div>
              </div>

              <div className="flex-1 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#34d399]" />
                    Completed
                  </span>
                  <span className="font-bold text-slate-900">
                    {compPct}% ({completedCount})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#60a5fa]" />
                    In Progress
                  </span>
                  <span className="font-bold text-slate-900">
                    {progPct}% ({inProgressCount})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#facc15]" />
                    Pending
                  </span>
                  <span className="font-bold text-slate-900">
                    {pendPct}% ({pendingCount})
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="soft-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f3ff] text-[#3b82f6]">
                  <Calendar className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Today&apos;s Schedule</h2>
              </div>
              <button
                type="button"
                onClick={() => setStatusFilter('Scheduled')}
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-800"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {INITIAL_INVESTIGATION_SCHEDULE.map((item, idx) => (
                <div key={item.time} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-sky-400 ring-4 ring-sky-50" />
                    <div>
                      <div>
                        <span className="font-bold text-slate-800">{item.time}</span>{' '}
                        <span className="font-semibold text-slate-700">{item.test}</span>{' '}
                        <span className="text-slate-400">({item.patientId})</span>
                      </div>
                      <div className="text-[10px] font-medium text-slate-400">
                        {idx === 0 ? 'MRI Suite 1' : idx === 1 ? 'CT Bay 2' : 'Digital X-Ray 1'}
                      </div>
                    </div>
                  </div>
                  <StatusPill status={item.status} />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="soft-card rounded-2xl p-5 lg:col-span-6">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f9f0] text-[#10b981]">
              <Gauge className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Turnaround Time (TAT)</h2>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex-1">
              <svg viewBox="0 0 470 165" className="w-full">
                {[0, 15, 30, 45, 60].map((tick) => {
                  const y = 135 - (tick / 60) * 110;
                  return (
                    <g key={tick}>
                      <line x1="36" y1={y} x2="455" y2={y} stroke="#f1f5f9" strokeDasharray="3 3" />
                      <text x="2" y={y + 4} fontSize="10" fill="#94a3b8" fontWeight="600">
                        {tick} min
                      </text>
                    </g>
                  );
                })}
                <polyline
                  fill="none"
                  stroke="#60a5fa"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={toSvgPoints(IMAGING_TAT)}
                />
                <polyline
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={toSvgPoints(LAB_TAT)}
                />
                {TAT_DAYS.map((day, i) => {
                  const x = 42 + i * 66;
                  return (
                    <g
                      key={day}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredTatIdx(i)}
                      onMouseLeave={() => setHoveredTatIdx(null)}
                    >
                      <circle
                        cx={x}
                        cy={135 - (IMAGING_TAT[i] / 60) * 110}
                        r={hoveredTatIdx === i ? '6' : '4'}
                        fill="#ffffff"
                        stroke="#60a5fa"
                        strokeWidth="2.5"
                      />
                      <circle
                        cx={x}
                        cy={135 - (LAB_TAT[i] / 60) * 110}
                        r={hoveredTatIdx === i ? '6' : '4'}
                        fill="#ffffff"
                        stroke="#34d399"
                        strokeWidth="2.5"
                      />
                      <text x={x - 16} y="156" fontSize="10" fill="#94a3b8" fontWeight="600">
                        {day}
                      </text>
                    </g>
                  );
                })}
              </svg>
              {hoveredTatIdx !== null && (
                <div className="mt-1 text-center text-[11px] font-semibold text-slate-600">
                  {TAT_DAYS[hoveredTatIdx]}: Imaging{' '}
                  <strong className="text-sky-600">{IMAGING_TAT[hoveredTatIdx]} min</strong> • Lab{' '}
                  <strong className="text-emerald-600">{LAB_TAT[hoveredTatIdx]} min</strong>
                </div>
              )}
            </div>

            <div className="flex gap-3 sm:w-36 sm:flex-col">
              <div className="flex-1 rounded-xl border border-[#e1effe] bg-[#eff7ff] p-3">
                <div className="text-[11px] font-semibold text-slate-500">Imaging TAT</div>
                <div className="mt-1 text-lg font-extrabold text-slate-900">45 min</div>
                <div className="text-[10px] font-medium text-sky-600">Target &lt; 60 min</div>
              </div>
              <div className="flex-1 rounded-xl border border-[#d7f7e7] bg-[#effcf6] p-3">
                <div className="text-[11px] font-semibold text-slate-500">Lab TAT</div>
                <div className="mt-1 text-lg font-extrabold text-slate-900">18 min</div>
                <div className="text-[10px] font-medium text-emerald-600">Target &lt; 25 min</div>
              </div>
            </div>
          </div>
        </section>

        <section className="soft-card rounded-2xl p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f3ff] text-[#3b82f6]">
                <Monitor className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Modality Utilization <span className="font-normal text-slate-400">(Today)</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowModalityModal(true)}
              className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-800"
            >
              View Details <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {[
              { name: 'X-Ray', pct: 78, count: '47 / 60', bar: 'from-sky-400 to-blue-400' },
              { name: 'CT Scan', pct: 68, count: '17 / 25', bar: 'from-violet-400 to-purple-400' },
              { name: 'MRI', pct: 60, count: '12 / 20', bar: 'from-emerald-400 to-teal-400' },
              {
                name: 'Ultrasound (USG)',
                pct: 83,
                count: '25 / 30',
                bar: 'from-amber-300 to-orange-300',
              },
            ].map((m) => (
              <div key={m.name} className="grid grid-cols-12 items-center gap-3 text-xs sm:text-sm">
                <div className="col-span-4 font-bold text-slate-700">{m.name}</div>
                <div className="col-span-5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${m.bar}`}
                    style={{ width: `${m.pct}%` }}
                  />
                </div>
                <div className="col-span-3 text-right text-xs font-bold text-slate-700">
                  {m.pct}% <span className="font-medium text-slate-400">({m.count})</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Modals */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `${selectedOrder.id} — ${selectedOrder.tests}` : 'Order Details'}
        subtitle={
          selectedOrder
            ? `Patient: ${selectedOrder.patientName} (${selectedOrder.patientId}) • Ordered ${selectedOrder.orderedAt}`
            : ''
        }
      >
        {selectedOrder && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <span className="font-semibold text-slate-600">
                Department: {selectedOrder.department}
              </span>
              <StatusPill status={selectedOrder.status} withDot />
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase">
                <Activity className="h-3.5 w-3.5 text-sky-500" />
                Preliminary / Final Notes
              </div>
              <p className="mt-1.5 text-slate-800">{selectedOrder.resultSummary}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="New Investigation Order"
        subtitle="Create a lab or imaging order for a trauma patient"
      >
        <form onSubmit={handleCreateOrder} className="space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Patient Name</label>
            <input
              type="text"
              required
              value={newPatient}
              onChange={(e) => setNewPatient(e.target.value)}
              placeholder="e.g. Suresh B."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Test / Modality</label>
            <select
              value={newTests}
              onChange={(e) => setNewTests(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
            >
              <option>CT Scan (Head)</option>
              <option>X-Ray, CBC</option>
              <option>MRI (Spine)</option>
              <option>USG Abdomen</option>
              <option>ABG &amp; Crossmatch</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Department</label>
            <select
              value={newDept}
              onChange={(e) => setNewDept(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
            >
              <option>Trauma Care</option>
              <option>Neuro Surgery</option>
              <option>General Surgery</option>
              <option>Orthopedics</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowNewModal(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-white"
            >
              Submit Order
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        open={showModalityModal}
        onClose={() => setShowModalityModal(false)}
        title="Modality Capacity & Queue Details"
        subtitle="Real-time imaging bay utilization across Trauma Radiology"
      >
        <div className="space-y-2.5 text-xs">
          {[
            { name: 'X-Ray Bay 1 & 2', slots: '47 / 60 slots used', wait: 'Avg wait: 8 min' },
            { name: 'CT Scan (64-Slice)', slots: '17 / 25 slots used', wait: 'Avg wait: 14 min' },
            { name: 'MRI Suite 1', slots: '12 / 20 slots used', wait: 'Avg wait: 22 min' },
            { name: 'Bedside FAST USG', slots: '25 / 30 slots used', wait: 'Immediate in ER' },
          ].map((m) => (
            <div
              key={m.name}
              className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
            >
              <div>
                <div className="font-bold text-slate-900">{m.name}</div>
                <div className="text-slate-500">{m.slots}</div>
              </div>
              <span className="rounded-full bg-[#e0f2fe] px-2.5 py-1 font-bold text-[#0369a1]">
                {m.wait}
              </span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
