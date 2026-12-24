import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  BedDouble,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  DollarSign,
  Download,
  FileText,
  FlaskConical,
  FolderOpen,
  Layers,
  Scissors,
  SlidersHorizontal,
  Stethoscope,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { getLast7DayLabels } from '../utils/dateHelpers';

const FLOW_DAYS = getLast7DayLabels();
const OPD_FLOW = [600, 690, 610, 770, 790, 720, 910];
const IPD_FLOW = [360, 460, 370, 450, 540, 450, 580];

const MONTHLY_TREND = [
  { month: 'Jul', adm: 190, proc: 130, rev: 17 },
  { month: 'Aug', adm: 210, proc: 145, rev: 19.5 },
  { month: 'Sep', adm: 230, proc: 160, rev: 21 },
  { month: 'Oct', adm: 235, proc: 170, rev: 21.5 },
  { month: 'Nov', adm: 275, proc: 185, rev: 25 },
  { month: 'Dec', adm: 310, proc: 220, rev: 29 },
];

export const ReportsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState('Dec 15, 2026 – Dec 21, 2026');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [hoveredFlowIdx, setHoveredFlowIdx] = useState<number | null>(null);
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);

  const handleExport = () => {
    const csv = [
      'Metric,Value,Change',
      'Total Patients,12846,+6%',
      'Admissions,348,+8%',
      'Procedures,126,+12%',
      'Investigations,1428,+9%',
      'Revenue (INR),2876500,+10%',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bloomlife-trauma-report-dec-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const toFlowPoints = (vals: number[]) =>
    vals
      .map((v, idx) => {
        const x = 44 + idx * 56;
        const y = 135 - (v / 1000) * 110;
        return `${x},${y}`;
      })
      .join(' ');

  const kpis = [
    {
      label: 'Total Patients',
      value: '12,846',
      sub: '+6% vs last week',
      icon: Users,
      cardBg: 'bg-[#eff7ff] border-[#e1effe]',
      iconBg: 'bg-[#dceeff] text-[#3b82f6]',
    },
    {
      label: 'Admissions',
      value: '348',
      sub: '+8% IPD intake',
      icon: BedDouble,
      cardBg: 'bg-[#f6f2ff] border-[#ebe2ff]',
      iconBg: 'bg-[#eadfff] text-[#8b5cf6]',
    },
    {
      label: 'Procedures',
      value: '126',
      sub: '+12% surgical vol',
      icon: Scissors,
      cardBg: 'bg-[#effcf6] border-[#d7f7e7]',
      iconBg: 'bg-[#d4f5e4] text-[#10b981]',
    },
    {
      label: 'Investigations',
      value: '1,428',
      sub: '+9% lab & scan',
      icon: FlaskConical,
      cardBg: 'bg-[#fff9eb] border-[#fef0c7]',
      iconBg: 'bg-[#fef0c7] text-[#d97706]',
    },
    {
      label: 'Revenue (₹)',
      value: '₹28,76,500',
      sub: '+10% this week',
      icon: FileText,
      cardBg: 'bg-[#fff1f4] border-[#ffe3ea]',
      iconBg: 'bg-[#ffe0e8] text-[#e11d48]',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3e8ff] text-[#8b5cf6]">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Reports &amp; Analytics
            </h1>
            <p className="text-xs font-medium text-slate-500">
              Clinical Reports • Operational Reports • Financial Reports • Exports
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600">
            <Calendar className="h-3.5 w-3.5 text-sky-500" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="cursor-pointer appearance-none bg-transparent pr-4 focus:outline-none"
            >
              <option>Dec 15, 2026 – Dec 21, 2026</option>
              <option>Dec 01, 2026 – Dec 21, 2026</option>
              <option>Nov 01, 2026 – Nov 30, 2026</option>
            </select>
            <ChevronDown className="-ml-3 h-3.5 w-3.5 text-slate-400" />
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:brightness-105"
          >
            <Download className="h-4 w-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* 5 Pastel KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              type="button"
              key={kpi.label}
              onClick={() => setActiveCategory(`${kpi.label} Analytics`)}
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
                  <div className="mt-0.5 text-xl font-extrabold text-slate-900 xl:text-2xl">
                    {kpi.value}
                  </div>
                  <div className="truncate text-[10px] font-semibold text-slate-500">{kpi.sub}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Middle 3-Column Section */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="soft-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-5">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f3ff] text-[#3b82f6]">
                  <Activity className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Patient Flow Analysis</h2>
              </div>
              <div className="flex items-center gap-3 text-xs font-semibold text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#60a5fa]" />
                  OPD
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#6ee7b7]" />
                  IPD
                </span>
              </div>
            </div>

            <svg viewBox="0 0 410 165" className="w-full">
              {[0, 200, 400, 600, 800, 1000].map((tick) => {
                const y = 135 - (tick / 1000) * 110;
                return (
                  <g key={tick}>
                    <line x1="38" y1={y} x2="395" y2={y} stroke="#f1f5f9" strokeDasharray="3 3" />
                    <text x="2" y={y + 4} fontSize="10" fill="#94a3b8" fontWeight="600">
                      {tick.toLocaleString()}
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
                points={toFlowPoints(OPD_FLOW)}
              />
              <polyline
                fill="none"
                stroke="#34d399"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={toFlowPoints(IPD_FLOW)}
              />
              {FLOW_DAYS.map((d, i) => {
                const x = 44 + i * 56;
                return (
                  <g
                    key={d}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredFlowIdx(i)}
                    onMouseLeave={() => setHoveredFlowIdx(null)}
                  >
                    <circle
                      cx={x}
                      cy={135 - (OPD_FLOW[i] / 1000) * 110}
                      r={hoveredFlowIdx === i ? '6' : '3.8'}
                      fill="#ffffff"
                      stroke="#60a5fa"
                      strokeWidth="2.4"
                    />
                    <circle
                      cx={x}
                      cy={135 - (IPD_FLOW[i] / 1000) * 110}
                      r={hoveredFlowIdx === i ? '6' : '3.8'}
                      fill="#ffffff"
                      stroke="#34d399"
                      strokeWidth="2.4"
                    />
                    <text x={x - 15} y="156" fontSize="10" fill="#94a3b8" fontWeight="600">
                      {d}
                    </text>
                  </g>
                );
              })}
            </svg>
            {hoveredFlowIdx !== null && (
              <div className="mt-1 text-center text-[11px] font-semibold text-slate-600">
                {FLOW_DAYS[hoveredFlowIdx]}: OPD{' '}
                <strong className="text-sky-600">{OPD_FLOW[hoveredFlowIdx]}</strong> • IPD{' '}
                <strong className="text-emerald-600">{IPD_FLOW[hoveredFlowIdx]}</strong>
              </div>
            )}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center text-xs">
            <div className="rounded-xl bg-[#eff7ff] py-1.5">
              <div className="text-[10px] font-semibold text-slate-500">Peak OPD</div>
              <div className="font-bold text-slate-800">910 (Dec 21)</div>
            </div>
            <div className="rounded-xl bg-[#effcf6] py-1.5">
              <div className="text-[10px] font-semibold text-slate-500">Peak IPD</div>
              <div className="font-bold text-slate-800">580 (Dec 21)</div>
            </div>
            <div className="rounded-xl bg-[#f6f2ff] py-1.5">
              <div className="text-[10px] font-semibold text-slate-500">Daily Avg</div>
              <div className="font-bold text-slate-800">1,148 / day</div>
            </div>
          </div>
        </section>

        <section className="soft-card rounded-2xl p-5 lg:col-span-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f3e8ff] text-[#8b5cf6]">
              <Layers className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Department-wise Cases</h2>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle cx="50" cy="50" r="38" fill="none" stroke="#fde047" strokeWidth="15" />
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#60a5fa"
                  strokeWidth="15"
                  strokeDasharray="67 239"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#c084fc"
                  strokeWidth="15"
                  strokeDasharray="43 239"
                  strokeDashoffset="-67"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#6ee7b7"
                  strokeWidth="15"
                  strokeDasharray="34 239"
                  strokeDashoffset="-110"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#fda4af"
                  strokeWidth="15"
                  strokeDasharray="28 239"
                  strokeDashoffset="-144"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-base font-extrabold text-slate-900">12,846</span>
                <span className="text-[10px] font-semibold text-slate-400">Total Cases</span>
              </div>
            </div>

            <div className="flex-1 space-y-2 text-xs">
              {[
                { name: 'General Medicine', pct: '28%', color: 'bg-[#60a5fa]' },
                { name: 'General Surgery', pct: '18%', color: 'bg-[#c084fc]' },
                { name: 'Orthopedics', pct: '14%', color: 'bg-[#6ee7b7]' },
                { name: 'Neuro Surgery', pct: '12%', color: 'bg-[#fda4af]' },
                { name: 'Others', pct: '28%', color: 'bg-[#fde047]' },
              ].map((d) => (
                <div key={d.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <span className={`h-2.5 w-2.5 rounded-full ${d.color}`} />
                    {d.name}
                  </span>
                  <span className="font-bold text-slate-900">{d.pct}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="soft-card rounded-2xl p-5 lg:col-span-3">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f9f0] text-[#10b981]">
              <FolderOpen className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Report Categories</h2>
          </div>

          <div className="space-y-2.5">
            {[
              {
                title: 'Clinical Reports',
                desc: '(OPD, IPD, Procedures)',
                icon: Stethoscope,
                tone: 'bg-[#eff7ff] border-[#e1effe] text-[#3b82f6]',
              },
              {
                title: 'Operational Reports',
                desc: '(Bed, OT, TAT)',
                icon: BedDouble,
                tone: 'bg-[#effcf6] border-[#d7f7e7] text-[#10b981]',
              },
              {
                title: 'Financial Reports',
                desc: '(Billing, Revenue)',
                icon: DollarSign,
                tone: 'bg-[#f6f2ff] border-[#ebe2ff] text-[#8b5cf6]',
              },
              {
                title: 'Custom Report',
                desc: '(Select parameters)',
                icon: SlidersHorizontal,
                tone: 'bg-[#fff9eb] border-[#fef0c7] text-[#d97706]',
              },
            ].map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.title}
                  type="button"
                  onClick={() => setActiveCategory(cat.title)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition hover:brightness-97 ${cat.tone}`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-800">{cat.title}</div>
                      <div className="text-[10px] font-medium text-slate-500">{cat.desc}</div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4" />
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="soft-card rounded-2xl p-5 lg:col-span-5">
          <div className="mb-3.5 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f3ff] text-[#3b82f6]">
              <Target className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Key Performance Indicators (KPIs)</h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              {
                label: 'Avg. Length of Stay',
                val: '4.8 Days',
                delta: '-12%',
                down: true,
                icon: Calendar,
                bg: 'bg-[#eff7ff] border-[#e1effe]',
              },
              {
                label: 'Bed Occupancy',
                val: '60%',
                delta: '+5%',
                down: false,
                icon: Clock,
                bg: 'bg-[#effcf6] border-[#d7f7e7]',
              },
              {
                label: 'OT Utilization',
                val: '78%',
                delta: '+7%',
                down: false,
                icon: Scissors,
                bg: 'bg-[#f6f2ff] border-[#ebe2ff]',
              },
              {
                label: 'Investigation TAT',
                val: '45 min',
                delta: '-10%',
                down: true,
                icon: FlaskConical,
                bg: 'bg-[#fff9eb] border-[#fef0c7]',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  type="button"
                  key={item.label}
                  onClick={() => setActiveCategory(`${item.label} Report`)}
                  className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 text-left transition hover:brightness-97 ${item.bg}`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700 shadow-2xs">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500">{item.label}</div>
                      <div className="text-base font-extrabold text-slate-900">{item.val}</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#dcfce7] px-2 py-0.5 text-[10px] font-bold text-[#15803d]">
                    {item.down ? (
                      <TrendingDown className="h-3 w-3" />
                    ) : (
                      <TrendingUp className="h-3 w-3" />
                    )}
                    {item.delta}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="soft-card rounded-2xl p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f9f0] text-[#10b981]">
                <BarChart3 className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Monthly Trend – Admissions, Procedures &amp; Revenue
              </h2>
            </div>

            <div className="flex items-center gap-3 text-xs font-semibold text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#60a5fa]" />
                Admissions
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#6ee7b7]" />
                Procedures
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" />
                Revenue (₹L)
              </span>
            </div>
          </div>

          <div className="relative flex h-44 items-end justify-between gap-4 border-b border-slate-200 px-8 pb-1">
            {MONTHLY_TREND.map((m, i) => {
              const isHov = hoveredMonthIdx === i;
              return (
                <div
                  key={m.month}
                  onMouseEnter={() => setHoveredMonthIdx(i)}
                  onMouseLeave={() => setHoveredMonthIdx(null)}
                  className="relative flex flex-1 cursor-pointer items-end justify-center gap-1.5"
                >
                  {isHov && (
                    <div className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 rounded-lg bg-slate-800 px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap text-white shadow-md">
                      {m.month}: {m.adm} Adm • {m.proc} Proc • ₹{m.rev}L
                    </div>
                  )}
                  <div
                    className={`w-5 rounded-t-md bg-gradient-to-t from-sky-500 to-cyan-400 transition-opacity ${
                      hoveredMonthIdx !== null && !isHov ? 'opacity-55' : 'opacity-100'
                    }`}
                    style={{ height: `${(m.adm / 500) * 145}px` }}
                  />
                  <div
                    className={`w-5 rounded-t-md bg-gradient-to-t from-emerald-500 to-teal-400 transition-opacity ${
                      hoveredMonthIdx !== null && !isHov ? 'opacity-55' : 'opacity-100'
                    }`}
                    style={{ height: `${(m.proc / 500) * 145}px` }}
                  />
                </div>
              );
            })}
            <svg
              viewBox="0 0 600 160"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <polyline
                fill="none"
                stroke="#fbbf24"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={MONTHLY_TREND.map((m, i) => {
                  const x = 68 + i * 92;
                  const y = 152 - (m.rev / 30) * 132;
                  return `${x},${y}`;
                }).join(' ')}
              />
              {MONTHLY_TREND.map((m, i) => {
                const x = 68 + i * 92;
                const y = 152 - (m.rev / 30) * 132;
                return (
                  <circle
                    key={m.month}
                    cx={x}
                    cy={y}
                    r="4.5"
                    fill="#ffffff"
                    stroke="#fbbf24"
                    strokeWidth="2.8"
                  />
                );
              })}
            </svg>
          </div>
          <div className="mt-2 flex justify-between px-10 text-xs font-semibold text-slate-400">
            {MONTHLY_TREND.map((m) => (
              <span key={m.month}>{m.month}</span>
            ))}
          </div>
          {hoveredMonthIdx !== null && (
            <div className="mt-2 text-center text-[11px] font-semibold text-slate-600">
              {MONTHLY_TREND[hoveredMonthIdx].month}:{' '}
              <strong className="text-sky-600">
                {MONTHLY_TREND[hoveredMonthIdx].adm} Admissions
              </strong>{' '}
              •{' '}
              <strong className="text-emerald-600">
                {MONTHLY_TREND[hoveredMonthIdx].proc} Procedures
              </strong>{' '}
              •{' '}
              <strong className="text-amber-600">
                ₹{MONTHLY_TREND[hoveredMonthIdx].rev}L Revenue
              </strong>
            </div>
          )}
        </section>
      </div>

      <Modal
        open={Boolean(activeCategory)}
        onClose={() => setActiveCategory(null)}
        title={activeCategory ?? 'Report'}
        subtitle={`Period: ${dateRange}`}
      >
        <div className="space-y-3 text-sm text-slate-600">
          <p>
            Generate and download the{' '}
            <span className="font-bold text-slate-900">{activeCategory}</span> summary for BloomLife
            Hospital Accident &amp; Trauma Care.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setActiveCategory(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                handleExport();
                setActiveCategory(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-white"
            >
              <Download className="h-3.5 w-3.5" />
              Download CSV
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
