# Student Discipline Tracker

## Current State
New project with empty Motoko backend scaffold. No existing frontend.

## Requested Changes (Diff)

### Add
- Login screen (ask username once, store in localStorage)
- Dashboard with glassmorphism cards: username welcome, today's progress %, salah completion, attendance summary
- Namaz (prayer) times settings panel with per-prayer editable times and day-wise overrides (e.g. Friday)
- Full weekly timetable view with:
  - Monday: OR LAB (2 periods, highlighted)
  - Tuesday: DBMS LAB (2 periods, highlighted)
  - Friday: CO LAB (2 periods, highlighted)
  - Theory subjects for other slots
- Edit Timetable modal: change subjects, lab/theory, period allocation, semester & year
- Semester Switch logic: resets attendance, keeps user settings, loads new timetable
- Smart Attendance System:
  - Auto-generates daily classes from timetable
  - Subject-wise % and total held vs attended
  - Warning badge if <75%
- Daily Checklist with namaz + academic tasks
- Dark mode toggle
- Calendar view of attendance
- Export/backup data as JSON

### Modify
- N/A (new project)

### Remove
- N/A

## Implementation Plan
1. Minimal Motoko backend (actor with no real logic since app is localStorage-based)
2. Frontend: App.tsx with localStorage hooks, routing between Login/Dashboard/Timetable/Attendance/Settings
3. Components:
   - LoginScreen
   - Dashboard (cards: progress, salah, attendance)
   - Timetable (weekly view + edit modal)
   - AttendanceTracker (subject-wise table + warnings)
   - NamazSettings (editable times per prayer, day overrides)
   - DailyChecklist (salah + tasks)
   - SemesterSwitch
   - DarkModeToggle
   - ExportData
4. Data models in localStorage:
   - username
   - namazTimes (default + day overrides)
   - timetable (per day, per period)
   - attendance (subject -> {held, attended}[])
   - currentSemester
   - darkMode
   - dailyChecklist (date-keyed)
