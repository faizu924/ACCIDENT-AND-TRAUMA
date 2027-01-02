import React, { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  BedDouble,
  Bell,
  FlaskConical,
  LayoutGrid,
  LogOut,
  Menu,
  Scissors,
  Siren,
  Users,
  X,
} from 'lucide-react';


const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'er-triage', label: 'ER / Triage', icon: Siren },
  { id: 'patients', label: 'Patients', icon: Users },
  { id: 'investigations', label: 'Investigations', icon: FlaskConical },
  { id: 'procedures', label: 'Procedures & Surgery', icon: Scissors },
  { id: 'admissions', label: 'Admissions', icon: BedDouble },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

const NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Critical P1 Alert — Arun K.',
    desc: 'Polytrauma (RTA) moved to Resuscitation Bay 1.',
    time: '2 minutes ago',
  },
  {
    id: 'n2',
    title: 'CT Head Scan Ready — Meena S.',
    desc: 'Radiology preliminary images uploaded for review.',
    time: '8 minutes ago',
  },
  {
    id: 'n3',
    title: 'OT-1 In Progress — Appendectomy',
    desc: 'Dr. Rajesh M. started procedure at 09:00 AM.',
    time: '15 minutes ago',
  },
];

export const Navbar = ({ activePage, onNavigate }) => {
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [dutyStatus, setDutyStatus] = useState('On Duty');
  const [isScrolled, setIsScrolled] = useState(false);

  const currentHour = new Date().getHours();
  const isDayShift = currentHour >= 8 && currentHour < 20;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const renderNavLinks = () =>
    NAV_ITEMS.map(({ id, label, icon: Icon }) => {
      const isActive = activePage === id;
      return (
        <button
          key={id}
          type="button"
          onClick={() => onNavigate(id)}
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-[13px] ${
            isActive
              ? 'bg-sky-50 font-bold text-sky-600 ring-1 ring-sky-100'
              : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-sky-500' : 'text-slate-400'}`} />
          <span>{label}</span>
        </button>
      );
    });

  return (
    <>
      <header className="relative z-40 border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 py-2.5 sm:gap-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex min-w-0 flex-col items-start text-left focus:outline-none"
        >
          <img
            src="/bloomlife-logo.png"
            alt="BloomLife Hospital"
            className="h-7 w-auto object-contain sm:h-9"
          />
          <span className="mt-0.5 truncate text-[10px] font-bold tracking-wider text-slate-600 uppercase sm:text-[11px]">
            ACCIDENT AND TRAUMA Dashboard
          </span>
        </button>

        {/* Top Navigation Tabs (shown when at top of page on desktop) */}
        {!isScrolled && (
          <nav
            aria-label="Primary Navigation"
            className="order-3 hidden w-full items-center gap-1 overflow-x-auto py-0.5 xl:order-2 xl:flex xl:w-auto"
          >
            {renderNavLinks()}
          </nav>
        )}

        {/* Right Controls */}
        <div className="order-2 flex shrink-0 items-center gap-1.5 sm:gap-2 xl:order-3">
          {/* User Profile */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowProfile((v) => !v);
                setShowNotifs(false);
              }}
              className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-100 to-indigo-100 text-xs font-bold text-sky-700 ring-1 ring-sky-200/70 transition hover:brightness-95"
              title="Dr. Rajesh Menon — Duty Profile"
            >
              DR
              <span
                className={`absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${
                  dutyStatus === 'On Duty'
                    ? 'bg-emerald-500'
                    : dutyStatus === 'In OT'
                      ? 'bg-amber-500'
                      : 'bg-slate-400'
                }`}
              />
            </button>

            {showProfile && (
              <div className="fixed inset-x-4 top-[72px] z-50 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-64">
                <div className="flex items-start justify-between border-b border-slate-100 pb-2.5">
                  <div>
                    <div className="text-sm font-bold text-slate-900">Dr. Rajesh Menon</div>
                    <div className="text-[11px] font-medium text-slate-500">
                      MS (Ortho), ATLS • Reg: KMC-48219
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowProfile(false)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-2.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
                    <span className="text-slate-500">Active Shift</span>
                    <span className="font-bold text-slate-800">
                      {isDayShift ? 'Day (08:00 – 20:00)' : 'Night (20:00 – 08:00)'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
                    <span className="text-slate-500">Department</span>
                    <span className="font-bold text-slate-800">Accident &amp; Trauma</span>
                  </div>

                  <div>
                    <div className="mb-1 text-[10px] font-bold text-slate-400 uppercase">
                      Duty Status
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {['On Duty', 'In OT', 'On Break'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setDutyStatus(st)}
                          className={`rounded-lg py-1 text-[11px] font-bold transition ${
                            dutyStatus === st
                              ? 'bg-sky-500 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1 border-t border-slate-100 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfile(false);
                        onNavigate('er-triage');
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-700"
                    >
                      <span>Open ER / Triage Queue</span>
                      <span>→</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfile(false);
                        onNavigate('procedures');
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-700"
                    >
                      <span>My OT Schedule</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowNotifs((v) => !v);
                setShowProfile(false);
              }}
              className="relative flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1 right-1.5 h-2 w-2 rounded-full bg-rose-400 ring-2 ring-white" />
            </button>

            {showNotifs && (
              <div className="fixed inset-x-4 top-16 z-50 rounded-2xl border border-slate-100 bg-white p-3 shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80">
                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                    <Activity className="h-4 w-4 text-sky-500" />
                    <span>Live Trauma Alerts</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNotifs(false)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="space-y-2">
                  {NOTIFICATIONS.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-xs"
                    >
                      <div className="font-semibold text-slate-800">{n.title}</div>
                      <div className="mt-0.5 text-slate-600">{n.desc}</div>
                      <div className="mt-1 text-[11px] font-medium text-sky-600">{n.time}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            title="Return to Dashboard"
          >
            <LogOut className="h-4 w-4" />
          </button>

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => {
              setShowMobileMenu((v) => !v);
              setShowNotifs(false);
              setShowProfile(false);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 xl:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={showMobileMenu}
          >
            {showMobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {showMobileMenu && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-slate-100 bg-white px-4 py-2.5 xl:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activePage === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onNavigate(id);
                    setShowMobileMenu(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm ${
                    isActive
                      ? 'bg-sky-50 font-bold text-sky-600 ring-1 ring-sky-100'
                      : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-sky-500' : 'text-slate-400'}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>

      {/* Bottom Floating Pages Dock (desktop only, hidden in mobile view) */}
      {isScrolled && (
        <nav
          aria-label="Floating Page Navigation"
          className="fixed inset-x-2 bottom-3 z-40 mx-auto hidden max-w-[1392px] items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200/90 bg-white/95 px-2.5 py-1.5 shadow-lg backdrop-blur-md sm:inset-x-6 sm:bottom-4 sm:flex-wrap sm:justify-center sm:gap-1.5 sm:px-4 sm:py-2 xl:flex"
        >
          {renderNavLinks()}
        </nav>
      )}
    </>
  );
};
