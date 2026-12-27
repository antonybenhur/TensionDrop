import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AnimatePresence, m as motion, MotionConfig } from "motion/react";
import * as Tabs from "@radix-ui/react-tabs";
import * as Tooltip from "@radix-ui/react-tooltip";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BedDouble,
  BookText,
  Check,
  ChevronDown,
  CircleHelp,
  Droplets,
  Dumbbell,
  Eye,
  Feather,
  Flower2,
  Headphones,
  Heart,
  LayoutGrid,
  ListChecks,
  Leaf,
  Menu,
  Moon,
  Scale,
  Pause,
  Pill,
  Play,
  Plus,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Sprout,
  Sun,
  Timer,
  TrendingUp,
  Volume2,
  VolumeX,
  Waves,
  Wind,
  X,
  type LucideIcon,
} from "lucide-react";
import { BrandMark, Modal, Slider, Tip, Toggle } from "./components/ui";
import { useSoundEngine } from "./components/SoundEngine";
import PageBoundary from "./components/PageBoundary";
import { useReminderEngine } from "./hooks/useReminderEngine";
import { defaultDesktop } from "./services/platform";
import { defaultAccessibility } from "./lib/wellness";
import Welcome from "./components/Welcome";
import {
  defaultSettings,
  localDate,
  useStored,
  type Completed,
  type Entry,
  type Feature,
  type SessionKind,
} from "./lib/store";
import "./App.css";
import "./eyes.css";
import "./libraries.css";
import "./tracking.css";
import "./habits.css";
import "./overview.css";
import "./wellness.css";
import "./songs.css";
import "./theme.css";
import "./dark.css";
import { readStored } from "./services/storage";
import { habitDue, setHabitLog, type Habit, type HabitLog } from "./lib/habits";
import {
  migrateRoutineReminders,
  nextRoutineTime,
  nextGenericTime,
  type RoutineReminder,
  type GenericReminder,
  type FastRecord,
  type FastState,
} from "./lib/planning";
import {
  getOption,
  getPractice,
  starterRoutines,
  type LibraryKind,
  type MasterRoutine,
  type MasterResult,
} from "./lib/practices";
import {
  eyePaces,
  getEyeExercise,
  getEyeRoutine,
  type EyeExerciseResult,
} from "./lib/eyes";

const Insights = lazy(() => import("./components/Insights"));
const Session = lazy(() => import("./components/Session"));
const EyeLibrary = lazy(() => import("./components/EyeLibrary"));
const EyeSession = lazy(() => import("./components/EyeSession"));
const EyeRoutineSession = lazy(() => import("./components/EyeRoutineSession"));
const PracticeLibrary = lazy(() => import("./components/PracticeLibrary"));
const RoutineStudio = lazy(() => import("./components/RoutineStudio"));
const MasterSession = lazy(() => import("./components/MasterSession"));
const RemindersPage = lazy(() => import("./components/RemindersPage"));
const FastingPage = lazy(() => import("./components/FastingPage"));
const WeightPage = lazy(() => import("./components/WeightPage"));
const HabitsPage = lazy(() => import("./components/HabitsPage"));
const TodayOverview = lazy(() => import("./components/TodayOverview"));
const RadioStations = lazy(() => import("./components/RadioStations"));
const SoundscapeSongs=lazy(()=>import("./components/SoundscapeSongs"));
const QuickReset=lazy(()=>import("./components/QuickReset"));
const WorkspaceComfort=lazy(()=>import("./components/WorkspaceComfort"));
const ComfortSettings=lazy(()=>import("./components/ComfortSettings"));
const MeditationPage=lazy(()=>import("./components/MeditationPage"));
const AffirmationsPage=lazy(()=>import("./components/AffirmationsPage"));
const WellbeingStats=lazy(()=>import("./components/WellbeingStats"));
const SupplementsPage=lazy(()=>import("./components/SupplementsPage"));
const JournalPage=lazy(()=>import("./components/JournalPage"));
const WorkoutPlannerPage=lazy(()=>import("./components/WorkoutPlannerPage"));
const HydrationPage=lazy(()=>import("./components/HydrationPage"));
const SleepPage=lazy(()=>import("./components/SleepPage"));
type Page =
  | "quick" | "workspace" | "comfort"
  | "overview"
  | "routines"
  | "eyes"
  | "somatic"
  | "movement"
  | "breathing"
  | "meditation"
  | "affirmations"
  | "reminders"
  | "habits"
  | "fasting"
  | "hydration"
  | "sleep"
  | "supplements"
  | "workouts"
  | "journal"
  | "weight"
  | "wellbeing"
  | "insights"
  | "soundscapes";
const navigation: {
  id: Page;
  label: string;
  icon: LucideIcon;
  group: "main" | "practices" | "journals";
}[] = [
  { id: "overview", label: "Today", icon: LayoutGrid, group: "main" },
  { id: "routines", label: "Routines", icon: Sprout, group: "main" },
  { id: "habits", label: "Habits", icon: ListChecks, group: "main" },
  { id: "reminders", label: "Reminders", icon: Timer, group: "main" },
  { id: "soundscapes", label: "Sound", icon: Headphones, group: "main" },
  { id: "eyes", label: "Eye care", icon: Eye, group: "practices" },
  { id: "somatic", label: "Somatic", icon: Waves, group: "practices" },
  { id: "movement", label: "Movement", icon: Activity, group: "practices" },
  { id: "breathing", label: "Breathing", icon: Wind, group: "practices" },
  { id: "meditation", label: "Meditation", icon: Flower2, group: "practices" },
  { id: "affirmations", label: "Affirmations", icon: Sparkles, group: "practices" },
  { id: "fasting", label: "Fasting", icon: Moon, group: "journals" },
  { id: "hydration", label: "Hydration", icon: Droplets, group: "journals" },
  { id: "sleep", label: "Sleep", icon: BedDouble, group: "journals" },
  { id: "supplements", label: "Supplements", icon: Pill, group: "journals" },
  { id: "workouts", label: "Activity planner", icon: Dumbbell, group: "journals" },
  { id: "journal", label: "Journal", icon: BookText, group: "journals" },
  { id: "weight", label: "Weight", icon: Scale, group: "journals" },
  { id: "wellbeing", label: "Wellbeing", icon: Heart, group: "journals" },
  { id: "insights", label: "Insights", icon: TrendingUp, group: "journals" },
  { id: "workspace", label: "Workspace", icon: Leaf, group: "journals" },
  { id: "quick", label: "Quick reset", icon: Feather, group: "journals" },
  { id: "comfort", label: "Settings", icon: SlidersHorizontal, group: "journals" },
];
const soundscapes = [
  {
    id: "rain",
    title: "Forest rain",
    subtitle: "Gentle white noise",
    image: "forest.jpg",
    detail: "Soft, rain-inspired white noise.",
  },
  {
    id: "ocean",
    title: "Ocean waves",
    subtitle: "Deep brown noise",
    image: "ocean.jpg",
    detail: "Deep, ocean-inspired brown noise.",
  },
  {
    id: "forest",
    title: "Mountain air",
    subtitle: "Warm ambient focus",
    image: "alpine-lake.jpg",
    detail: "Warm, low-frequency focus noise.",
  },
];
const moodLabels = [
  "Very tense",
  "A little tense",
  "Somewhere in between",
  "Feeling good",
  "Feeling calm",
];

