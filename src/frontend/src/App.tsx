import {
  AlertTriangle,
  Bell,
  BookMarked,
  BookOpen,
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Edit2,
  Flame,
  FlaskConical,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Moon,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  Sun,
  Trash2,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────
type Prayer = "Fajr" | "Zohar" | "Asar" | "Maghrib" | "Isha";
type PrayerTime = { hour: number; minute: number };
type NamazSchedule = {
  default: Record<Prayer, PrayerTime>;
  overrides: Record<string, Partial<Record<Prayer, PrayerTime>>>;
};
type Period = {
  id: string;
  subject: string;
  isLab: boolean;
  spanPeriods: number;
  startTime: string;
  endTime: string;
};
type DaySchedule = { periods: Period[] };
type Timetable = {
  semester: number;
  year: number;
  schedule: Record<string, DaySchedule>;
};
type SubjectAttendance = { held: number; attended: number };
type AttendanceData = {
  semester: number;
  year: number;
  subjects: Record<string, SubjectAttendance>;
  dailyLog: Record<string, Record<string, boolean>>;
};
type ChecklistItem = { id: string; label: string; done: boolean };
type ChecklistDay = {
  prayers: Record<Prayer, boolean>;
  tasks: ChecklistItem[];
};
type Tab = "dashboard" | "timetable" | "attendance" | "settings" | "checklist";

// ─────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────
const PRAYERS: Prayer[] = ["Fajr", "Zohar", "Asar", "Maghrib", "Isha"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const PRAYER_ICONS: Record<Prayer, string> = {
  Fajr: "🌙",
  Zohar: "☀️",
  Asar: "🌤️",
  Maghrib: "🌅",
  Isha: "🌌",
};

const DEFAULT_NAMAZ: NamazSchedule = {
  default: {
    Fajr: { hour: 5, minute: 0 },
    Zohar: { hour: 12, minute: 30 },
    Asar: { hour: 16, minute: 0 },
    Maghrib: { hour: 18, minute: 30 },
    Isha: { hour: 20, minute: 0 },
  },
  overrides: {
    Friday: { Zohar: { hour: 13, minute: 30 } },
  },
};

const DEFAULT_TIMETABLE: Timetable = {
  semester: 3,
  year: 2,
  schedule: {
    Monday: {
      periods: [
        {
          id: "m1",
          subject: "OS Theory",
          isLab: false,
          spanPeriods: 1,
          startTime: "9:00 AM",
          endTime: "10:00 AM",
        },
        {
          id: "m2",
          subject: "OR LAB",
          isLab: true,
          spanPeriods: 2,
          startTime: "10:00 AM",
          endTime: "12:00 PM",
        },
        {
          id: "m3",
          subject: "DBMS Theory",
          isLab: false,
          spanPeriods: 1,
          startTime: "12:00 PM",
          endTime: "1:00 PM",
        },
        {
          id: "m4",
          subject: "CO Theory",
          isLab: false,
          spanPeriods: 1,
          startTime: "2:00 PM",
          endTime: "3:00 PM",
        },
      ],
    },
    Tuesday: {
      periods: [
        {
          id: "t1",
          subject: "Maths",
          isLab: false,
          spanPeriods: 1,
          startTime: "9:00 AM",
          endTime: "10:00 AM",
        },
        {
          id: "t2",
          subject: "DBMS LAB",
          isLab: true,
          spanPeriods: 2,
          startTime: "10:00 AM",
          endTime: "12:00 PM",
        },
        {
          id: "t3",
          subject: "OS Theory",
          isLab: false,
          spanPeriods: 1,
          startTime: "12:00 PM",
          endTime: "1:00 PM",
        },
        {
          id: "t4",
          subject: "SE Theory",
          isLab: false,
          spanPeriods: 1,
          startTime: "2:00 PM",
          endTime: "3:00 PM",
        },
      ],
    },
    Wednesday: {
      periods: [
        {
          id: "w1",
          subject: "CO Theory",
          isLab: false,
          spanPeriods: 1,
          startTime: "9:00 AM",
          endTime: "10:00 AM",
        },
        {
          id: "w2",
          subject: "DBMS Theory",
          isLab: false,
          spanPeriods: 1,
          startTime: "10:00 AM",
          endTime: "11:00 AM",
        },
        {
          id: "w3",
          subject: "SE Theory",
          isLab: false,
          spanPeriods: 1,
          startTime: "11:00 AM",
          endTime: "12:00 PM",
        },
        {
          id: "w4",
          subject: "Maths",
          isLab: false,
          spanPeriods: 1,
          startTime: "2:00 PM",
          endTime: "3:00 PM",
        },
      ],
    },
    Thursday: {
      periods: [
        {
          id: "th1",
          subject: "OS Theory",
          isLab: false,
          spanPeriods: 1,
          startTime: "9:00 AM",
          endTime: "10:00 AM",
        },
        {
          id: "th2",
          subject: "SE Theory",
          isLab: false,
          spanPeriods: 1,
          startTime: "10:00 AM",
          endTime: "11:00 AM",
        },
        {
          id: "th3",
          subject: "Maths",
          isLab: false,
          spanPeriods: 1,
          startTime: "11:00 AM",
          endTime: "12:00 PM",
        },
        {
          id: "th4",
          subject: "CO Theory",
          isLab: false,
          spanPeriods: 1,
          startTime: "2:00 PM",
          endTime: "3:00 PM",
        },
      ],
    },
    Friday: {
      periods: [
        {
          id: "f1",
          subject: "DBMS Theory",
          isLab: false,
          spanPeriods: 1,
          startTime: "9:00 AM",
          endTime: "10:00 AM",
        },
        {
          id: "f2",
          subject: "CO LAB",
          isLab: true,
          spanPeriods: 2,
          startTime: "10:00 AM",
          endTime: "12:00 PM",
        },
        {
          id: "f3",
          subject: "OS Theory",
          isLab: false,
          spanPeriods: 1,
          startTime: "12:00 PM",
          endTime: "1:00 PM",
        },
      ],
    },
  },
};

const DEFAULT_TASKS: ChecklistItem[] = [
  { id: "task1", label: "Review class notes", done: false },
  { id: "task2", label: "Complete assignments", done: false },
  { id: "task3", label: "Read textbook chapters", done: false },
  { id: "task4", label: "Practice problems", done: false },
];

// ─────────────────────────────────────────────
// LS HELPERS
// ─────────────────────────────────────────────
function lsGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
function lsSet(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ─────────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────────
function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}
function getDayName(date: Date): string {
  return [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ][date.getDay()];
}
function to24(t: PrayerTime): number {
  return t.hour * 60 + t.minute;
}
function formatPrayerTime(t: PrayerTime): string {
  const h = t.hour === 0 ? 12 : t.hour > 12 ? t.hour - 12 : t.hour;
  const m = t.minute.toString().padStart(2, "0");
  const ampm = t.hour < 12 ? "AM" : "PM";
  return `${h}:${m} ${ampm}`;
}
function getSubjectsFromTimetable(tt: Timetable): string[] {
  const set = new Set<string>();
  for (const day of Object.values(tt.schedule)) {
    for (const p of day.periods) set.add(p.subject);
  }
  return Array.from(set).sort();
}
function initAttendance(
  tt: Timetable,
  existing?: AttendanceData,
): AttendanceData {
  const subjects = getSubjectsFromTimetable(tt);
  const newSubjects: Record<string, SubjectAttendance> = {};
  for (const s of subjects) {
    newSubjects[s] = existing?.subjects[s] ?? { held: 0, attended: 0 };
  }
  return {
    semester: tt.semester,
    year: tt.year,
    subjects: newSubjects,
    dailyLog: existing?.dailyLog ?? {},
  };
}
function getNextPrayer(
  namaz: NamazSchedule,
  dayName: string,
): { prayer: Prayer; minutesLeft: number } | null {
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const todayOverrides = namaz.overrides[dayName] ?? {};
  const effectiveTimes = PRAYERS.map((p) => ({
    prayer: p,
    time: todayOverrides[p] ?? namaz.default[p],
  }));
  const upcoming = effectiveTimes.filter((pt) => to24(pt.time) > nowMinutes);
  if (upcoming.length === 0) return null;
  const next = upcoming[0];
  const minutesLeft = to24(next.time) - nowMinutes;
  return { prayer: next.prayer, minutesLeft };
}
function getTodayPeriods(tt: Timetable): Period[] {
  const day = getDayName(new Date());
  return tt.schedule[day]?.periods ?? [];
}
function getNextClass(tt: Timetable): Period | null {
  const now = new Date();
  const periods = getTodayPeriods(tt);
  const parseTime = (t: string): number => {
    const parts = t.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!parts) return 0;
    let h = Number.parseInt(parts[1]);
    const m = Number.parseInt(parts[2]);
    const ampm = parts[3].toUpperCase();
    if (ampm === "PM" && h !== 12) h += 12;
    if (ampm === "AM" && h === 12) h = 0;
    return h * 60 + m;
  };
  const nowMins = now.getHours() * 60 + now.getMinutes();
  return periods.find((p) => parseTime(p.startTime) > nowMins) ?? null;
}
function formatCountdown(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}
function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

// ─────────────────────────────────────────────
// DONUT CHART
// ─────────────────────────────────────────────
function DonutChart({
  percent,
  color,
  size = 100,
}: { percent: number; color: string; size?: number }) {
  const r = 36;
  const c = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, percent));
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={`${pct}% progress`}
    >
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="12"
      />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="12"
        strokeDasharray={`${(pct / 100) * c} ${c}`}
        strokeLinecap="round"
        transform="rotate(-90 50 50)"
        style={{ transition: "stroke-dasharray 0.8s ease" }}
      />
      <text
        x="50"
        y="55"
        textAnchor="middle"
        fill="white"
        fontSize="16"
        fontWeight="bold"
      >
        {pct}%
      </text>
    </svg>
  );
}

