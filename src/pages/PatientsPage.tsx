import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BedDouble,
  CalendarCheck,
  CalendarPlus,
  Droplets,
  FileText,
  Filter,
  LogOut,
  Phone,
  Pill,
  Plus,
  Search,
  Stethoscope,
  UserCheck,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { StatusPill } from '../components/StatusPill';
import type { PatientRecord } from '../types/hospital';

interface PatientsPageProps {
  patients: PatientRecord[];
  onAddPatient: (patient: PatientRecord) => void;
  onOpenPatient: (nameOrId: string, fallback?: Partial<PatientRecord>) => void;
}

const AVATAR_TONES = [
  'bg-[#e0f2fe] text-[#0284c7]',
  'bg-[#f3e8ff] text-[#7e22ce]',
  'bg-[#dcfce7] text-[#15803d]',
  'bg-[#ffe4e8] text-[#e11d48]',
  'bg-[#fef3c7] text-[#b45309]',
];

export const PatientsPage: React.FC<PatientsPageProps> = ({
  patients,
  onAddPatient,
  onOpenPatient,
}) => {
  const [search, setSearch] = useState('');
  const [visitFilter, setVisitFilter] = useState<'ALL' | 'OPD' | 'IPD' | 'ER'>('ALL');
  const [selectedId, setSelectedId] = useState<string>(patients[0]?.id ?? '');
  const [modalMode, setModalMode] = useState<null | 'add' | 'profile' | 'action'>(null);
  const [actionTitle, setActionTitle] = useState('');

  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('32');
  const [newSex, setNewSex] = useState<'M' | 'F'>('M');
  const [newDept, setNewDept] = useState('Trauma Care');
  const [newVisitType, setNewVisitType] = useState<'ER' | 'OPD' | 'IPD'>('ER');
  const [newPhone, setNewPhone] = useState('+91 98765 00000');

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      const matchesVisit = visitFilter === 'ALL' || p.visitType === visitFilter;
      const matchesSearch =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q);
      return matchesVisit && matchesSearch;
    });
  }, [patients, search, visitFilter]);

  const selectedPatient =
    patients.find((p) => p.id === selectedId) ?? filteredPatients[0] ?? patients[0];

  const opdCount = patients.filter((p) => p.visitType === 'OPD').length;
  const ipdCount = patients.filter((p) => p.visitType === 'IPD').length;
  const erCount = patients.filter((p) => p.visitType === 'ER').length;
  const followUpCount = patients.filter((p) => p.status === 'Follow-up').length;

  const kpis = [
    {
      label: 'Total Patients',
      value: String(patients.length).padStart(2, '0'),
      sub: 'Active registry',
      icon: Users,
      cardBg: 'bg-[#eff7ff] border-[#e1effe]',
      iconBg: 'bg-[#dceeff] text-[#3b82f6]',
    },
    {
      label: 'ER Cases',
      value: String(erCount).padStart(2, '0'),
      sub: 'Emergency intake',
      icon: UserPlus,
      cardBg: 'bg-[#f6f2ff] border-[#ebe2ff]',
      iconBg: 'bg-[#eadfff] text-[#8b5cf6]',
    },
    {
      label: 'Follow-ups (Today)',
      value: String(followUpCount).padStart(2, '0'),
      sub: 'Post-op & Ortho',
      icon: CalendarCheck,
      cardBg: 'bg-[#fff9eb] border-[#fef0c7]',
      iconBg: 'bg-[#fef0c7] text-[#d97706]',
    },
    {
      label: 'Admitted (IPD)',
      value: String(ipdCount).padStart(2, '0'),
      sub: 'Inpatient wards',
      icon: BedDouble,
      cardBg: 'bg-[#effcf6] border-[#d7f7e7]',
      iconBg: 'bg-[#d4f5e4] text-[#10b981]',
    },
    {
      label: 'OPD Consults',
      value: String(opdCount).padStart(2, '0'),
      sub: 'Outpatient clinics',
      icon: LogOut,
      cardBg: 'bg-[#eef9ff] border-[#d9f0ff]',
      iconBg: 'bg-[#d6eeff] text-[#0284c7]',
    },
  ];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const nextId = `BLH${10456 + patients.length}`;
    const created: PatientRecord = {
      id: nextId,
      name: newName.trim(),
      age: Number(newAge) || 30,
      sex: newSex,
      department: newDept,
      visitType: newVisitType,
      status:
        newVisitType === 'IPD'
          ? 'Admitted'
          : newVisitType === 'ER'
            ? 'In Treatment'
            : 'Consultation',
      lastVisit: 'Today, 10:50 AM',
      phone: newPhone.trim(),
      bloodGroup: 'O+',
      allergies: 'None known',
      attendingDoctor: 'Dr. Vivek Nair',
      chiefComplaint: 'New trauma intake registered via Patient Management.',
    };
    onAddPatient(created);
    setSelectedId(created.id);
    setNewName('');
    setModalMode(null);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e0f2fe] text-[#0284c7]">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Patient Management
            </h1>
            <p className="text-xs font-medium text-slate-500">
              Patient Registration • Records • Visit History • Follow-ups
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
              placeholder="Search by Patient ID, Name, Phone..."
              className="w-full rounded-xl border border-slate-200/80 bg-white py-2 pr-4 pl-10 text-xs font-medium text-slate-700 focus:border-sky-300 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setModalMode('add')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:brightness-105"
          >
            <Plus className="h-4 w-4" />
            Add Patient
          </button>
        </div>
      </div>

      {/* 5 Pastel KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const targetFilter =
            kpi.label === 'ER Cases'
              ? 'ER'
              : kpi.label === 'Admitted (IPD)'
                ? 'IPD'
                : kpi.label === 'OPD Consults'
                  ? 'OPD'
                  : 'ALL';
          return (
            <button
              type="button"
              key={kpi.label}
              onClick={() => setVisitFilter(targetFilter)}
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

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="soft-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-8">
          <div>
            <div className="mb-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f3ff] text-[#3b82f6]">
                  <Users className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Patient List</h2>
              </div>

              <button
                type="button"
                onClick={() => setVisitFilter('ALL')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <Filter className="h-3.5 w-3.5 text-slate-400" />
                Filters
              </button>
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-2">
              {(
                [
                  { key: 'ALL', label: `All (${patients.length})` },
                  { key: 'OPD', label: `OPD (${opdCount})` },
                  { key: 'IPD', label: `IPD (${ipdCount})` },
                  { key: 'ER', label: `ER (${erCount})` },
                ] as const
              ).map((tab) => {
                const active = visitFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setVisitFilter(tab.key)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-sky-50 text-sky-600 ring-1 ring-sky-200'
                        : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="soft-table-head text-[11px] font-bold text-slate-500">
                    <th className="rounded-l-xl px-3 py-2.5">Patient ID</th>
                    <th className="px-3 py-2.5">Patient Name</th>
                    <th className="px-3 py-2.5">Age / Sex</th>
                    <th className="px-3 py-2.5">Department</th>
                    <th className="px-3 py-2.5">Visit Type</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="rounded-r-xl px-3 py-2.5 text-right">Last Visit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPatients.map((p, idx) => {
                    const isSelected = selectedPatient?.id === p.id;
                    return (
                      <tr
                        key={p.id}
                        onClick={() => setSelectedId(p.id)}
                        className={`cursor-pointer transition ${
                          isSelected ? 'bg-sky-50/70' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <td className="px-3 py-3 font-semibold text-slate-600">{p.id}</td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                AVATAR_TONES[idx % AVATAR_TONES.length]
                              }`}
                            >
                              {p.name.charAt(0)}
                            </span>
                            <span
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenPatient(p.id, p);
                              }}
                              className="font-bold text-sky-700 hover:underline"
                            >
                              {p.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3 font-medium text-slate-600">
                          {p.age} / {p.sex}
                        </td>
                        <td className="px-3 py-3 font-medium text-slate-700">{p.department}</td>
                        <td className="px-3 py-3 font-semibold text-slate-700">{p.visitType}</td>
                        <td className="px-3 py-3">
                          <StatusPill status={p.status} />
                        </td>
                        <td className="px-3 py-3 text-right text-xs font-medium text-slate-500">
                          {p.lastVisit}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>
              Showing <strong className="text-slate-700">{filteredPatients.length}</strong> recent
              trauma records • Click any row to inspect clinical snapshot
            </span>
            <span className="font-semibold text-sky-600">Synced with BLH EHR</span>
          </div>
        </section>

        {/* Right Column */}
        <div className="space-y-4 lg:col-span-4">
          {selectedPatient && (
            <section className="soft-card rounded-2xl p-5">
              <div className="mb-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6f9f0] text-[#10b981]">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-bold text-slate-900">Patient Details</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setModalMode('profile')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-800"
                >
                  View Full Profile <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div
                onClick={() => onOpenPatient(selectedPatient.id, selectedPatient)}
                className="cursor-pointer space-y-3 rounded-2xl border border-slate-100 bg-slate-50/60 p-4 transition hover:border-sky-200 hover:bg-sky-50/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e0f2fe] text-base font-extrabold text-[#0284c7]">
                      {selectedPatient.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-slate-900">
                        {selectedPatient.name}
                      </div>
                      <div className="text-xs font-semibold text-slate-500">
                        {selectedPatient.id} • {selectedPatient.department}
                      </div>
                    </div>
                  </div>
                  <StatusPill status={selectedPatient.status} withDot />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-100">
                    <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                      <Users className="h-3 w-3 text-sky-500" />
                      Age / Sex
                    </div>
                    <div className="mt-1 text-xs font-bold text-slate-800">
                      {selectedPatient.age} / {selectedPatient.sex === 'M' ? 'Male' : 'Female'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-100">
                    <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                      <Phone className="h-3 w-3 text-emerald-500" />
                      Phone
                    </div>
                    <div className="mt-1 truncate text-[11px] font-bold text-slate-800">
                      {selectedPatient.phone}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-100">
                    <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                      <BedDouble className="h-3 w-3 text-violet-500" />
                      Visit Type
                    </div>
                    <div className="mt-1 text-xs font-bold text-slate-800">
                      {selectedPatient.visitType}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-100">
                    <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                      <Stethoscope className="h-3 w-3 text-sky-500" />
                      Attending Doctor
                    </div>
                    <div className="mt-1 truncate text-xs font-bold text-slate-800">
                      {selectedPatient.attendingDoctor}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-100">
                    <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                      <Droplets className="h-3 w-3 text-rose-500" />
                      Blood / Allergy
                    </div>
                    <div className="mt-1 truncate text-xs font-bold text-slate-800">
                      {selectedPatient.bloodGroup} • {selectedPatient.allergies}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-white p-3 ring-1 ring-slate-100">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">
                    Chief Complaint
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {selectedPatient.chiefComplaint}
                  </p>
                </div>
              </div>
            </section>
          )}

          <section className="soft-card rounded-2xl p-5">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#fff9eb] text-[#d97706]">
                <Zap className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">Quick Actions</h2>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: 'Add Visit',
                  icon: CalendarPlus,
                  bg: 'bg-[#eff7ff] border-[#e1effe] text-[#3b82f6]',
                },
                {
                  label: 'Prescription',
                  icon: Pill,
                  bg: 'bg-[#f6f2ff] border-[#ebe2ff] text-[#8b5cf6]',
                },
                {
                  label: 'View History',
                  icon: FileText,
                  bg: 'bg-[#effcf6] border-[#d7f7e7] text-[#10b981]',
                },
                {
                  label: 'Schedule Follow-up',
                  icon: CalendarCheck,
                  bg: 'bg-[#fff9eb] border-[#fef0c7] text-[#d97706]',
                },
              ].map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.label}
                    type="button"
                    onClick={() => {
                      setActionTitle(act.label);
                      setModalMode('action');
                    }}
                    className={`flex flex-col items-center justify-center gap-2 rounded-2xl border p-3 text-center transition hover:brightness-97 ${act.bg}`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-[11px] font-bold leading-tight text-slate-700">
                      {act.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Add Patient Modal */}
      <Modal
        open={modalMode === 'add'}
        onClose={() => setModalMode(null)}
        title="Add New Patient"
        subtitle="Register a patient into BloomLife Hospital Accident & Trauma Care"
      >
        <form onSubmit={handleAddSubmit} className="space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Full Name</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Priya Sharma"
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
              <label className="mb-1 block text-xs font-bold text-slate-700">Visit Type</label>
              <select
                value={newVisitType}
                onChange={(e) => setNewVisitType(e.target.value as 'ER' | 'OPD' | 'IPD')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
              >
                <option value="ER">ER</option>
                <option value="OPD">OPD</option>
                <option value="IPD">IPD</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Department</label>
              <select
                value={newDept}
                onChange={(e) => setNewDept(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
              >
                <option>Trauma Care</option>
                <option>Orthopedics</option>
                <option>Neuro Surgery</option>
                <option>General Surgery</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Phone</label>
              <input
                type="text"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-sky-400 focus:outline-none"
              />
            </div>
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
              Save Patient
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={modalMode === 'profile' && Boolean(selectedPatient)}
        onClose={() => setModalMode(null)}
        title={selectedPatient ? `${selectedPatient.name} (${selectedPatient.id})` : 'Patient Profile'}
        subtitle="Complete Clinical Summary & Trauma Intake Record"
      >
        {selectedPatient && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
              <div>
                <span className="font-semibold text-slate-500">Department:</span>{' '}
                <span className="font-bold text-slate-800">{selectedPatient.department}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Attending:</span>{' '}
                <span className="font-bold text-slate-800">{selectedPatient.attendingDoctor}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Blood Group:</span>{' '}
                <span className="font-bold text-rose-600">{selectedPatient.bloodGroup}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Allergies:</span>{' '}
                <span className="font-bold text-slate-800">{selectedPatient.allergies}</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-3">
              <div className="text-xs font-bold text-slate-500 uppercase">Chief Complaint</div>
              <p className="mt-1 text-sm text-slate-800">{selectedPatient.chiefComplaint}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={modalMode === 'action'}
        onClose={() => setModalMode(null)}
        title={`${actionTitle} — ${selectedPatient?.name ?? ''}`}
        subtitle={`Patient ID: ${selectedPatient?.id ?? ''}`}
      >
        <div className="space-y-3 text-sm text-slate-600">
          <p>
            Action <span className="font-bold text-slate-900">{actionTitle}</span> is ready for{' '}
            <span className="font-bold text-sky-600">{selectedPatient?.name}</span>.
          </p>
          <textarea
            rows={3}
            placeholder="Enter clinical notes or instructions..."
            className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-sky-400 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-white"
            >
              Confirm &amp; Save
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