function App() {
  const [page, setPage] = useState<Page>("overview");
  const [settings, setSettings] = useStored("settings", defaultSettings);
  const [desktopPreferences] = useStored("desktop",defaultDesktop);
  const [accessibility, setAccessibility] = useStored(
    "accessibility",
    defaultAccessibility,
  );
  const [modules]=useStored<Record<string,boolean>>("modules",{});
  const [completed, setCompleted] = useStored<Completed[]>("completed", []);
  const [entries, setEntries] = useStored<Entry[]>("entries", []);
  const [habits, setHabits] = useStored<Habit[]>("habits", []);
  const [habitLogs, setHabitLogs] = useStored<HabitLog[]>("habitLogs", []);
  const toggleHabit = useCallback(
    (id: string, date: string) => {
      const habit = habits.find((item) => item.id === id);
      if (
        !habit ||
        habit.archived ||
        date > localDate() ||
        !habitDue(habit, date)
      )
        return;
      setHabitLogs((values) => {
        const previous = values.find(
          (log) => log.habitId === id && log.date === date,
        );
        return setHabitLog(
          values,
          id,
          date,
          previous?.status === "done" ? "pending" : "done",
        );
      });
    },
    [habits, setHabitLogs],
  );
  const [supplements, setSupplements] = useStored<{
    date: string;
    checked: string[];
  }>("supplements", { date: localDate(), checked: [] });
  const [essentialsList] = useStored<string[]>("essentials", []);
  const [fast, setFast] = useStored<FastState>("fast", {
    started: null,
    target: 16,
  });
  const [fastHistory, setFastHistory] = useStored<FastRecord[]>(
    "fastHistory",
    [],
  );
  const [session, setSession] = useState<SessionKind | null>(null);
  const [savedRoutines, setSavedRoutines] = useStored<MasterRoutine[]>(
    "masterRoutines",
    [],
  );
  const routineLibrary = useMemo(
    () => [...starterRoutines, ...savedRoutines],
    [savedRoutines],
  );
  const [legacyReminderSeed] = useState(migrateRoutineReminders);
  const [routineReminders, setRoutineReminders] = useStored<RoutineReminder[]>(
    "routineReminders",
    legacyReminderSeed,
  );
  const [genericReminders, setGenericReminders] = useStored<GenericReminder[]>(
    "genericReminders",
    [],
  );
  const [dailyNotes, setDailyNotes] = useStored<Record<string, string>>(
    "dailyNotes",
    {},
  );
  const [reminderAlert, setReminderAlert] = useState<GenericReminder | null>(
    null,
  );
  const [masterSession, setMasterSession] = useState<MasterRoutine | null>(
    null,
  );
  const [practiceId, setPracticeId] = useState<string | null>(null);
  const [routineDraft, setRoutineDraft] = useState<MasterRoutine | null>(null);
  const hasActiveSession = Boolean(
    session || masterSession || practiceId || reminderAlert,
  );
  const [eyePreferred, setEyePreferred] = useStored(
    "eyePreferred",
    "routine:daily",
  );
  const [eyeCycle, setEyeCycle] = useStored("eyeCycle", 24);
  const [eyeRange, setEyeRange] = useStored("eyeRange", 1);
  const [eyeSessionId, setEyeSessionId] = useState("infinity");
  const configuredEye = getEyeExercise(eyePreferred);
  const preferredEye =
    getEyeRoutine(eyePreferred) ??
    (configuredEye.requiresPlan ? getEyeExercise("infinity") : configuredEye);
  const safeEyeCycle = eyePaces.some((pace) => pace.seconds === eyeCycle)
    ? eyeCycle
    : 24;
  const activeEyeRoutine = getEyeRoutine(eyeSessionId);
  const safeEyeRange = eyeRange === 0.7 ? 0.7 : 1;
  const [preferences, setPreferences] = useState(false);
  const [help, setHelp] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [mood, setMood] = useState(
    () => entries.find((e) => e.date === localDate())?.mood ?? 3,
  );
  const [playing, setPlaying] = useState(false);
  const [preset, setPreset] = useStored("sound", "rain");
  const [volume, setVolume] = useStored("volume", 45);
  const [youtubeId, setYoutubeId] = useState<string | null>(null);
  const activeSound =
    soundscapes.find((s) => s.id === preset) ?? soundscapes[0];
  useSoundEngine(
    playing && settings.features.audio && !masterSession && !practiceId,
    volume,
    preset,
    hasActiveSession,
  );
  const notify = useCallback((message: string) => setToast(message), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useReminderEngine({quiet:settings.quiet,active:hasActiveSession,presentation:desktopPreferences.presentation,routines:routineLibrary,reminders:routineReminders,personal:genericReminders,onRoutines:setRoutineReminders,onRoutine:setMasterSession,onPersonal:setReminderAlert,onError:notify});
  useEffect(()=>{
    const error=(e:Event)=>notify((e as CustomEvent<string>).detail);
    window.addEventListener("tdrop:storage-error",error);
    return()=>window.removeEventListener("tdrop:storage-error",error);
  },[notify]);
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNav(false);
      if (e.ctrlKey && e.shiftKey && e.code === "KeyS") {
        e.preventDefault();
        if (!hasActiveSession) setPage("quick");
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [hasActiveSession]);
  useEffect(()=>{
    const quick=()=>{if(!hasActiveSession)setPage("quick");};
    window.addEventListener("tdrop:quick-reset",quick);
    return()=>window.removeEventListener("tdrop:quick-reset",quick);
  },[hasActiveSession]);
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : false,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const themePref = accessibility.theme ?? "light";
  const resolvedTheme =
    themePref === "dark" || (themePref === "system" && systemDark)
      ? "dark"
      : "light";
  useEffect(()=>{
    document.documentElement.dataset.theme=resolvedTheme;
    const meta=document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if(meta)meta.content=resolvedTheme==="dark"?"#141311":"#f6f4ef";
  },[resolvedTheme]);
  useEffect(()=>{
    document.documentElement.dataset.reducedMotion=String(accessibility.reducedMotion);
    document.documentElement.dataset.highContrast=String(accessibility.highContrast);
    document.documentElement.style.zoom=String(accessibility.textScale);
    window.dispatchEvent(new Event("tdrop:motion"));
  },[accessibility]);
  const toggleFeature = (id: Feature, value: boolean) => {
    setSettings((s) => ({ ...s, features: { ...s.features, [id]: value } }));
    if (id === "audio" && !value) {
      setPlaying(false);
      setYoutubeId(null);
    }
  };
  const saveMood = () => {
    setEntries((list) => {
      const existing = list.find((v) => v.date === localDate());
      return [
        ...list.filter((v) => v.date !== localDate()),
        { ...existing, date: localDate(), mood },
      ];
    });
    notify("Check-in saved. Thanks for making a little space for yourself.");
  };
  const navigate = (id: Page) => {
    setPage(id);
    setMobileNav(false);
  };
  const addToRoutine = (exerciseId: string) => {
    const option = getOption(exerciseId);
    if (!option) return;
    setRoutineDraft((d) => {
      const base = d ?? {
        id: crypto.randomUUID(),
        name: "My little reset",
        description: "A moment to come back to yourself.",
        steps: [],
        youtubeUrl: "",
        musicStart: 0,
        musicVolume: 30,
      };
      return {
        ...base,
        steps: [
          ...base.steps,
          { key: crypto.randomUUID(), exerciseId, seconds: option.seconds },
        ].slice(0, 20),
      };
    });
    navigate("routines");
    notify("Practice added. Keep building your routine.");
  };
  const completeMaster = (seconds: number, results: MasterResult[]) => {
    const routine = masterSession;
    const practice = practiceId ? getPractice(practiceId) : null;
    if (seconds > 0)
      setCompleted((values) => [
        ...values,
        {
          at: Date.now(),
          kind: routine
            ? "master"
            : practice?.kind === "somatic"
              ? "release"
              : (practice?.kind ?? "breathing"),
          seconds,
          ...(routine
            ? { routineId: routine.id, routineName: routine.name }
            : { exerciseId: practiceId ?? undefined }),
          exercises: results,
        },
      ]);
    setMasterSession(null);
    setPracticeId(null);
    if (routine)
      setRoutineReminders((values) =>
        values.map((r) =>
          r.routineId === routine.id ? { ...r, nextAt: nextRoutineTime(r) } : r,
        ),
      );
    notify("Your moment is saved. Return to your day gently.");
  };
  const selectSound = (id: string) => {
    setPreset(id);
    setPlaying(true);
    setYoutubeId(null);
  };
  const completeSession = (
    seconds: number,
    eyeResults?: EyeExerciseResult[],
  ) => {
    if (!session) return;
    setCompleted((values) => [
      ...values,
      {
        at: Date.now(),
        kind: session,
        seconds,
        ...(session === "eyes"
          ? activeEyeRoutine
            ? { routineId: activeEyeRoutine.id, exercises: eyeResults ?? [] }
            : { exerciseId: eyeSessionId }
          : {}),
      },
    ]);
    setSession(null);
    notify("Session complete.");
  };

  return (
    <MotionConfig reducedMotion={accessibility.reducedMotion?"always":"user"}>
      <Tooltip.Provider delayDuration={250}>
        <div className="app-shell">
          <a className="skip-link" href="#main-content">
            Skip to content
          </a>
          {mobileNav && (
            <button
              className="nav-scrim"
              aria-label="Close navigation"
              onClick={() => setMobileNav(false)}
            />
          )}
          <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
            <button
              className="icon-button mobile-nav-close"
              aria-label="Close menu"
              onClick={() => setMobileNav(false)}
            >
              <X size={19} />
            </button>
            <a
              className="brand"
              href="#overview"
              onClick={(e) => {
                e.preventDefault();
                navigate("overview");
              }}
              aria-label="TensionDrop overview"
            >
              <BrandMark />
              <span>
                tension<span className="brand-light">drop</span>
                <span className="brand-period">.</span>
              </span>
            </a>
            <nav aria-label="Main navigation">
              {(["main", "practices", "journals"] as const).map((group) => {
                const items = navigation.filter(
                  (item) =>
                    item.group === group &&
                    item.id !== "quick" &&
                    item.id !== "comfort" &&
                    modules[item.id] !== false,
                );
                if (!items.length) return null;
                return (
                  <div key={group} className="nav-group">
                    {group !== "main" && (
                      <span className="nav-group-label">
                        {group === "practices" ? "Practices" : "Journals"}
                      </span>
                    )}
                    {items.map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        className={`nav-item ${page === id ? "active" : ""}`}
                        onClick={() => navigate(id)}
                        aria-current={page === id ? "page" : undefined}
                      >
                        <Icon size={16} strokeWidth={1.75} />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                );
              })}
            </nav>
            <div className="sidebar-footer">
              <button
                className="calm-button"
                onClick={() => setSession("sigh")}
              >
                <span className="calm-button-label">
                  <Feather size={14} strokeWidth={1.8} />
                  Quick calm
                </span>
                <kbd>Ctrl+Shift+S</kbd>
              </button>
              <div className="sidebar-links">
                <button
                  className={`nav-item ${page === "comfort" ? "active" : ""}`}
                  onClick={() => navigate("comfort")}
                >
                  <Settings2 size={15} strokeWidth={1.75} />
                  <span>Settings</span>
                </button>
                <button
                  className="icon-button"
                  aria-label="Help and guide"
                  onClick={() => setHelp(true)}
                >
                  <CircleHelp size={16} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </aside>
          <div className="main-shell">
            <header className="topbar">
              <div className="breadcrumb">
                <button
                  className="icon-button mobile-menu"
                  aria-label="Open navigation"
                  onClick={() => setMobileNav(true)}
                >
                  <Menu size={19} />
                </button>
                <strong>{navigation.find((n) => n.id === page)?.label}</strong>
              </div>
              <div className="topbar-right">
                <button
                  className={`focus-button ${settings.quiet ? "is-paused" : ""}`}
                  onClick={() => {
                    setSettings((s) => ({ ...s, quiet: !s.quiet }));
                    notify(
                      settings.quiet
                        ? "Reminders resumed."
                        : "Reminders paused.",
                    );
                  }}
                >
                  <span className="status-dot" />
                  {settings.quiet ? "Paused" : "Active"}
                  <ChevronDown size={13} />
                </button>
                <Tip
                  label={
                    resolvedTheme === "dark"
                      ? "Switch to light theme"
                      : "Switch to dark theme"
                  }
                >
                  <button
                    className="icon-button theme-toggle"
                    aria-label={
                      resolvedTheme === "dark"
                        ? "Switch to light theme"
                        : "Switch to dark theme"
                    }
                    onClick={() =>
                      setAccessibility((prev) => ({
                        ...prev,
                        theme: resolvedTheme === "dark" ? "light" : "dark",
                      }))
                    }
                  >
                    {resolvedTheme === "dark" ? (
                      <Sun size={16} strokeWidth={1.75} />
                    ) : (
                      <Moon size={16} strokeWidth={1.75} />
                    )}
                  </button>
                </Tip>
                <Tip label="Preferences">
                  <button
                    className="icon-button"
                    aria-label="Open preferences"
                    onClick={() => setPreferences(true)}
                  >
                    <SlidersHorizontal size={16} strokeWidth={1.75} />
                  </button>
                </Tip>
              </div>
            </header>
            <main id="main-content" className="main-content" tabIndex={-1}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={page}
                  initial={{ opacity: 0, y: 9 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.24 }}
                >
                  <PageBoundary key={page} onBack={() => navigate("overview")}>
                    {page==="quick"&&<Suspense fallback={<div className="loading-state">Preparing your reset…</div>}><QuickReset onStart={setMasterSession}/></Suspense>}
                    {page==="workspace"&&<Suspense fallback={<div className="loading-state">Opening workspace comfort…</div>}><WorkspaceComfort onReminder={r=>setGenericReminders(values=>[...values,r])}/></Suspense>}
                    {page==="comfort"&&<Suspense fallback={<div className="loading-state">Opening preferences…</div>}><ComfortSettings routines={savedRoutines} onImport={r=>setSavedRoutines(values=>[...values,...r])} active={hasActiveSession}/></Suspense>}
                    {page==="meditation"&&<Suspense fallback={<div className="loading-state">Opening meditation…</div>}><MeditationPage onComplete={(seconds,label)=>{setCompleted(list=>[...list,{at:Date.now(),kind:"breathing",seconds,routineName:label}]);notify(`Meditation saved · ${Math.round(seconds/60)} min`);}}/></Suspense>}
                    {page==="affirmations"&&<Suspense fallback={<div className="loading-state">Opening affirmations…</div>}><AffirmationsPage/></Suspense>}
                    {page==="supplements"&&<Suspense fallback={<div className="loading-state">Opening supplements…</div>}><SupplementsPage now={now} reminders={genericReminders} onReminders={setGenericReminders} onNotify={notify}/></Suspense>}
                    {page==="hydration"&&<Suspense fallback={<div className="loading-state">Opening hydration…</div>}><HydrationPage now={now} reminders={genericReminders} onReminders={setGenericReminders} onNotify={notify}/></Suspense>}
                    {page==="sleep"&&<Suspense fallback={<div className="loading-state">Opening sleep log…</div>}><SleepPage now={now} reminders={genericReminders} onReminders={setGenericReminders} onNotify={notify}/></Suspense>}
                    {page==="workouts"&&<Suspense fallback={<div className="loading-state">Opening activity planner…</div>}><WorkoutPlannerPage now={now} reminders={genericReminders} onReminders={setGenericReminders} onNotify={notify}/></Suspense>}
                    {page==="journal"&&<Suspense fallback={<div className="loading-state">Opening journal…</div>}><JournalPage/></Suspense>}
                    {page === "overview" && (
                      <Suspense
                        fallback={
                          <div className="loading-state">Opening your day…</div>
                        }
                      >
                        <Welcome onQuick={()=>navigate("quick")}/>
                        <TodayOverview
                          routines={routineLibrary}
                          reminders={routineReminders}
                          generic={genericReminders}
                          completed={completed}
                          fast={fast}
                          showFasting={Boolean(
                            fast.started !== null || settings.features.fasting,
                          )}
                          entries={entries}
                          habits={habits}
                          habitLogs={habitLogs}
                          onHabitToggle={toggleHabit}
                          now={now}
                          quiet={settings.quiet}
                          note={dailyNotes[localDate()] ?? ""}
                          onNote={(value) =>
                            setDailyNotes((v) => ({
                              ...v,
                              [localDate()]: value,
                            }))
                          }
                          onNavigate={navigate}
                          onStart={setMasterSession}
                        />
                      </Suspense>
                    )}
                    {page === "eyes" && (
                      <Suspense
                        fallback={
                          <div className="loading-state">
                            Opening your eye-care library…
                          </div>
                        }
                      >
                        <EyeLibrary
                          preferredId={preferredEye.id}
                          cycleSeconds={safeEyeCycle}
                          range={safeEyeRange}
                          onPreferred={(id) => {
                            const routine = getEyeRoutine(id);
                            const exercise = getEyeExercise(id);
                            if (routine || !exercise.requiresPlan) {
                              setEyePreferred(id);
                              notify(
                                `${(routine ?? exercise).name} is now your preferred eye reset.`,
                              );
                            }
                          }}
                          onCycle={setEyeCycle}
                          onRange={setEyeRange}
                          onAdd={(id) => addToRoutine(`eye:${id}`)}
                          onStart={(id) => {
                            setEyeSessionId(id);
                            setSession("eyes");
                          }}
                        />
                      </Suspense>
                    )}
                    {["somatic", "movement", "breathing"].includes(page) && (
                      <Suspense
                        fallback={
                          <div className="loading-state">
                            Opening your practice library…
                          </div>
                        }
                      >
                        <PracticeLibrary
                          key={page}
                          kind={page as LibraryKind}
                          onStart={setPracticeId}
                          onAdd={addToRoutine}
                          onBuild={() => navigate("routines")}
                        />
                      </Suspense>
                    )}
                    {page === "routines" && (
                      <Suspense
                        fallback={
                          <div className="loading-state">
                            Opening your master routines…
                          </div>
                        }
                      >
                        <RoutineStudio
                          saved={savedRoutines}
                          draft={routineDraft}
                          onDraft={setRoutineDraft}
                          onSave={(routine) => {
                            setSavedRoutines((values) => [
                              ...values.filter((r) => r.id !== routine.id),
                              routine,
                            ]);
                            notify(
                              "Your routine is saved. A little ritual, made by you.",
                            );
                          }}
                          onDelete={(id) => {
                            setSavedRoutines((values) =>
                              values.filter((r) => r.id !== id),
                            );
                            setRoutineReminders((values) =>
                              values.filter((r) => r.routineId !== id),
                            );
                            notify("Routine removed from your library.");
                          }}
                          onStart={setMasterSession}
                          onReminders={() => navigate("reminders")}
                        />
                      </Suspense>
                    )}
                    {page === "reminders" && (
                      <Suspense
                        fallback={
                          <div className="loading-state">
                            Opening your reminders…
                          </div>
                        }
                      >
                        <RemindersPage
                          routines={routineLibrary}
                          reminders={routineReminders}
                          onChange={(reminder) =>
                            setRoutineReminders((values) => [
                              ...values.filter(
                                (r) => r.routineId !== reminder.routineId,
                              ),
                              reminder,
                            ])
                          }
                          generic={genericReminders}
                          onGeneric={setGenericReminders}
                          now={now}
                          quiet={settings.quiet}
                          onBuild={() => navigate("routines")}
                          onStart={setMasterSession}
                        />
                      </Suspense>
                    )}
                    {page === "fasting" && (
                      <Suspense
                        fallback={
                          <div className="loading-state">
                            Opening your fasting journal…
                          </div>
                        }
                      >
                        <FastingPage
                          fast={fast}
                          history={fastHistory}
                          now={now}
                          onFast={setFast}
                          onHistory={setFastHistory}
                        />
                      </Suspense>
                    )}
                    {page === "weight" && (
                      <Suspense
                        fallback={
                          <div className="loading-state">
                            Opening your weight journal…
                          </div>
                        }
                      >
                        <WeightPage
                          entries={entries}
                          onEntries={setEntries}
                          now={now}
                        />
                      </Suspense>
                    )}
                    {page === "habits" && (
                      <Suspense
                        fallback={
                          <div className="loading-state">
                            Opening your habit journal…
                          </div>
                        }
                      >
                        <HabitsPage
                          habits={habits}
                          logs={habitLogs}
                          now={now}
                          onHabits={setHabits}
                          onLogs={setHabitLogs}
                          onReminders={() => navigate("reminders")}
                        />
                      </Suspense>
                    )}
                    {page === "wellbeing" && (
                      <>
                        <div className="page-intro">
                          <span className="eyebrow">
                            LOOK AFTER THE WHOLE YOU
                          </span>
                          <h1>Your everyday wellbeing.</h1>
                          <p>
                            A few simple ways to stay in touch with yourself.
                          </p>
                        </div>
                        <div className="wellbeing-grid wellbeing-focused">
                          <div className="wellbeing-stack">
                            <section className="wellbeing-panel">
                              <div className="section-heading">
                                <div>
                                  <span className="eyebrow">
                                    MEET YOURSELF WHERE YOU ARE
                                  </span>
                                  <h2>Your daily check-in</h2>
                                </div>
                                <Smile size={20} />
                              </div>
                              <MoodPicker mood={mood} onChange={setMood} />
                              <p className="mood-value">
                                {moodLabels[mood - 1]}
                              </p>
                              <button
                                className="button secondary"
                                onClick={saveMood}
                              >
                                Save check-in <Check size={15} />
                              </button>
                            </section>
                            {settings.features.supplements && (
                              <section className="wellbeing-panel">
                                <div className="section-heading">
                                  <div>
                                    <span className="eyebrow">
                                      YOUR EXISTING ROUTINE
                                    </span>
                                    <h2>Daily essentials</h2>
                                  </div>
                                  <Leaf size={20} />
                                </div>
                                <p className="helper-text">
                                  A checklist for your own routine. Add only
                                  what you already use.
                                </p>
                                <SupplementChecklist
                                  checked={
                                    supplements.date === localDate()
                                      ? supplements.checked
                                      : []
                                  }
                                  onChange={(checked) =>
                                    setSupplements({
                                      date: localDate(),
                                      checked,
                                    })
                                  }
                                />
                              </section>
                            )}
                          </div>
                        </div>
                        <Suspense fallback={null}>
                          <WellbeingStats
                            entries={entries}
                            moodLabels={moodLabels}
                            essentialsCount={essentialsList.length}
                            essentialsDone={
                              supplements.date === localDate()
                                ? supplements.checked.filter((item) =>
                                    essentialsList.includes(item),
                                  ).length
                                : 0
                            }
                            showEssentials={settings.features.supplements}
                            now={now}
                          />
                        </Suspense>
                        <p className="page-footer-note">
                          Your tracking modules can be switched on or off in{" "}
                          <button onClick={() => setPreferences(true)}>
                            Preferences <ArrowUpRight size={12} />
                          </button>
                          .
                        </p>
                      </>
                    )}
                    {page === "insights" && (
                      <Suspense
                        fallback={
                          <div className="loading-state">
                            <BrandMark /> Gathering your rhythm…
                          </div>
                        }
                      >
                        <Insights completed={completed} entries={entries} />
                      </Suspense>
                    )}
                    {page === "soundscapes" && (
                      <>
                        <div className="page-intro">
                          <span className="eyebrow">
                            LESS NOISE. A LITTLE MORE SPACE.
                          </span>
                          <h1>Settle into your sound.</h1>
                          <p>
                            A quiet companion for your focus, your pauses, and
                            everything between.
                          </p>
                        </div>
                        {!settings.features.audio && (
                          <div className="inline-notice">
                            Soundscapes are switched off.{" "}
                            <button
                              className="text-button"
                              onClick={() => toggleFeature("audio", true)}
                            >
                              Enable audio <ArrowRight size={14} />
                            </button>
                          </div>
                        )}
                        <div className="soundscape-gallery">
                          {soundscapes.map((sound) => (
                            <button
                              disabled={!settings.features.audio}
                              className={`soundscape-card ${preset === sound.id && playing ? "selected" : ""}`}
                              key={sound.id}
                              onClick={() => selectSound(sound.id)}
                            >
                              <img src={`/images/${sound.image}`} alt="" />
                              <div className="soundscape-overlay" />
                              <span className="soundscape-play">
                                {preset === sound.id && playing ? (
                                  <AudioLines size={24} />
                                ) : (
                                  <Play size={21} />
                                )}
                              </span>
                              <div>
                                <span className="eyebrow">
                                  SYNTHESIZED AMBIENCE
                                </span>
                                <h2>{sound.title}</h2>
                                <p>{sound.subtitle}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                        <Suspense
                          fallback={
                            <div className="loading-state">
                              Opening radio stations…
                            </div>
                          }
                        >
                          <RadioStations
                            onOpen={() => {
                              setPlaying(false);
                              setYoutubeId(null);
                            }}
                          />
                        </Suspense>
                        <div className="sound-detail">
                          <ShieldCheck size={15} /> Made locally on your device.
                          No downloads. No distractions.
                        </div>
                        <Suspense fallback={<div className="loading-state">Opening your song library…</div>}>
                          <SoundscapeSongs activeId={youtubeId} enabled={settings.features.audio} volume={volume} paused={hasActiveSession||playing} onSelect={id=>{setYoutubeId(id);if(id)setPlaying(false);}} onAttach={song=>{setRoutineDraft(draft=>({...draft,id:draft?.id??crypto.randomUUID(),name:draft?.name??"My little reset",description:draft?.description??"A moment to come back to yourself.",steps:draft?.steps??[],youtubeUrl:song.url,musicStart:song.start,musicVolume:song.volume}));navigate("routines");notify("Song attached. Choose your practices, then save the routine.");}}/>
                        </Suspense>
                      </>
                    )}
                  </PageBoundary>
                </motion.div>
              </AnimatePresence>
            </main>
            {settings.features.audio && (
              <footer className="audio-dock">
                <button
                  className="dock-track"
                  onClick={() => navigate("soundscapes")}
                >
                  <img src={`/images/${activeSound.image}`} alt="" />
                  <div>
                    <strong>
                      {activeSound.title}
                      <span className="ambient-badge">AMBIENT</span>
                    </strong>
                    <span>
                      {playing
                        ? session
                          ? "Softened while you reset"
                          : "A little atmosphere for your day"
                        : "Your quiet companion, when you need it"}
                    </span>
                  </div>
                </button>
                <div className="dock-controls">
                  <div
                    className={`audio-bars ${playing ? "playing" : ""}`}
                    aria-hidden="true"
                  >
                    {[1, 2, 3, 4, 5].map((v) => (
                      <span key={v} />
                    ))}
                  </div>
                  <Tip label={playing ? "Pause ambience" : "Play ambience"}>
                    <button
                      className="dock-play"
                      aria-label={playing ? "Pause ambience" : "Play ambience"}
                      onClick={() => setPlaying((v) => !v)}
                    >
                      {playing ? (
                        <Pause size={17} fill="currentColor" />
                      ) : (
                        <Play size={17} fill="currentColor" />
                      )}
                    </button>
                  </Tip>
                  <span className="dock-divider" />
                  <button
                    className="icon-button"
                    aria-label={volume ? "Mute audio" : "Unmute audio"}
                    onClick={() => setVolume((v) => (v ? 0 : 45))}
                  >
                    {volume ? <Volume2 size={17} /> : <VolumeX size={17} />}
                  </button>
                  <div className="volume-slider">
                    <Slider
                      label="Audio volume"
                      value={volume}
                      onChange={setVolume}
                    />
                  </div>
                  <button
                    className="icon-button dock-expand"
                    aria-label="Explore soundscapes"
                    onClick={() => navigate("soundscapes")}
                  >
                    <ArrowUpRight size={17} />
                  </button>
                </div>
              </footer>
            )}
          </div>
          <AnimatePresence>
            {toast && !hasActiveSession && (
              <motion.div
                className="toast"
                role="status"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
              >
                <span>
                  <Check size={16} />
                </span>
                {toast}
                <button
                  className="icon-button"
                  aria-label="Dismiss notification"
                  onClick={() => setToast("")}
                >
                  <X size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          <Modal
            open={preferences}
            onClose={() => setPreferences(false)}
            title="Make this space yours."
            description="A rhythm that fits your day, entirely on your terms."
            className="preferences-modal"
          >
            <Tabs.Root defaultValue="rhythm">
              <Tabs.List
                className="settings-tabs"
                aria-label="Preferences categories"
              >
                <Tabs.Trigger value="rhythm">Your rhythm</Tabs.Trigger>
                <Tabs.Trigger value="modules">Your modules</Tabs.Trigger>
                <Tabs.Trigger value="personal">Personal space</Tabs.Trigger>
              </Tabs.List>
              <Tabs.Content value="rhythm">
                <div className="settings-intro">
                  <Sprout size={19} />
                  <p>
                    Choose the reminders you want, at a pace that works for you.
                  </p>
                </div>
                <div className="preference-reminder-link">
                  <h3>Your routines, on your schedule.</h3>
                  <p>
                    Configure routine reminders and personal nudges together on
                    the Reminders page.
                  </p>
                  <button
                    className="button secondary"
                    onClick={() => {
                      setPreferences(false);
                      navigate("reminders");
                    }}
                  >
                    Open Reminders <ArrowRight size={15} />
                  </button>
                </div>
                <div className="setting-row quiet-setting">
                  <div>
                    <strong>Quiet mode</strong>
                    <p>
                      Pause routine and personal reminders. Manual practices
                      stay available.
                    </p>
                  </div>
                  <Toggle
                    checked={settings.quiet}
                    onChange={(v) => setSettings((s) => ({ ...s, quiet: v }))}
                    label="Quiet mode"
                  />
                </div>
              </Tabs.Content>
              <Tabs.Content value="modules">
                {(
                  [
                    {
                      id: "fasting",
                      title: "Fasting timer",
                      text: "Show your fasting summary on Overview.",
                    },
                    {
                      id: "supplements",
                      title: "Daily essentials",
                      text: "Keep track of your own daily routine.",
                    },
                    {
                      id: "weight",
                      title: "Weight log",
                      text: "Keep a personal weight journal on its own page.",
                    },
                    {
                      id: "audio",
                      title: "Soundscapes",
                      text: "Background ambience and routine audio controls.",
                    },
                  ] as const
                ).map((item) => (
                  <div className="setting-row module-setting" key={item.id}>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.text}</p>
                    </div>
                    <Toggle
                      checked={settings.features[item.id]}
                      onChange={(v) => toggleFeature(item.id, v)}
                      label={`Enable ${item.title}`}
                    />
                  </div>
                ))}
              </Tabs.Content>
              <Tabs.Content value="personal">
                <button className="button secondary" onClick={()=>{setPreferences(false);navigate("comfort");}}>Comfort, desktop, backup & restore <ArrowRight size={15}/></button>
                <div className="personal-settings">
                  <label htmlFor="your-name">What should we call you?</label>
                  <input
                    id="your-name"
                    value={settings.name}
                    maxLength={32}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, name: e.target.value }))
                    }
                    placeholder="Your first name (optional)"
                  />
                  <div className="privacy-block">
                    <ShieldCheck size={24} />
                    <h3>A personal space, by design.</h3>
                    <p>
                      Your check-ins, preferences, and activity are stored in
                      this browser on this device. Vent-pad text is never saved.
                      This preview does not encrypt browser storage.
                    </p>
                    <p>
                      Desktop integration, system-wide shortcuts, and background
                      scheduling will be connected in the Tauri phase.
                    </p>
                  </div>
                  <button
                    className="button secondary"
                    onClick={() => {
                      const payload = {
                        exportedAt: new Date().toISOString(),
                        songLibrary: readStored("songLibrary",[]),
                        habits,
                        habitLogs,
                        settings,
                        masterRoutines: savedRoutines,
                        routineReminders,
                        genericReminders,
                        dailyNotes,
                        fast,
                        eyePreferences: {
                          choiceId: preferredEye.id,
                          ...(getEyeRoutine(preferredEye.id)
                            ? { routineId: preferredEye.id }
                            : { exerciseId: preferredEye.id }),
                          cycleSeconds: safeEyeCycle,
                          range: safeEyeRange,
                        },
                        completed,
                        entries,
                        fastHistory,
                      };
                      const link = document.createElement("a");
                      link.href = URL.createObjectURL(
                        new Blob([JSON.stringify(payload, null, 2)], {
                          type: "application/json",
                        }),
                      );
                      link.download = `tensiondrop-${localDate()}.json`;
                      link.click();
                      URL.revokeObjectURL(link.href);
                      notify("Your personal data has been exported.");
                    }}
                  >
                    <ArrowDown size={16} /> Export my data
                  </button>
                </div>
              </Tabs.Content>
            </Tabs.Root>
            <div className="settings-footer">
              <span>
                <Check size={13} /> Changes save automatically
              </span>
              <button
                className="button primary"
                onClick={() => setPreferences(false)}
              >
                Feels good <Check size={15} />
              </button>
            </div>
          </Modal>
          <Modal
            open={help}
            onClose={() => setHelp(false)}
            title="A little guidance."
            description="Small pauses. On your terms."
          >
            <div className="help-content">
              <div>
                <Eye />
                <h3>Give your eyes a pause.</h3>
                <p>
                  Gentle visual tracking helps you take time away from your
                  working screen. You can also look away at a distant object.
                </p>
              </div>
              <div>
                <Waves />
                <h3>Notice. Soften. Release.</h3>
                <p>
                  A reminder to relax your jaw, shoulders, and body. Move and
                  breathe at a comfortable pace.
                </p>
              </div>
              <div>
                <ShieldCheck />
                <h3>You're always in control.</h3>
                <p>
                  Pause, close, or skip any reset. Use Preferences to choose
                  your modules and intervals. This is a wellness tool, not
                  medical care.
                </p>
              </div>
            </div>
          </Modal>
          <Modal
            open={Boolean(reminderAlert)}
            onClose={() => {
              if (reminderAlert) {
                setGenericReminders((list) =>
                  list.map((r) =>
                    r.id === reminderAlert.id
                      ? { ...r, when: Date.now() + 10 * 60000 }
                      : r,
                  ),
                );
                setReminderAlert(null);
              }
            }}
            title={reminderAlert?.title ?? "A little reminder"}
            description={
              reminderAlert?.note ||
              "A small nudge, right when you asked for it."
            }
            className="generic-alert-modal"
          >
            <div className="generic-alert-actions">
              <button
                className="button secondary"
                onClick={() => {
                  if (!reminderAlert) return;
                  setGenericReminders((list) =>
                    list.map((r) =>
                      r.id === reminderAlert.id
                        ? { ...r, when: Date.now() + 10 * 60000 }
                        : r,
                    ),
                  );
                  setReminderAlert(null);
                }}
              >
                Snooze 10 min
              </button>
              <button
                className="button primary"
                onClick={() => {
                  if (!reminderAlert) return;
                  setGenericReminders((list) =>
                    list.map((r) =>
                      r.id !== reminderAlert.id
                        ? r
                        : r.repeat === "none"
                          ? { ...r, enabled: false, done: true }
                          : { ...r, when: nextGenericTime(r) },
                    ),
                  );
                  setReminderAlert(null);
                }}
              >
                Done <Check size={15} />
              </button>
            </div>
            <p className="tracker-footnote">
              Closing this reminder snoozes it for 10 minutes.
            </p>
          </Modal>
          {session && (
            <Suspense
              fallback={
                <div
                  className="session-backdrop"
                  role="status"
                  aria-label="Preparing your reset"
                />
              }
            >
              {session === "eyes" ? (
                activeEyeRoutine ? (
                  <EyeRoutineSession
                    key={eyeSessionId}
                    routine={activeEyeRoutine}
                    cycleSeconds={safeEyeCycle}
                    range={safeEyeRange}
                    onCycle={setEyeCycle}
                    onRange={setEyeRange}
                    onClose={() => setSession(null)}
                    onBrowse={() => {
                      setSession(null);
                      navigate("eyes");
                    }}
                    onComplete={completeSession}
                  />
                ) : (
                  <EyeSession
                    key={eyeSessionId}
                    exercise={getEyeExercise(eyeSessionId)}
                    cycleSeconds={safeEyeCycle}
                    range={safeEyeRange}
                    onCycle={setEyeCycle}
                    onRange={setEyeRange}
                    onClose={() => setSession(null)}
                    onBrowse={() => {
                      setSession(null);
                      navigate("eyes");
                    }}
                    onComplete={completeSession}
                  />
                )
              ) : (
                <Session
                  key={session}
                  kind={session}
                  onClose={() => setSession(null)}
                  onComplete={completeSession}
                  onPostpone={() => {
                    setSession(null);
                    notify(
                      "Movement break closed. Your routine reminder schedule is unchanged.",
                    );
                  }}
                />
              )}
            </Suspense>
          )}
          {(masterSession || practiceId) && (
            <Suspense
              fallback={
                <div
                  className="session-backdrop"
                  role="status"
                  aria-label="Preparing your routine"
                />
              }
            >
              <MasterSession
                audioEnabled={settings.features.audio}
                key={masterSession?.id ?? practiceId}
                routine={
                  masterSession ?? {
                    id: practiceId!,
                    name: getPractice(practiceId!)!.name,
                    description: getPractice(practiceId!)!.description,
                    steps: [
                      {
                        key: "single",
                        exerciseId: practiceId!,
                        seconds: getPractice(practiceId!)!.seconds,
                      },
                    ],
                    youtubeUrl: "",
                    musicStart: 0,
                    musicVolume: 30,
                  }
                }
                single={!masterSession}
                cycleSeconds={safeEyeCycle}
                range={safeEyeRange}
                onCycle={setEyeCycle}
                onRange={setEyeRange}
                onClose={() => {
                  setMasterSession(null);
                  setPracticeId(null);
                }}
                onComplete={completeMaster}
              />
            </Suspense>
          )}
        </div>
      </Tooltip.Provider>
    </MotionConfig>
  );
}

function MoodPicker({
  mood,
  onChange,
}: {
  mood: number;
  onChange: (n: number) => void;
}) {
  return (
    <div
      className="mood-picker"
      role="radiogroup"
      aria-label="How are you feeling?"
    >
      {moodLabels.map((label, i) => (
        <Tip key={label} label={label}>
          <button
            className={`mood-button ${mood === i + 1 ? "selected" : ""}`}
            role="radio"
            aria-checked={mood === i + 1}
            aria-label={label}
            tabIndex={mood === i + 1 ? 0 : -1}
            onKeyDown={(e) => {
              if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
                e.preventDefault();
                const next =
                  e.key === "ArrowRight"
                    ? (mood % 5) + 1
                    : ((mood + 3) % 5) + 1;
                onChange(next);
                const parent = e.currentTarget.parentElement;
                (parent?.children[next - 1] as HTMLElement)?.focus();
              }
            }}
            onClick={() => onChange(i + 1)}
          >
            <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <circle
                cx="20"
                cy="20"
                r="16.5"
                stroke="currentColor"
                strokeWidth="1.3"
              />
              <path
                d={i < 2 ? "M13 15l3 1m8 0 3-1" : "M14 15v2m12-2v2"}
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d={
                  [
                    "M13 27q7-9 14 0",
                    "M13 25q7-6 14 0",
                    "M14 25h12",
                    "M13 23q7 7 14 0",
                    "M12 22q8 10 16 0",
                  ][i]
                }
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </Tip>
      ))}
    </div>
  );
}
function SupplementChecklist({
  checked,
  onChange,
}: {
  checked: string[];
  onChange: (v: string[]) => void;
}) {
  const [items, setItems] = useStored<string[]>("essentials", []);
  const [newItem, setNewItem] = useState("");
  return (
    <div className="essentials">
      {items.map((item) => (
        <div className="essential-row" key={item}>
          <label>
            <input
              type="checkbox"
              checked={checked.includes(item)}
              onChange={(e) =>
                onChange(
                  e.target.checked
                    ? [...checked, item]
                    : checked.filter((v) => v !== item),
                )
              }
            />
            <span className={checked.includes(item) ? "checked" : ""}>
              {item}
            </span>
          </label>
          <button
            className="icon-button"
            aria-label={`Remove ${item}`}
            onClick={() => {
              setItems((list) => list.filter((v) => v !== item));
              onChange(checked.filter((v) => v !== item));
            }}
          >
            <X size={13} />
          </button>
        </div>
      ))}
      {items.length === 0 && (
        <p className="essentials-empty">
          <Leaf size={23} />A small routine starts with one thing.
        </p>
      )}
      <form
        className="input-row"
        onSubmit={(e) => {
          e.preventDefault();
          const value = newItem.trim();
          if (value && !items.includes(value)) {
            setItems((list) => [...list, value]);
            setNewItem("");
          }
        }}
      >
        <input
          aria-label="Add a daily essential"
          placeholder="Add your daily essential…"
          value={newItem}
          maxLength={60}
          onChange={(e) => setNewItem(e.target.value)}
          required
        />
        <button
          className="icon-button"
          aria-label="Add essential"
          type="submit"
        >
          <Plus size={17} />
        </button>
      </form>
    </div>
  );
}
export default App;