// ─────────────────────────────────────────────
// PERIOD PILL
// ─────────────────────────────────────────────
function PeriodPill({ period }: { period: Period }) {
  if (period.isLab) {
    return (
      <span
        className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold"
        style={{
          background: "rgba(47,230,209,0.15)",
          color: "#2FE6D1",
          border: "1px solid rgba(47,230,209,0.3)",
        }}
      >
        <FlaskConical size={10} />
        {period.subject}
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold"
      style={{
        background: "rgba(74,163,255,0.15)",
        color: "#4AA3FF",
        border: "1px solid rgba(74,163,255,0.3)",
      }}
    >
      <BookOpen size={10} />
      {period.subject}
    </span>
  );
}

// ─────────────────────────────────────────────
// GLASS CARD
// ─────────────────────────────────────────────
function GlassCard({
  children,
  className = "",
  lightMode = false,
}: { children: React.ReactNode; className?: string; lightMode?: boolean }) {
  return (
    <div
      className={`${lightMode ? "glass-card-light" : "glass-card"} p-5 ${className}`}
    >
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────
// LOGIN SCREEN
// ─────────────────────────────────────────────
function LoginScreen({ onLogin }: { onLogin: (name: string) => void }) {
  const [name, setName] = useState("");
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) onLogin(name.trim());
  };
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background:
          "linear-gradient(135deg, #0B1220 0%, #0B4B58 50%, #3B1B52 100%)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <div className="glass-card p-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #2FE6D1, #4AA3FF)",
              }}
            >
              <GraduationCap size={24} className="text-white" />
            </div>
            <span
              className="text-2xl font-bold tracking-wider text-white"
              style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
            >
              STUDENTRAK
            </span>
          </div>
          <p className="text-white/60 mb-8 text-sm">
            Your daily discipline & attendance companion
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="text-left">
              <label
                htmlFor="login-name"
                className="block text-white/70 text-sm mb-2"
              >
                Your Name
              </label>
              <input
                id="login-name"
                data-ocid="login.input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Abdul Waheed"
                className="w-full px-4 py-3 rounded-xl text-white placeholder-white/30 outline-none focus:ring-2"
                style={{
                  background: "rgba(255,255,255,0.1)",
                  border: "1px solid rgba(255,255,255,0.2)",
                }}
              />
            </div>
            <motion.button
              data-ocid="login.submit_button"
              type="submit"
              disabled={!name.trim()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3 rounded-xl font-semibold text-white disabled:opacity-50 transition-all"
              style={{
                background: "linear-gradient(135deg, #2FE6D1, #4AA3FF)",
              }}
            >
              Enter Dashboard
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

// ─────────────────────────────────────────────
// NAVBAR
// ─────────────────────────────────────────────
const NAV_ITEMS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={16} /> },
  { id: "timetable", label: "Timetable", icon: <CalendarDays size={16} /> },
  { id: "attendance", label: "Attendance", icon: <CheckSquare size={16} /> },
  { id: "settings", label: "Settings", icon: <Settings size={16} /> },
  { id: "checklist", label: "Checklist", icon: <BookMarked size={16} /> },
];

function Navbar({
  activeTab,
  onTabChange,
  username,
  darkMode,
  onToggleDark,
}: {
  activeTab: Tab;
  onTabChange: (t: Tab) => void;
  username: string;
  darkMode: boolean;
  onToggleDark: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const initials = username
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <nav className="glass-nav sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Brand */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #2FE6D1, #4AA3FF)" }}
          >
            <GraduationCap size={16} className="text-white" />
          </div>
          <span
            className="text-white font-bold text-sm tracking-widest hidden sm:block"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
          >
            STUDENTRAK
          </span>
        </div>
        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <button
              type="button"
              key={item.id}
              data-ocid={`nav.${item.id}.link`}
              onClick={() => onTabChange(item.id)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all rounded-lg relative ${
                activeTab === item.id
                  ? "text-cyan-400"
                  : "text-white/60 hover:text-white/90"
              }`}
            >
              {item.icon}
              {item.label}
              {activeTab === item.id && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                  style={{ background: "#2FE6D1" }}
                />
              )}
            </button>
          ))}
        </div>
        {/* Right side */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            data-ocid="nav.search_input"
            className="p-2 text-white/60 hover:text-white/90 transition-colors rounded-lg hover:bg-white/10"
          >
            <Search size={16} />
          </button>
          <button
            type="button"
            data-ocid="nav.bell.button"
            className="p-2 text-white/60 hover:text-white/90 transition-colors rounded-lg hover:bg-white/10"
          >
            <Bell size={16} />
          </button>
          <button
            type="button"
            data-ocid="nav.darkmode.toggle"
            onClick={onToggleDark}
            className="p-2 text-white/60 hover:text-white/90 transition-colors rounded-lg hover:bg-white/10"
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white cursor-pointer"
            style={{ background: "linear-gradient(135deg, #8B5CF6, #4AA3FF)" }}
          >
            {initials}
          </div>
        </div>
      </div>
      {/* Mobile nav */}
      <div className="md:hidden flex items-center border-t border-white/10">
        {NAV_ITEMS.map((item) => (
          <button
            type="button"
            key={item.id}
            data-ocid={`nav.mobile.${item.id}.link`}
            onClick={() => onTabChange(item.id)}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-xs transition-all ${
              activeTab === item.id ? "text-cyan-400" : "text-white/50"
            }`}
          >
            {item.icon}
            <span className="text-[10px]">{item.label}</span>
          </button>
        ))}
      </div>
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          onKeyDown={() => setMenuOpen(false)}
          role="button"
          tabIndex={0}
          className="fixed inset-0 z-40"
        />
      )}
    </nav>
  );
}

// ─────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────
function DashboardTab({
  username,
  timetable,
  attendance,
  namaz,
  checklist,
  darkMode,
}: {
  username: string;
  timetable: Timetable;
  attendance: AttendanceData;
  namaz: NamazSchedule;
  checklist: Record<string, ChecklistDay>;
  darkMode: boolean;
}) {
  const [countdown, setCountdown] = useState("");
  const [nextPrayer, setNextPrayer] = useState<{
    prayer: Prayer;
    minutesLeft: number;
  } | null>(null);
  const today = new Date();
  const dayName = getDayName(today);
  const todayKey = dateKey(today);
  const todayChecklist = checklist[todayKey];
  const prayersDone = todayChecklist
    ? PRAYERS.filter((p) => todayChecklist.prayers[p]).length
    : 0;
  const tasksDone = todayChecklist
    ? todayChecklist.tasks.filter((t) => t.done).length
    : 0;
  const totalTasks = todayChecklist
    ? todayChecklist.tasks.length
    : DEFAULT_TASKS.length;
  const checklistPercent =
    totalTasks + PRAYERS.length > 0
      ? Math.round(
          ((prayersDone + tasksDone) / (PRAYERS.length + totalTasks)) * 100,
        )
      : 0;
  const totalSubjects = Object.keys(attendance.subjects).length;
  const totalAttendance =
    totalSubjects > 0
      ? Math.round(
          (Object.values(attendance.subjects).reduce(
            (sum, s) => sum + (s.held > 0 ? s.attended / s.held : 1),
            0,
          ) /
            totalSubjects) *
            100,
        )
      : 100;
  const nextClass = getNextClass(timetable);
  const todayPeriods = getTodayPeriods(timetable);
  const todayPrayers = PRAYERS.map((p) => ({
    prayer: p,
    time: namaz.overrides[dayName]?.[p] ?? namaz.default[p],
  }));

  useEffect(() => {
    const update = () => {
      const np = getNextPrayer(namaz, dayName);
      setNextPrayer(np);
      if (np) setCountdown(formatCountdown(np.minutesLeft));
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [namaz, dayName]);

  const cardAnim = (i: number) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: i * 0.1, duration: 0.5 },
  });

  const dateStr = today.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <motion.div
        {...cardAnim(0)}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1
            className="text-3xl font-bold text-white"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
          >
            Welcome back, <span style={{ color: "#2FE6D1" }}>{username}!</span>
          </h1>
          <p className="text-white/50 mt-1 text-sm">{dateStr}</p>
        </div>
        <div className="flex items-center gap-2 text-white/70 text-sm">
          <Flame size={16} style={{ color: "#FF7043" }} />
          <span>
            Semester {timetable.semester} · Year {timetable.year}
          </span>
        </div>
      </motion.div>

      {/* Row 1: 3 cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div {...cardAnim(1)}>
          <GlassCard
            lightMode={!darkMode}
            className="flex flex-col items-center justify-center gap-3 min-h-[160px]"
          >
            <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">
              Today's Progress
            </p>
            <DonutChart percent={checklistPercent} color="#2FE6D1" size={90} />
            <p className="text-white/50 text-xs">
              {prayersDone}/5 prayers · {tasksDone}/{totalTasks} tasks
            </p>
          </GlassCard>
        </motion.div>
        <motion.div {...cardAnim(2)}>
          <GlassCard
            lightMode={!darkMode}
            className="flex flex-col items-center justify-center gap-3 min-h-[160px]"
          >
            <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">
              Attendance
            </p>
            <DonutChart
              percent={totalAttendance}
              color={totalAttendance < 75 ? "#FF5555" : "#36D399"}
              size={90}
            />
            {totalAttendance < 75 && (
              <p className="text-red-400 text-xs flex items-center gap-1">
                <AlertTriangle size={10} />
                Below 75%!
              </p>
            )}
          </GlassCard>
        </motion.div>
        <motion.div {...cardAnim(3)}>
          <GlassCard
            lightMode={!darkMode}
            className="flex flex-col justify-center min-h-[160px]"
          >
            <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-3">
              Next Class
            </p>
            {nextClass ? (
              <>
                <div className="flex items-center gap-2 mb-2">
                  {nextClass.isLab ? (
                    <FlaskConical size={20} style={{ color: "#2FE6D1" }} />
                  ) : (
                    <BookOpen size={20} style={{ color: "#4AA3FF" }} />
                  )}
                  <span className="text-white font-bold text-lg">
                    {nextClass.subject}
                  </span>
                </div>
                <p className="text-white/50 text-sm">
                  {nextClass.startTime} – {nextClass.endTime}
                </p>
                <PeriodPill period={nextClass} />
              </>
            ) : (
              <p className="text-white/40 text-sm">No more classes today 🎉</p>
            )}
          </GlassCard>
        </motion.div>
      </div>

      {/* Row 2: Today's timetable + Namaz */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div {...cardAnim(4)}>
          <GlassCard lightMode={!darkMode}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-white font-semibold">Today's Timetable</p>
              <span className="text-white/50 text-xs">{dayName}</span>
            </div>
            {todayPeriods.length === 0 ? (
              <p className="text-white/40 text-sm text-center py-4">
                No classes today 🏖️
              </p>
            ) : (
              <div className="space-y-2">
                {todayPeriods.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between py-2 border-b border-white/10 last:border-0"
                  >
                    <div className="flex items-center gap-2">
                      {p.isLab ? (
                        <FlaskConical size={14} style={{ color: "#2FE6D1" }} />
                      ) : (
                        <BookOpen size={14} style={{ color: "#4AA3FF" }} />
                      )}
                      <span className="text-white text-sm">{p.subject}</span>
                    </div>
                    <span className="text-white/50 text-xs">{p.startTime}</span>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </motion.div>
        <motion.div {...cardAnim(5)}>
          <GlassCard lightMode={!darkMode}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-white font-semibold">Prayer Times</p>
              {nextPrayer && (
                <span
                  className="text-xs px-2 py-1 rounded-full"
                  style={{
                    background: "rgba(47,230,209,0.15)",
                    color: "#2FE6D1",
                  }}
                >
                  {nextPrayer.prayer} in {countdown}
                </span>
              )}
            </div>
            <div className="space-y-2">
              {todayPrayers.map(({ prayer, time }) => {
                const isNext = nextPrayer?.prayer === prayer;
                return (
                  <div
                    key={prayer}
                    className={`flex items-center justify-between py-1.5 px-2 rounded-lg transition-all ${
                      isNext ? "" : ""
                    }`}
                    style={
                      isNext
                        ? {
                            background: "rgba(47,230,209,0.12)",
                            border: "1px solid rgba(47,230,209,0.25)",
                          }
                        : {}
                    }
                  >
                    <div className="flex items-center gap-2">
                      <span>{PRAYER_ICONS[prayer]}</span>
                      <span
                        className={`text-sm font-medium ${isNext ? "text-cyan-400" : "text-white/80"}`}
                      >
                        {prayer}
                      </span>
                    </div>
                    <span
                      className={`text-sm ${isNext ? "text-cyan-300 font-semibold" : "text-white/50"}`}
                    >
                      {formatPrayerTime(time)}
                    </span>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// TIMETABLE TAB
// ─────────────────────────────────────────────
function TimetableTab({
  timetable,
  onTimetableChange,
  darkMode,
}: {
  timetable: Timetable;
  onTimetableChange: (tt: Timetable) => void;
  darkMode: boolean;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [semOpen, setSemOpen] = useState(false);
  const [editTT, setEditTT] = useState<Timetable>(timetable);
  const [semInput, setSemInput] = useState({
    semester: timetable.semester,
    year: timetable.year,
  });

  const handleSaveTimetable = () => {
    onTimetableChange(editTT);
    setEditOpen(false);
  };

  const handleChangeSemester = () => {
    const newTT: Timetable = {
      ...timetable,
      semester: semInput.semester,
      year: semInput.year,
    };
    onTimetableChange(newTT);
    setSemOpen(false);
  };

  const updatePeriod = (
    day: string,
    idx: number,
    field: keyof Period,
    value: string | boolean | number,
  ) => {
    setEditTT((prev) => {
      const updated = { ...prev };
      const periods = [...(prev.schedule[day]?.periods ?? [])];
      periods[idx] = { ...periods[idx], [field]: value };
      updated.schedule = { ...prev.schedule, [day]: { periods } };
      return updated;
    });
  };

  const addPeriod = (day: string) => {
    setEditTT((prev) => {
      const periods = [
        ...(prev.schedule[day]?.periods ?? []),
        {
          id: newId(),
          subject: "New Subject",
          isLab: false,
          spanPeriods: 1,
          startTime: "9:00 AM",
          endTime: "10:00 AM",
        },
      ];
      return { ...prev, schedule: { ...prev.schedule, [day]: { periods } } };
    });
  };

  const removePeriod = (day: string, idx: number) => {
    setEditTT((prev) => {
      const periods = (prev.schedule[day]?.periods ?? []).filter(
        (_, i) => i !== idx,
      );
      return { ...prev, schedule: { ...prev.schedule, [day]: { periods } } };
    });
  };

  const cardAnim = (i: number) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: i * 0.08, duration: 0.4 },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
          >
            Weekly Timetable
          </h2>
          <p className="text-white/50 text-sm">
            Semester {timetable.semester} · Year {timetable.year}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            data-ocid="timetable.edit_button"
            onClick={() => {
              setEditTT(timetable);
              setEditOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90"
            style={{ background: "linear-gradient(135deg, #2FE6D1, #4AA3FF)" }}
          >
            <Edit2 size={14} />
            Edit Timetable
          </button>
          <button
            type="button"
            data-ocid="timetable.semester.button"
            onClick={() => setSemOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white/80 transition-all hover:bg-white/10"
            style={{ border: "1px solid rgba(255,255,255,0.2)" }}
          >
            <Layers size={14} />
            Change Semester
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {DAYS.map((day, di) => (
          <motion.div key={day} {...cardAnim(di)}>
            <GlassCard lightMode={!darkMode}>
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <CalendarDays size={16} style={{ color: "#2FE6D1" }} />
                {day}
              </h3>
              {(timetable.schedule[day]?.periods ?? []).length === 0 ? (
                <p className="text-white/40 text-sm">No classes</p>
              ) : (
                <div className="space-y-2">
                  {(timetable.schedule[day]?.periods ?? []).map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center gap-3 py-2 border-b border-white/10 last:border-0"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        {p.isLab ? (
                          <FlaskConical
                            size={16}
                            style={{ color: "#2FE6D1" }}
                          />
                        ) : (
                          <BookOpen size={16} style={{ color: "#4AA3FF" }} />
                        )}
                        <span className="text-white text-sm font-medium truncate">
                          {p.subject}
                        </span>
                        {p.isLab && (
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full"
                            style={{
                              background: "rgba(47,230,209,0.15)",
                              color: "#2FE6D1",
                            }}
                          >
                            LAB
                          </span>
                        )}
                      </div>
                      <span className="text-white/50 text-xs">
                        {p.startTime} – {p.endTime}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* Edit Timetable Modal */}
      <AnimatePresence>
        {editOpen && (
          <motion.div
            data-ocid="timetable.edit.modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto"
            style={{ background: "rgba(0,0,0,0.7)" }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-3xl my-8 glass-card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-white font-bold text-xl">Edit Timetable</h3>
                <button
                  type="button"
                  data-ocid="timetable.edit.close_button"
                  onClick={() => setEditOpen(false)}
                  className="text-white/60 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-6 max-h-[70vh] overflow-y-auto scrollbar-glass pr-2">
                {DAYS.map((day) => (
                  <div key={day}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-white/80 font-semibold text-sm uppercase tracking-wider">
                        {day}
                      </h4>
                      <button
                        type="button"
                        onClick={() => addPeriod(day)}
                        className="flex items-center gap-1 text-cyan-400 text-xs hover:text-cyan-300 transition-colors"
                      >
                        <Plus size={12} />
                        Add Period
                      </button>
                    </div>
                    <div className="space-y-2">
                      {(editTT.schedule[day]?.periods ?? []).map((p, idx) => (
                        <div
                          key={p.id}
                          className="flex flex-wrap gap-2 items-center p-3 rounded-lg"
                          style={{ background: "rgba(255,255,255,0.05)" }}
                        >
                          <input
                            value={p.subject}
                            onChange={(e) =>
                              updatePeriod(day, idx, "subject", e.target.value)
                            }
                            className="flex-1 min-w-[120px] px-2 py-1 rounded-lg text-sm text-white outline-none"
                            style={{
                              background: "rgba(255,255,255,0.1)",
                              border: "1px solid rgba(255,255,255,0.15)",
                            }}
                          />
                          <input
                            value={p.startTime}
                            onChange={(e) =>
                              updatePeriod(
                                day,
                                idx,
                                "startTime",
                                e.target.value,
                              )
                            }
                            className="w-24 px-2 py-1 rounded-lg text-xs text-white outline-none"
                            style={{
                              background: "rgba(255,255,255,0.1)",
                              border: "1px solid rgba(255,255,255,0.15)",
                            }}
                          />
                          <input
                            value={p.endTime}
                            onChange={(e) =>
                              updatePeriod(day, idx, "endTime", e.target.value)
                            }
                            className="w-24 px-2 py-1 rounded-lg text-xs text-white outline-none"
                            style={{
                              background: "rgba(255,255,255,0.1)",
                              border: "1px solid rgba(255,255,255,0.15)",
                            }}
                          />
                          <label className="flex items-center gap-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={p.isLab}
                              onChange={(e) =>
                                updatePeriod(
                                  day,
                                  idx,
                                  "isLab",
                                  e.target.checked,
                                )
                              }
                              className="accent-cyan-400"
                            />
                            <span className="text-white/70 text-xs">Lab</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => removePeriod(day, idx)}
                            className="text-red-400 hover:text-red-300 p-1"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  data-ocid="timetable.edit.save_button"
                  onClick={handleSaveTimetable}
                  className="flex-1 py-2.5 rounded-xl font-semibold text-white text-sm"
                  style={{
                    background: "linear-gradient(135deg, #2FE6D1, #4AA3FF)",
                  }}
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  data-ocid="timetable.edit.cancel_button"
                  onClick={() => setEditOpen(false)}
                  className="px-6 py-2.5 rounded-xl text-white/70 text-sm hover:bg-white/10 transition-colors"
                  style={{ border: "1px solid rgba(255,255,255,0.2)" }}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Change Semester Modal */}
      <AnimatePresence>
        {semOpen && (
          <motion.div
            data-ocid="timetable.semester.modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.7)" }}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-sm glass-card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-white font-bold text-lg">
                  Change Semester
                </h3>
                <button
                  type="button"
                  data-ocid="timetable.semester.close_button"
                  onClick={() => setSemOpen(false)}
                  className="text-white/60 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="text-white/60 text-sm mb-4">
                ⚠️ Changing semester will reset all attendance data.
              </p>
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="sem-semester"
                    className="text-white/70 text-xs mb-1 block"
                  >
                    Semester
                  </label>
                  <input
                    id="sem-semester"
                    type="number"
                    min={1}
                    max={8}
                    value={semInput.semester}
                    onChange={(e) =>
                      setSemInput((p) => ({
                        ...p,
                        semester: Number.parseInt(e.target.value) || 1,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      border: "1px solid rgba(255,255,255,0.2)",
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="sem-year"
                    className="text-white/70 text-xs mb-1 block"
                  >
                    Year
                  </label>
                  <input
                    id="sem-year"
                    type="number"
                    min={1}
                    max={4}
                    value={semInput.year}
                    onChange={(e) =>
                      setSemInput((p) => ({
                        ...p,
                        year: Number.parseInt(e.target.value) || 1,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none"
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      border: "1px solid rgba(255,255,255,0.2)",
                    }}
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-5">
                <button
                  type="button"
                  data-ocid="timetable.semester.confirm_button"
                  onClick={handleChangeSemester}
                  className="flex-1 py-2.5 rounded-xl font-semibold text-white text-sm"
                  style={{
                    background: "linear-gradient(135deg, #8B5CF6, #4AA3FF)",
                  }}
                >
                  Confirm Change
                </button>
                <button
                  type="button"
                  data-ocid="timetable.semester.cancel_button"
                  onClick={() => setSemOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-white/70 text-sm hover:bg-white/10 transition-colors"
                  style={{ border: "1px solid rgba(255,255,255,0.2)" }}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────
// ATTENDANCE TAB
// ─────────────────────────────────────────────
function AttendanceTab({
  timetable,
  attendance,
  onAttendanceChange,
  darkMode,
}: {
  timetable: Timetable;
  attendance: AttendanceData;
  onAttendanceChange: (a: AttendanceData) => void;
  darkMode: boolean;
}) {
  const [markOpen, setMarkOpen] = useState(false);
  const [markDate, setMarkDate] = useState(dateKey(new Date()));
  const [markLog, setMarkLog] = useState<Record<string, boolean>>({});

  const openMarkModal = () => {
    const today = new Date();
    const dk = dateKey(today);
    setMarkDate(dk);
    const existing = attendance.dailyLog[dk] ?? {};
    const periods = timetable.schedule[getDayName(today)]?.periods ?? [];
    const log: Record<string, boolean> = {};
    for (const p of periods) {
      log[p.subject] = existing[p.subject] ?? false;
    }
    setMarkLog(log);
    setMarkOpen(true);
  };

  const saveAttendance = () => {
    const updated = { ...attendance };
    const prevLog = attendance.dailyLog[markDate] ?? {};
    updated.dailyLog = { ...attendance.dailyLog, [markDate]: markLog };
    // Recompute subjects
    const subjects = { ...attendance.subjects };
    for (const subj of Object.keys(markLog)) {
      if (!subjects[subj]) subjects[subj] = { held: 0, attended: 0 };
      const wasPresent = prevLog[subj];
      const isPresent = markLog[subj];
      if (wasPresent === undefined) {
        // New entry
        subjects[subj] = {
          held: subjects[subj].held + 1,
          attended: subjects[subj].attended + (isPresent ? 1 : 0),
        };
      } else {
        // Update: reverse prev, apply new
        subjects[subj] = {
          held: subjects[subj].held,
          attended:
            subjects[subj].attended -
            (wasPresent ? 1 : 0) +
            (isPresent ? 1 : 0),
        };
      }
    }
    updated.subjects = subjects;
    onAttendanceChange(updated);
    setMarkOpen(false);
  };

  const subjects = Object.entries(attendance.subjects);
  const cardAnim = (i: number) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: i * 0.08, duration: 0.4 },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
          >
            Attendance Tracker
          </h2>
          <p className="text-white/50 text-sm">
            Semester {attendance.semester} · Year {attendance.year}
          </p>
        </div>
        <button
          type="button"
          data-ocid="attendance.mark.open_modal_button"
          onClick={openMarkModal}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white"
          style={{ background: "linear-gradient(135deg, #36D399, #4AA3FF)" }}
        >
          <Plus size={14} />
          Mark Today's Attendance
        </button>
      </div>

      <motion.div {...cardAnim(0)}>
        <GlassCard lightMode={!darkMode}>
          {subjects.length === 0 ? (
            <p
              data-ocid="attendance.empty_state"
              className="text-white/40 text-center py-8"
            >
              No subjects found. Edit your timetable first.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table data-ocid="attendance.table" className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-white/60 text-left py-2 pr-4">
                      Subject
                    </th>
                    <th className="text-white/60 text-center py-2 px-2">
                      Held
                    </th>
                    <th className="text-white/60 text-center py-2 px-2">
                      Attended
                    </th>
                    <th className="text-white/60 text-center py-2 px-2">%</th>
                    <th className="text-white/60 text-center py-2 pl-2">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map(([subj, data], i) => {
                    const pct =
                      data.held === 0
                        ? 100
                        : Math.round((data.attended / data.held) * 100);
                    const warn = pct < 75 && data.held > 0;
                    return (
                      <tr
                        key={subj}
                        data-ocid={`attendance.item.${i + 1}`}
                        className="border-b border-white/5 last:border-0"
                      >
                        <td className="py-3 pr-4">
                          <span
                            className={warn ? "text-red-300" : "text-white"}
                          >
                            {subj}
                          </span>
                        </td>
                        <td className="text-center text-white/70 px-2">
                          {data.held}
                        </td>
                        <td className="text-center text-white/70 px-2">
                          {data.attended}
                        </td>
                        <td className="text-center px-2">
                          <span
                            className={
                              warn
                                ? "text-red-400 font-bold"
                                : "text-green-400 font-bold"
                            }
                          >
                            {data.held === 0 ? "—" : `${pct}%`}
                          </span>
                        </td>
                        <td className="text-center pl-2">
                          {data.held === 0 ? (
                            <span className="text-white/40 text-xs">
                              No data
                            </span>
                          ) : warn ? (
                            <span
                              className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                              style={{
                                background: "rgba(255,85,85,0.15)",
                                color: "#FF5555",
                              }}
                            >
                              <AlertTriangle size={10} />
                              Low
                            </span>
                          ) : (
                            <span
                              className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                              style={{
                                background: "rgba(54,211,153,0.15)",
                                color: "#36D399",
                              }}
                            >
                              ✓ Good
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      </motion.div>

      {/* Daily log preview */}
      {Object.keys(attendance.dailyLog).length > 0 && (
        <motion.div {...cardAnim(1)} className="mt-4">
          <GlassCard lightMode={!darkMode}>
            <p className="text-white font-semibold mb-4">Recent Daily Log</p>
            <div className="space-y-2">
              {Object.entries(attendance.dailyLog)
                .slice(-7)
                .reverse()
                .map(([date, log]) => (
                  <div
                    key={date}
                    className="flex flex-wrap items-center gap-2 py-2 border-b border-white/10 last:border-0"
                  >
                    <span className="text-white/60 text-xs w-24">{date}</span>
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(log).map(([subj, present]) => (
                        <span
                          key={subj}
                          className="text-xs px-2 py-0.5 rounded-full"
                          style={{
                            background: present
                              ? "rgba(54,211,153,0.15)"
                              : "rgba(255,85,85,0.15)",
                            color: present ? "#36D399" : "#FF5555",
                          }}
                        >
                          {subj}: {present ? "✓" : "✗"}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Mark Attendance Modal */}
      <AnimatePresence>
        {markOpen && (
          <motion.div
            data-ocid="attendance.mark.modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.7)" }}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-sm glass-card p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-white font-bold">Mark Attendance</h3>
                <button
                  type="button"
                  data-ocid="attendance.mark.close_button"
                  onClick={() => setMarkOpen(false)}
                  className="text-white/60 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="text-white/50 text-xs mb-4">{markDate}</p>
              {Object.keys(markLog).length === 0 ? (
                <p className="text-white/40 text-sm text-center py-4">
                  No classes scheduled today
                </p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(markLog).map(([subj, present]) => (
                    <div
                      key={subj}
                      className="flex items-center justify-between p-3 rounded-xl transition-all hover:bg-white/5"
                    >
                      <span className="text-white text-sm">{subj}</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setMarkLog((p) => ({ ...p, [subj]: true }))
                          }
                          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                            present
                              ? "text-white"
                              : "text-white/40 hover:text-white/70"
                          }`}
                          style={
                            present
                              ? {
                                  background: "rgba(54,211,153,0.3)",
                                  border: "1px solid rgba(54,211,153,0.5)",
                                }
                              : { border: "1px solid rgba(255,255,255,0.1)" }
                          }
                        >
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMarkLog((p) => ({ ...p, [subj]: false }))
                          }
                          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                            !present
                              ? "text-white"
                              : "text-white/40 hover:text-white/70"
                          }`}
                          style={
                            !present
                              ? {
                                  background: "rgba(255,85,85,0.3)",
                                  border: "1px solid rgba(255,85,85,0.5)",
                                }
                              : { border: "1px solid rgba(255,255,255,0.1)" }
                          }
                        >
                          Absent
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-3 mt-5">
                <button
                  type="button"
                  data-ocid="attendance.mark.confirm_button"
                  onClick={saveAttendance}
                  className="flex-1 py-2.5 rounded-xl font-semibold text-white text-sm"
                  style={{
                    background: "linear-gradient(135deg, #36D399, #4AA3FF)",
                  }}
                >
                  Save
                </button>
                <button
                  type="button"
                  data-ocid="attendance.mark.cancel_button"
                  onClick={() => setMarkOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-white/70 text-sm hover:bg-white/10"
                  style={{ border: "1px solid rgba(255,255,255,0.2)" }}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────
// SETTINGS TAB
// ─────────────────────────────────────────────
function SettingsTab({
  username,
  namaz,
  darkMode,
  onUsernameChange,
  onNamazChange,
  onDarkModeChange,
  onExport,
  onReset,
}: {
  username: string;
  namaz: NamazSchedule;
  darkMode: boolean;
  onUsernameChange: (n: string) => void;
  onNamazChange: (n: NamazSchedule) => void;
  onDarkModeChange: (v: boolean) => void;
  onExport: () => void;
  onReset: () => void;
}) {
  const [editNamaz, setEditNamaz] = useState<NamazSchedule>(namaz);
  const [editUsername, setEditUsername] = useState(username);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [overrideDay, setOverrideDay] = useState("Friday");
  const [savedMsg, setSavedMsg] = useState("");

  const updatePrayerDefault = (
    prayer: Prayer,
    field: "hour" | "minute",
    val: number,
  ) => {
    setEditNamaz((prev) => ({
      ...prev,
      default: {
        ...prev.default,
        [prayer]: { ...prev.default[prayer], [field]: val },
      },
    }));
  };

  const updateOverride = (
    day: string,
    prayer: Prayer,
    field: "hour" | "minute",
    val: number,
  ) => {
    setEditNamaz((prev) => ({
      ...prev,
      overrides: {
        ...prev.overrides,
        [day]: {
          ...(prev.overrides[day] ?? {}),
          [prayer]: {
            ...(prev.overrides[day]?.[prayer] ?? prev.default[prayer]),
            [field]: val,
          },
        },
      },
    }));
  };

  const removeOverrideDay = (day: string) => {
    setEditNamaz((prev) => {
      const o = { ...prev.overrides };
      delete o[day];
      return { ...prev, overrides: o };
    });
  };

  const addOverrideDay = () => {
    if (!editNamaz.overrides[overrideDay]) {
      setEditNamaz((prev) => ({
        ...prev,
        overrides: { ...prev.overrides, [overrideDay]: {} },
      }));
    }
  };

  const saveSettings = () => {
    onNamazChange(editNamaz);
    onUsernameChange(editUsername);
    setSavedMsg("Saved!");
    setTimeout(() => setSavedMsg(""), 2000);
  };

  const cardAnim = (i: number) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: i * 0.1, duration: 0.4 },
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <motion.div {...cardAnim(0)}>
        <h2
          className="text-2xl font-bold text-white mb-6"
          style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
        >
          Settings
        </h2>
      </motion.div>

      {/* Username */}
      <motion.div {...cardAnim(0)}>
        <GlassCard lightMode={!darkMode}>
          <div className="flex items-center gap-2 mb-4">
            <User size={16} style={{ color: "#2FE6D1" }} />
            <h3 className="text-white font-semibold">Profile</h3>
          </div>
          <div className="flex gap-3">
            <input
              data-ocid="settings.username.input"
              value={editUsername}
              onChange={(e) => setEditUsername(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg text-white text-sm outline-none"
              style={{
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
              placeholder="Your name"
            />
          </div>
        </GlassCard>
      </motion.div>

      {/* Dark mode */}
      <motion.div {...cardAnim(1)}>
        <GlassCard lightMode={!darkMode}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {darkMode ? (
                <Moon size={18} style={{ color: "#8B5CF6" }} />
              ) : (
                <Sun size={18} style={{ color: "#FFC107" }} />
              )}
              <div>
                <p className="text-white font-medium text-sm">Dark Mode</p>
                <p className="text-white/50 text-xs">
                  Toggle between dark and light appearance
                </p>
              </div>
            </div>
            <button
              type="button"
              data-ocid="settings.darkmode.toggle"
              onClick={() => onDarkModeChange(!darkMode)}
              className={`relative w-12 h-6 rounded-full transition-all ${darkMode ? "" : ""}`}
              style={{
                background: darkMode
                  ? "linear-gradient(135deg, #8B5CF6, #4AA3FF)"
                  : "rgba(255,255,255,0.2)",
              }}
            >
              <span
                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${darkMode ? "left-7" : "left-1"}`}
              />
            </button>
          </div>
        </GlassCard>
      </motion.div>

      {/* Namaz Times */}
      <motion.div {...cardAnim(2)}>
        <GlassCard lightMode={!darkMode}>
          <div className="flex items-center gap-2 mb-4">
            <Clock size={16} style={{ color: "#2FE6D1" }} />
            <h3 className="text-white font-semibold">Default Prayer Times</h3>
          </div>
          <div className="space-y-3">
            {PRAYERS.map((prayer) => (
              <div key={prayer} className="flex items-center gap-3">
                <span className="text-lg w-6">{PRAYER_ICONS[prayer]}</span>
                <span className="text-white/80 text-sm w-20">{prayer}</span>
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={editNamaz.default[prayer].hour}
                    onChange={(e) =>
                      updatePrayerDefault(
                        prayer,
                        "hour",
                        Number.parseInt(e.target.value) || 0,
                      )
                    }
                    className="w-16 px-2 py-1 rounded-lg text-white text-sm text-center outline-none"
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      border: "1px solid rgba(255,255,255,0.2)",
                    }}
                  />
                  <span className="text-white/50">:</span>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={editNamaz.default[prayer].minute}
                    onChange={(e) =>
                      updatePrayerDefault(
                        prayer,
                        "minute",
                        Number.parseInt(e.target.value) || 0,
                      )
                    }
                    className="w-16 px-2 py-1 rounded-lg text-white text-sm text-center outline-none"
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      border: "1px solid rgba(255,255,255,0.2)",
                    }}
                  />
                  <span className="text-white/40 text-xs">
                    {formatPrayerTime(editNamaz.default[prayer])}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </motion.div>

      {/* Day Overrides */}
      <motion.div {...cardAnim(3)}>
        <GlassCard lightMode={!darkMode}>
          <div className="flex items-center gap-2 mb-4">
            <CalendarDays size={16} style={{ color: "#8B5CF6" }} />
            <h3 className="text-white font-semibold">Day-wise Overrides</h3>
          </div>
          {Object.entries(editNamaz.overrides).map(([day, overrides]) => (
            <div
              key={day}
              className="mb-4 p-3 rounded-xl"
              style={{ background: "rgba(255,255,255,0.05)" }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-white/80 font-medium text-sm">{day}</span>
                <button
                  type="button"
                  onClick={() => removeOverrideDay(day)}
                  className="text-red-400 hover:text-red-300"
                >
                  <X size={14} />
                </button>
              </div>
              {PRAYERS.map((prayer) => (
                <div key={prayer} className="flex items-center gap-2 mb-2">
                  <span className="text-white/50 text-xs w-16">{prayer}</span>
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={
                      overrides[prayer]?.hour ?? editNamaz.default[prayer].hour
                    }
                    onChange={(e) =>
                      updateOverride(
                        day,
                        prayer,
                        "hour",
                        Number.parseInt(e.target.value) || 0,
                      )
                    }
                    className="w-14 px-2 py-1 rounded text-white text-xs text-center outline-none"
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      border: "1px solid rgba(255,255,255,0.15)",
                    }}
                  />
                  <span className="text-white/30">:</span>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={
                      overrides[prayer]?.minute ??
                      editNamaz.default[prayer].minute
                    }
                    onChange={(e) =>
                      updateOverride(
                        day,
                        prayer,
                        "minute",
                        Number.parseInt(e.target.value) || 0,
                      )
                    }
                    className="w-14 px-2 py-1 rounded text-white text-xs text-center outline-none"
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      border: "1px solid rgba(255,255,255,0.15)",
                    }}
                  />
                </div>
              ))}
            </div>
          ))}
          <div className="flex gap-2 mt-2">
            <select
              value={overrideDay}
              onChange={(e) => setOverrideDay(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg text-white text-sm outline-none"
              style={{
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              {[
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
              ].map((d) => (
                <option key={d} value={d} style={{ background: "#1a2a4a" }}>
                  {d}
                </option>
              ))}
            </select>
            <button
              type="button"
              data-ocid="settings.override.add_button"
              onClick={addOverrideDay}
              className="px-4 py-2 rounded-lg text-white text-sm hover:bg-white/10 transition-colors"
              style={{ border: "1px solid rgba(255,255,255,0.2)" }}
            >
              <Plus size={14} />
            </button>
          </div>
        </GlassCard>
      </motion.div>

      {/* Actions */}
      <motion.div {...cardAnim(4)}>
        <GlassCard lightMode={!darkMode}>
          <h3 className="text-white font-semibold mb-4">Data Management</h3>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              data-ocid="settings.export.button"
              onClick={onExport}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #36D399, #4AA3FF)",
              }}
            >
              <Download size={14} />
              Export Data
            </button>
            <button
              type="button"
              data-ocid="settings.reset.delete_button"
              onClick={() => setResetConfirm(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white/80 transition-all hover:bg-white/10"
              style={{
                border: "1px solid rgba(255,85,85,0.4)",
                color: "#FF5555",
              }}
            >
              <RefreshCw size={14} />
              Reset All Data
            </button>
          </div>
        </GlassCard>
      </motion.div>

      {/* Save */}
      <motion.div {...cardAnim(5)} className="flex gap-3">
        <button
          type="button"
          data-ocid="settings.save_button"
          onClick={saveSettings}
          className="flex-1 py-3 rounded-xl font-semibold text-white text-sm flex items-center justify-center gap-2"
          style={{ background: "linear-gradient(135deg, #2FE6D1, #4AA3FF)" }}
        >
          <Save size={16} />
          {savedMsg || "Save Settings"}
        </button>
      </motion.div>

      {/* Reset Confirm */}
      <AnimatePresence>
        {resetConfirm && (
          <motion.div
            data-ocid="settings.reset.dialog"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.7)" }}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="w-full max-w-sm glass-card p-6 text-center"
            >
              <AlertTriangle
                size={32}
                className="mx-auto mb-3"
                style={{ color: "#FF5555" }}
              />
              <h3 className="text-white font-bold text-lg mb-2">
                Reset All Data?
              </h3>
              <p className="text-white/60 text-sm mb-5">
                This will clear all your attendance, checklist, and settings
                data. This cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  data-ocid="settings.reset.confirm_button"
                  onClick={() => {
                    onReset();
                    setResetConfirm(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl font-semibold text-white text-sm"
                  style={{
                    background: "linear-gradient(135deg, #FF5555, #FF8C00)",
                  }}
                >
                  Reset Everything
                </button>
                <button
                  type="button"
                  data-ocid="settings.reset.cancel_button"
                  onClick={() => setResetConfirm(false)}
                  className="px-5 py-2.5 rounded-xl text-white/70 text-sm hover:bg-white/10"
                  style={{ border: "1px solid rgba(255,255,255,0.2)" }}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────
// CHECKLIST TAB
// ─────────────────────────────────────────────
function ChecklistTab({
  checklist,
  onChecklistChange,
  darkMode,
}: {
  checklist: Record<string, ChecklistDay>;
  onChecklistChange: (c: Record<string, ChecklistDay>) => void;
  darkMode: boolean;
}) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [newTask, setNewTask] = useState("");
  const dk = dateKey(currentDate);

  const getDay = useCallback((): ChecklistDay => {
    if (checklist[dk]) return checklist[dk];
    const prayers = {} as Record<Prayer, boolean>;
    for (const p of PRAYERS) {
      prayers[p] = false;
    }
    return {
      prayers,
      tasks: DEFAULT_TASKS.map((t) => ({ ...t, done: false })),
    };
  }, [checklist, dk]);

  const day = getDay();

  const togglePrayer = (prayer: Prayer) => {
    const updated = {
      ...checklist,
      [dk]: {
        ...day,
        prayers: { ...day.prayers, [prayer]: !day.prayers[prayer] },
      },
    };
    onChecklistChange(updated);
  };

  const toggleTask = (taskId: string) => {
    const tasks = day.tasks.map((t) =>
      t.id === taskId ? { ...t, done: !t.done } : t,
    );
    onChecklistChange({ ...checklist, [dk]: { ...day, tasks } });
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    const tasks = [
      ...day.tasks,
      { id: newId(), label: newTask.trim(), done: false },
    ];
    onChecklistChange({ ...checklist, [dk]: { ...day, tasks } });
    setNewTask("");
  };

  const removeTask = (taskId: string) => {
    const tasks = day.tasks.filter((t) => t.id !== taskId);
    onChecklistChange({ ...checklist, [dk]: { ...day, tasks } });
  };

  const prayersDone = PRAYERS.filter((p) => day.prayers[p]).length;
  const tasksDone = day.tasks.filter((t) => t.done).length;
  const total = PRAYERS.length + day.tasks.length;
  const pct =
    total > 0 ? Math.round(((prayersDone + tasksDone) / total) * 100) : 0;

  const dateLabel = currentDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const isToday = dateKey(currentDate) === dateKey(new Date());

  const cardAnim = (i: number) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: i * 0.1, duration: 0.4 },
  });

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      {/* Header + date nav */}
      <motion.div
        {...cardAnim(0)}
        className="flex items-center justify-between"
      >
        <h2
          className="text-2xl font-bold text-white"
          style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
        >
          Daily Checklist
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-ocid="checklist.pagination_prev"
            onClick={() =>
              setCurrentDate((d) => {
                const nd = new Date(d);
                nd.setDate(nd.getDate() - 1);
                return nd;
              })
            }
            className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-white/80 text-sm font-medium">
            {dateLabel}
            {isToday && " (Today)"}
          </span>
          <button
            type="button"
            data-ocid="checklist.pagination_next"
            onClick={() =>
              setCurrentDate((d) => {
                const nd = new Date(d);
                nd.setDate(nd.getDate() + 1);
                return nd;
              })
            }
            className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </motion.div>

      {/* Progress */}
      <motion.div {...cardAnim(1)}>
        <GlassCard lightMode={!darkMode} className="flex items-center gap-6">
          <DonutChart percent={pct} color="#8B5CF6" size={80} />
          <div>
            <p className="text-white font-semibold">Day Progress</p>
            <p className="text-white/50 text-sm">
              {prayersDone}/5 prayers · {tasksDone}/{day.tasks.length} tasks
            </p>
          </div>
        </GlassCard>
      </motion.div>

      {/* Prayers */}
      <motion.div {...cardAnim(2)}>
        <GlassCard lightMode={!darkMode}>
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <span>🕌</span>Prayer Tracker
          </h3>
          <div className="grid grid-cols-1 gap-2">
            {PRAYERS.map((prayer, i) => (
              <div
                key={prayer}
                data-ocid={`checklist.checkbox.${i + 1}`}
                className="flex items-center gap-3 cursor-pointer p-2 rounded-xl hover:bg-white/5 transition-all"
              >
                <button
                  type="button"
                  onClick={() => togglePrayer(prayer)}
                  aria-pressed={day.prayers[prayer]}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                    day.prayers[prayer] ? "border-cyan-400" : "border-white/30"
                  }`}
                  style={
                    day.prayers[prayer]
                      ? { background: "rgba(47,230,209,0.2)" }
                      : {}
                  }
                >
                  {day.prayers[prayer] && (
                    <span className="text-cyan-400 text-xs">✓</span>
                  )}
                </button>
                <span className="text-lg">{PRAYER_ICONS[prayer]}</span>
                <span
                  className={`text-sm font-medium transition-all ${day.prayers[prayer] ? "text-white/50 line-through" : "text-white/90"}`}
                >
                  {prayer}
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      </motion.div>

      {/* Tasks */}
      <motion.div {...cardAnim(3)}>
        <GlassCard lightMode={!darkMode}>
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <BookMarked size={16} style={{ color: "#4AA3FF" }} />
            Academic Tasks
          </h3>
          <div className="space-y-2 mb-4">
            {day.tasks.map((task, i) => (
              <div
                key={task.id}
                data-ocid={`checklist.item.${i + 1}`}
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-all group"
              >
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-pressed={task.done}
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ${
                    task.done ? "border-blue-400" : "border-white/30"
                  }`}
                  style={
                    task.done ? { background: "rgba(74,163,255,0.2)" } : {}
                  }
                >
                  {task.done && (
                    <span className="text-blue-400 text-xs">✓</span>
                  )}
                </button>
                <span
                  className={`flex-1 text-sm transition-all ${task.done ? "text-white/40 line-through" : "text-white/90"}`}
                >
                  {task.label}
                </span>
                <button
                  type="button"
                  onClick={() => removeTask(task.id)}
                  data-ocid={`checklist.delete_button.${i + 1}`}
                  className="opacity-0 group-hover:opacity-100 text-red-400/60 hover:text-red-400 transition-all p-1"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              data-ocid="checklist.input"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
              placeholder="Add a new task..."
              className="flex-1 px-3 py-2 rounded-lg text-white text-sm placeholder-white/30 outline-none"
              style={{
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.15)",
              }}
            />
            <button
              type="button"
              data-ocid="checklist.add_button"
              onClick={addTask}
              className="px-4 py-2 rounded-lg text-white text-sm transition-all"
              style={{
                background: "linear-gradient(135deg, #4AA3FF, #8B5CF6)",
              }}
            >
              <Plus size={16} />
            </button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}

// ─────────────────────────────────────────────
// APP
// ─────────────────────────────────────────────
export default function App() {
  const [username, setUsername] = useState(
    () => localStorage.getItem("sdt_username") ?? "",
  );
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("sdt_darkMode") !== "false",
  );
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [namaz, setNamaz] = useState<NamazSchedule>(() =>
    lsGet("sdt_namazTimes", DEFAULT_NAMAZ),
  );
  const [timetable, setTimetable] = useState<Timetable>(() =>
    lsGet("sdt_timetable", DEFAULT_TIMETABLE),
  );
  const [attendance, setAttendance] = useState<AttendanceData>(() => {
    const saved = lsGet<AttendanceData | null>("sdt_attendance", null);
    if (saved) return saved;
    return initAttendance(lsGet("sdt_timetable", DEFAULT_TIMETABLE));
  });
  const [checklist, setChecklist] = useState<Record<string, ChecklistDay>>(() =>
    lsGet("sdt_checklist", {}),
  );

  // Persist
  useEffect(() => {
    localStorage.setItem("sdt_username", username);
  }, [username]);
  useEffect(() => {
    localStorage.setItem("sdt_darkMode", String(darkMode));
  }, [darkMode]);
  useEffect(() => {
    lsSet("sdt_namazTimes", namaz);
  }, [namaz]);
  useEffect(() => {
    lsSet("sdt_timetable", timetable);
  }, [timetable]);
  useEffect(() => {
    lsSet("sdt_attendance", attendance);
  }, [attendance]);
  useEffect(() => {
    lsSet("sdt_checklist", checklist);
  }, [checklist]);

  const handleLogin = (name: string) => setUsername(name);

  const handleTimetableChange = (tt: Timetable) => {
    setTimetable(tt);
    // If semester/year changed, reset attendance
    if (tt.semester !== timetable.semester || tt.year !== timetable.year) {
      const fresh = initAttendance(tt);
      setAttendance(fresh);
    } else {
      // Merge subjects
      setAttendance((prev) => initAttendance(tt, prev));
    }
  };

  const handleExport = () => {
    const data = {
      username,
      darkMode,
      namaz,
      timetable,
      attendance,
      checklist,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `studentrak-backup-${dateKey(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    for (const k of ["sdt_attendance", "sdt_checklist", "sdt_timetable"]) {
      localStorage.removeItem(k);
    }
    setTimetable(DEFAULT_TIMETABLE);
    setAttendance(initAttendance(DEFAULT_TIMETABLE));
    setChecklist({});
    setNamaz(DEFAULT_NAMAZ);
  };

  const bgGradient = darkMode
    ? "linear-gradient(135deg, #0B1220 0%, #0B3B48 40%, #2B1440 100%)"
    : "linear-gradient(135deg, #162038 0%, #1a5060 40%, #3d2060 100%)";

  if (!username) return <LoginScreen onLogin={handleLogin} />;

  return (
    <div
      style={{ minHeight: "100vh", background: bgGradient }}
      className={darkMode ? "" : "light-mode"}
    >
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        username={username}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((v) => !v)}
      />
      <main style={{ minHeight: "calc(100vh - 64px)" }}>
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <DashboardTab
                username={username}
                timetable={timetable}
                attendance={attendance}
                namaz={namaz}
                checklist={checklist}
                darkMode={darkMode}
              />
            </motion.div>
          )}
          {activeTab === "timetable" && (
            <motion.div
              key="timetable"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <TimetableTab
                timetable={timetable}
                onTimetableChange={handleTimetableChange}
                darkMode={darkMode}
              />
            </motion.div>
          )}
          {activeTab === "attendance" && (
            <motion.div
              key="attendance"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <AttendanceTab
                timetable={timetable}
                attendance={attendance}
                onAttendanceChange={setAttendance}
                darkMode={darkMode}
              />
            </motion.div>
          )}
          {activeTab === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <SettingsTab
                username={username}
                namaz={namaz}
                darkMode={darkMode}
                onUsernameChange={setUsername}
                onNamazChange={setNamaz}
                onDarkModeChange={setDarkMode}
                onExport={handleExport}
                onReset={handleReset}
              />
            </motion.div>
          )}
          {activeTab === "checklist" && (
            <motion.div
              key="checklist"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChecklistTab
                checklist={checklist}
                onChecklistChange={setChecklist}
                darkMode={darkMode}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      {/* Footer */}
      <footer className="text-center py-6 text-white/30 text-xs">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-white/50 hover:text-white/70 transition-colors underline underline-offset-2"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
