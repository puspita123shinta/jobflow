"use client";

import { useEffect, useMemo, useState } from "react";
import Papa from "papaparse";
import { createSupabaseClient } from "../lib/supabase/client";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BarChart3,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Columns3,
  Download,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Globe2,
  LayoutDashboard,
  Lightbulb,
  LoaderCircle,
  Menu,
  Moon,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCcw,
  Search,
  Send,
  Settings2,
  Smartphone,
  Sparkles,
  Sun,
  Target,
  Trash2,
  TrendingUp,
  Trophy,
  X,
} from "lucide-react";

type Application = {
  id: string;
  legacy_no: number | null;
  no: string;
  company: string;
  role: string;
  status: string;
  process: string;
  deadline: string;
  source: string;
  link: string;
  file: string;
  filePath: string;
  notes: string;
};
type ApplicationRecord = Omit<Application, "no" | "link" | "file" | "filePath" | "notes"> & { user_id: string; link: string | null; file: string | null; notes: string | null };
type Language = "id" | "en";
type SortKey = keyof Application;

const statuses = ["Prepare", "Applied", "In Progress", "Offer", "Done", "Rejected"];
const processes = ["Administration", "CV Screening", "Assessment", "FGD/LGD", "Case Study", "User Interview", "HR Interview", "Final Interview", "Offering", "Hired"];
const sources = ["Instagram", "LinkedIn", "Jobstreet", "Kalibrr", "Talentics", "Deals", "Glints", "Company Web", "Other"];
const statusLabels: Record<string, { id: string; en: string }> = {
  Prepare: { id: "Persiapan", en: "Prepare" }, Applied: { id: "Dilamar", en: "Applied" }, "In Progress": { id: "Dalam Proses", en: "In Progress" }, Offer: { id: "Penawaran", en: "Offer" }, Done: { id: "Diterima", en: "Hired" }, Rejected: { id: "Ditolak", en: "Rejected" },
};
const processLabels: Record<string, { id: string; en: string }> = {
  Administration: { id: "Administrasi", en: "Administration" }, "CV Screening": { id: "Screening CV", en: "CV Screening" }, Assessment: { id: "Asesmen", en: "Assessment" }, "FGD/LGD": { id: "FGD/LGD", en: "FGD/LGD" }, "Case Study": { id: "Studi Kasus", en: "Case Study" }, "User Interview": { id: "Wawancara User", en: "User Interview" }, "HR Interview": { id: "Wawancara HR", en: "HR Interview" }, "Final Interview": { id: "Wawancara Akhir", en: "Final Interview" }, Offering: { id: "Penawaran", en: "Offering" }, Hired: { id: "Diterima", en: "Hired" },
};
const t = {
  id: { tagline: "Pusat kendali lamaran kerja strategis Anda", live: "Realtime", summary: "Ringkasan performa", summaryHint: "Pantau progres lamaran kerja dan capai tujuan kariermu.", total: "Total Lamaran", prepare: "Dalam Persiapan", applied: "Dilamar", progress: "Dalam Proses", custom: "Kustom", allPipeline: "Semua pipeline", needsWork: "Perlu diproses", sent: "Sudah dikirim", moving: "Sedang berjalan", nonStandard: "Status non-standar", deadline: "Tren Batas Waktu Lamaran", deadlineHint: "Horizontal bar chart berdasarkan jarak waktu", source: "Sumber × Proses Lamaran", sourceHint: "Perbandingan platform berdasarkan tahapan proses lamaran", detail: "Lihat detail", platform: "Efektivitas Platform", platformHint: "Performa masing-masing platform dalam menghasilkan hasil positif", pipeline: "Pipeline Proses Lamaran", pipelineHint: "Di mana saja kandidat paling banyak berhenti?", insight: "Insight real-time", insightHint: "Informasi penting untuk keputusan yang lebih baik.", refresh: "Perbarui", highPriority: "Prioritas tinggi", overdue: "Deadline terlewat", next7: "7 hari berikutnya", attention: "Lamaran perlu perhatian", strategic: "Strategic signal", focus: "Fokus pada", table: "Daftar Lamaran Kerja", tableHint: "Kelola semua lamaran kerja dan pantau progresnya.", search: "Cari perusahaan, posisi, atau sumber...", allStatuses: "Semua status", allSources: "Semua sumber", columns: "Kolom", export: "Konversi", add: "Tambah Lamaran", company: "Perusahaan", role: "Posisi", status: "Status", process: "Tahapan", sourceCol: "Sumber", link: "Link", file: "File", notes: "Catatan", action: "Aksi", page: "Halaman", of: "dari", rows: "baris", empty: "Tidak ada lamaran yang cocok.", bottleneck: "Bottleneck terbesar", positive: "% Positif", applications: "Jumlah Lamaran", score: "Skor Daya", save: "Simpan", cancel: "Batal", edit: "Edit", delete: "Hapus", confirmDelete: "Hapus lamaran ini?", motivationLabel: "Motivasi", motivation: "Hidup itu seperti mengendarai sepeda. Untuk menjaga keseimbangan, kamu harus terus bergerak.", author: "Albert Einstein", filter: "Filter", hide: "Sembunyikan ringkasan", show: "Tampilkan ringkasan" },
  en: { tagline: "Your strategic job application command center", live: "Realtime", summary: "Performance overview", summaryHint: "Track your applications and move your career forward.", total: "Total Applications", prepare: "In Preparation", applied: "Applied", progress: "In Progress", custom: "Custom", allPipeline: "All pipeline", needsWork: "Needs action", sent: "Already sent", moving: "Moving forward", nonStandard: "Non-standard status", deadline: "Application Deadline Trend", deadlineHint: "Horizontal bars based on time distance", source: "Source × Process", sourceHint: "Compare platforms by application stage", detail: "View detail", platform: "Platform Effectiveness", platformHint: "Performance of each platform in creating positive outcomes", pipeline: "Application Pipeline", pipelineHint: "Where are candidates stopping most?", insight: "Real-time insights", insightHint: "Signal that helps you make better decisions.", refresh: "Refresh", highPriority: "High priority", overdue: "Overdue deadlines", next7: "Next 7 days", attention: "Applications need attention", strategic: "Strategic signal", focus: "Focus on", table: "Application List", tableHint: "Manage every application and track its progress.", search: "Search company, role, or source...", allStatuses: "All statuses", allSources: "All sources", columns: "Columns", export: "Export", add: "Add Application", company: "Company", role: "Role", status: "Status", process: "Stage", sourceCol: "Source", link: "Link", file: "File", notes: "Notes", action: "Action", page: "Page", of: "of", rows: "rows", empty: "No applications match your filters.", bottleneck: "Biggest bottleneck", positive: "% Positive", applications: "Applications", score: "Power Score", save: "Save", cancel: "Cancel", edit: "Edit", delete: "Delete", confirmDelete: "Delete this application?", motivationLabel: "Motivation", motivation: "Life is like riding a bicycle. To keep your balance, you must keep moving.", author: "Albert Einstein", filter: "Filter", hide: "Hide overview", show: "Show overview" },
};
const colors = ["#4777ef", "#7560df", "#ea6b91", "#45b6a7", "#f2b84b", "#65a8ee", "#8d72e8", "#ec7b67", "#5fc5b0", "#5361c8"];

function daysFromToday(date: string) {
  const today = new Date("2026-09-10T00:00:00");
  return Math.round((new Date(`${date}T00:00:00`).getTime() - today.getTime()) / 86400000);
}
function urgency(date: string) {
  const days = daysFromToday(date);
  if (days < 0) return "overdue";
  if (days === 0) return "today";
  if (days <= 3) return "three";
  if (days <= 7) return "seven";
  if (days <= 30) return "month";
  return "later";
}
function urgencyLabel(key: string, language: Language) {
  const labels = { overdue: ["Terlambat", "Overdue"], today: ["Hari ini", "Due today"], three: ["3 Hari ke Depan", "Next 3 days"], seven: ["7 Hari ke Depan", "Next 7 days"], month: ["8-30 Hari", "8-30 days"], later: ["31+ Hari", "31+ days"] } as Record<string, string[]>;
  return labels[key][language === "id" ? 0 : 1];
}
function localDateInputValue() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}
function displayLabel(value: string, language: Language, map: Record<string, { id: string; en: string }>) { return map[value]?.[language] ?? value; }
function fileStorageErrorMessage(message: string, language: Language) {
  if (!message.toLowerCase().includes("bucket not found")) return message;
  return language === "id"
    ? "Bucket application-files belum dibuat. Jalankan migration supabase/migrations/20261002000000_application_files_storage.sql di Supabase SQL Editor, lalu coba lagi."
    : "The application-files bucket is missing. Run supabase/migrations/20261002000000_application_files_storage.sql in the Supabase SQL Editor, then try again.";
}
function applicationFromRecord(row: ApplicationRecord): Application {
  const { user_id: _userId, ...application } = row;
  const filePath = row.file?.startsWith(`${row.user_id}/`) ? row.file : "";
  const fileName = filePath
    ? filePath.split("/").pop()?.replace(/^[\da-f-]{36}-/i, "") ?? filePath
    : row.file ?? "";
  return { ...application, no: String(row.legacy_no ?? row.id), link: row.link ?? "", file: fileName, filePath, notes: row.notes ?? "" };
}

export default function Dashboard() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authPending, setAuthPending] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [dataError, setDataError] = useState("");
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const [language, setLanguage] = useState<Language>("id");
  const [dark, setDark] = useState(false);
  const [hideOverview, setHideOverview] = useState(false);
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [lastAddedSource, setLastAddedSource] = useState("LinkedIn");
  const [customStatus, setCustomStatus] = useState("Done");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<{ key: SortKey; direction: "asc" | "desc" }>({ key: "deadline", direction: "asc" });
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>({ company: true, role: true, status: true, process: true, deadline: true, source: true, link: true, file: true, notes: true });
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Application | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [clock, setClock] = useState("");
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [hoveredSource, setHoveredSource] = useState<string | null>(null);
  const text = t[language];
  const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

  useEffect(() => {
    if (!supabaseConfigured) {
      setAuthLoading(false);
      return;
    }
    const supabase = createSupabaseClient();
    let active = true;
    async function loadApplications() {
      setDataLoading(true);
      const { data, error } = await supabase.from("applications").select("*").order("deadline", { ascending: true });
      if (!active) return;
      if (error) setDataError(error.message);
      else {
        setDataError("");
        setApplications(((data ?? []) as ApplicationRecord[]).map(applicationFromRecord));
      }
      setDataLoading(false);
    }
    const applySession = (session: { user: { id: string; email?: string } } | null) => {
      if (!active) return;
      setUserId(session?.user.id ?? null);
      setUserEmail(session?.user.email ?? null);
      setAuthLoading(false);
      if (session) void loadApplications();
      else {
        setApplications([]);
        setDataLoading(false);
      }
    };
    void supabase.auth.getSession()
      .then(({ data: { session } }) => applySession(session))
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Failed to restore Supabase session:", error);
        setAuthError(language === "id"
          ? "Tidak dapat terhubung ke Supabase. Periksa koneksi internet dan konfigurasi proyek, lalu muat ulang halaman."
          : "Could not connect to Supabase. Check your internet connection and project configuration, then reload the page.");
        setAuthLoading(false);
      });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => applySession(session));
    return () => { active = false; subscription.unsubscribe(); };
  }, [supabaseConfigured, language]);

  useEffect(() => {
    const updateClock = () => setClock(new Intl.DateTimeFormat(language === "id" ? "id-ID" : "en-US", { hour: "2-digit", minute: "2-digit" }).format(new Date()));
    updateClock();
    const timer = setInterval(updateClock, 60000);
    return () => clearInterval(timer);
  }, [language]);

  const counts = useMemo(() => statuses.reduce<Record<string, number>>((acc, status) => { acc[status] = applications.filter((application) => application.status === status).length; return acc; }, {}), [applications]);
  const urgencyData = useMemo(() => ["overdue", "today", "three", "seven", "month", "later"].map((key) => ({ key, count: applications.filter((application) => urgency(application.deadline) === key).length })), [applications]);
  const processData = useMemo(() => processes.map((process, index) => ({ process, count: applications.filter((application) => application.process === process).length, color: colors[index] })), [applications]);
  const sourceData = useMemo(() => sources.map((source) => ({ source, values: processes.map((process) => applications.filter((application) => application.source === source && application.process === process).length) })), [applications]);
  const platformData = useMemo(() => sources.map((source) => {
    const rows = applications.filter((application) => application.source === source);
    const positive = rows.filter((application) => application.status === "Offer" || application.status === "Done").length;
    const advanced = rows.filter((application) => ["User Interview", "HR Interview", "Final Interview", "Offering", "Hired"].includes(application.process)).length;
    const volume = applications.length ? rows.length / Math.max(...sources.map((item) => applications.filter((application) => application.source === item).length), 1) : 0;
    return { source, count: rows.length, positive: rows.length ? Math.round((positive / rows.length) * 100) : 0, score: Math.round((positive / Math.max(rows.length, 1) * 50 + advanced / Math.max(rows.length, 1) * 30 + volume * 20) * 10) / 10 };
  }).sort((a, b) => b.score - a.score), [applications]);
  const bottleneck = useMemo(() => {
    let best = { process: processes[0], drop: 0, conversion: 0 };
    processData.forEach((item, index) => { const next = processData[index + 1]; if (next) { const drop = Math.max(item.count - next.count, 0); if (drop > best.drop) best = { process: item.process, drop, conversion: item.count ? Math.round((next.count / item.count) * 100) : 0 }; } });
    return best;
  }, [processData]);
  const filtered = useMemo(() => applications.filter((application) => [application.company, application.role, application.source].some((value) => value.toLowerCase().includes(query.toLowerCase())) && (!statusFilter || application.status === statusFilter) && (!sourceFilter || application.source === sourceFilter)).sort((a, b) => { const left = a[sort.key]; const right = b[sort.key]; const result = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right)); return sort.direction === "asc" ? result : -result; }), [applications, query, statusFilter, sourceFilter, sort]);
  const pageRows = filtered;
  const totalPages = 1;
    const overdue = applications.filter((application) => daysFromToday(application.deadline) < 0 && !["Done", "Rejected"].includes(application.status));
  const nextWeek = applications.filter((application) => daysFromToday(application.deadline) >= 0 && daysFromToday(application.deadline) <= 7).sort((a, b) => a.deadline.localeCompare(b.deadline));
  const stageLeader = processData.reduce((best, item) => item.count > best.count ? item : best, processData[0] ?? { process: "CV Screening", count: 0, color: colors[0] });

  function sortBy(key: SortKey) { setSort((current) => ({ key, direction: current.key === key && current.direction === "asc" ? "desc" : "asc" })); setPage(1); }
  async function updateApplication(no: string, field: "status" | "process", value: string) { const target = applications.find((application) => application.no === no); if (!target) return; const { error } = await createSupabaseClient().from("applications").update({ [field]: value }).eq("id", target.id); if (error) setDataError(error.message); else { setDataError(""); setApplications((current) => current.map((application) => application.id === target.id ? { ...application, [field]: value } : application)); } }
  function exportData() { const csv = Papa.unparse(filtered); const blob = new Blob([csv], { type: "text/csv;charset=utf-8" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "jobflow-applications.csv"; anchor.click(); URL.revokeObjectURL(url); }
  async function saveForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId) return;

    const form = new FormData(event.currentTarget);
    const selectedFile = form.get("file");
    const supabase = createSupabaseClient();
    let uploadedPath: string | null = null;

    if (selectedFile instanceof File && selectedFile.size > 0) {
      const extension = selectedFile.name.split(".").pop()?.toLowerCase() ?? "";
      const contentTypes: Record<string, string> = {
        pdf: "application/pdf",
        jpeg: "image/jpeg",
        jpg: "image/jpeg",
        png: "image/png",
      };
      const contentType = contentTypes[extension];
      if (!contentType || (selectedFile.type && selectedFile.type !== contentType)) {
        setDataError(language === "id"
          ? "Format file harus PDF, JPEG, JPG, atau PNG."
          : "File must be PDF, JPEG, JPG, or PNG.");
        return;
      }

      const safeName = selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      uploadedPath = `${userId}/${crypto.randomUUID()}-${safeName}`;
      const { error } = await supabase.storage.from("application-files").upload(uploadedPath, selectedFile, { contentType });
      if (error) {
        setDataError(fileStorageErrorMessage(error.message, language));
        return;
      }
    }

    const payload = {
      user_id: userId,
      company: String(form.get("company")).trim(),
      role: String(form.get("role")).trim(),
      status: String(form.get("status")),
      process: String(form.get("process")),
      deadline: String(form.get("deadline")),
      source: String(form.get("source")),
      link: String(form.get("link") ?? "") || null,
      file: uploadedPath ?? editing?.filePath ?? editing?.file ?? null,
      notes: String(form.get("notes") ?? "") || null,
    };
    const result = editing
      ? await supabase.from("applications").update(payload).eq("id", editing.id).select("*").single()
      : await supabase.from("applications").insert(payload).select("*").single();
    if (result.error || !result.data) {
      if (uploadedPath) await supabase.storage.from("application-files").remove([uploadedPath]);
      setDataError(result.error?.message ?? "Could not save application.");
      return;
    }

    if (uploadedPath && editing?.filePath) {
      await supabase.storage.from("application-files").remove([editing.filePath]);
    }
    const saved = applicationFromRecord(result.data as ApplicationRecord);
    setApplications((current) => editing
      ? current.map((application) => application.id === saved.id ? saved : application)
      : [saved, ...current]);
    if (!editing) setLastAddedSource(payload.source);
    setDataError("");
    setFormOpen(false);
    setEditing(null);
  }
  async function openAttachment(path: string) {
    if (!userId || !path.startsWith(`${userId}/`)) return;
    const previewWindow = window.open("about:blank", "_blank");
    if (!previewWindow) {
      setDataError(language === "id" ? "Izinkan pop-up untuk membuka preview file." : "Allow pop-ups to preview this file.");
      return;
    }
    previewWindow.opener = null;
    const { data, error } = await createSupabaseClient().storage.from("application-files").createSignedUrl(path, 60);
    if (error || !data?.signedUrl) {
      previewWindow.close();
      setDataError(error ? fileStorageErrorMessage(error.message, language) : "Could not open attachment.");
      return;
    }
    previewWindow.location.replace(data.signedUrl);
  }
  async function deleteApplication(no: string) { const target = applications.find((application) => application.no === no); if (!target) return; const { error } = await createSupabaseClient().from("applications").delete().eq("id", target.id); if (error) setDataError(error.message); else { setApplications((current) => current.filter((application) => application.id !== target.id)); setDataError(""); } setDeleteId(null); }
  async function authenticate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthPending(true);
    setAuthError("");
    setAuthNotice("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));

    try {
      const supabase = createSupabaseClient();
      const result = authMode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });

      if (result.error) setAuthError(result.error.message);
      else if (authMode === "signup" && !result.data.session) {
        setAuthNotice(language === "id" ? "Akun dibuat. Periksa email untuk verifikasi sebelum masuk." : "Account created. Check your email to verify before signing in.");
      }
    } catch (error) {
      const detail = error instanceof Error ? ` (${error.message})` : "";
      setAuthError(language === "id"
        ? `Tidak dapat menghubungi Supabase Auth. Periksa URL proyek Supabase dan koneksi jaringan, lalu coba lagi${detail}.`
        : `Could not reach Supabase Auth. Check the Supabase project URL and network connection, then try again${detail}.`);
    } finally {
      setAuthPending(false);
    }
  }
  async function signOut() { await createSupabaseClient().auth.signOut(); }
  async function importSpreadsheet() { if (!userId) return; setImporting(true); setImportMessage(""); setDataError(""); try { const response = await fetch("/applications.csv"); if (!response.ok) throw new Error("CSV lamaran tidak dapat dibaca."); const csv = await response.text(); const parsed = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true }); if (parsed.errors.length) throw new Error(parsed.errors[0].message); const rows = parsed.data.map((row) => ({ user_id: userId, legacy_no: Number(row.no), company: row.company.trim(), role: row.role.trim(), status: row.status.trim(), process: row.process.trim(), deadline: row.deadline.trim(), source: row.source.trim(), link: row.link.trim() || null, file: row.file.trim() || null, notes: row.notes.trim() || null })); if (rows.some((row) => !Number.isInteger(row.legacy_no) || !row.company || !row.role || !row.deadline)) throw new Error("CSV memiliki data wajib yang tidak valid."); const supabase = createSupabaseClient(); for (let offset = 0; offset < rows.length; offset += 100) { const { error } = await supabase.from("applications").upsert(rows.slice(offset, offset + 100), { onConflict: "user_id,legacy_no" }); if (error) throw error; } const { data, error } = await supabase.from("applications").select("*").order("deadline", { ascending: true }); if (error) throw error; setApplications(((data ?? []) as ApplicationRecord[]).map(applicationFromRecord)); setImportMessage(language === "id" ? `${rows.length} lamaran berhasil diimpor.` : `${rows.length} applications imported.`); } catch (error) { setDataError(error instanceof Error ? error.message : "Import gagal."); } finally { setImporting(false); } }

  if (!supabaseConfigured) return <AuthPanel language={language} setLanguage={setLanguage} mode={authMode} setMode={setAuthMode} onSubmit={authenticate} pending={authPending} error={authError} notice={authNotice} configured={false} />;
  if (authLoading) return <main className="app"><div className="auth-shell"><div className="auth-panel">{language === "id" ? "Memeriksa sesi..." : "Checking session..."}</div></div></main>;
  if (!userId) return <AuthPanel language={language} setLanguage={setLanguage} mode={authMode} setMode={setAuthMode} onSubmit={authenticate} pending={authPending} error={authError} notice={authNotice} configured />;

  return <main className={dark ? "app dark" : "app"}>
    <div className={`dashboard-shell ${viewMode === "mobile" ? "forced-mobile" : ""}`}>
      <div className="session-bar"><span>{userEmail}</span><button className="outline-button" onClick={() => void signOut()}>{language === "id" ? "Keluar" : "Sign out"}</button></div>
      <header className="topbar">
        <div className="brand"><div className="brand-mark">JF</div><div><strong>JobFlow Tracker</strong><span>{text.tagline}</span></div></div>
        <button className="mobile-menu-button icon-button" onClick={() => setMobileMenu((value) => !value)} aria-label="Menu"><Menu size={19} /></button>
        <nav className={mobileMenu ? "top-actions open" : "top-actions"}>
          <button className="icon-button" onClick={() => setDark((value) => !value)} aria-label="Toggle theme">{dark ? <Sun size={17} /> : <Moon size={17} />}</button>
          <button className="select-button" onClick={() => setLanguage(language === "id" ? "en" : "id")}><Globe2 size={15} /> {language === "id" ? "ID" : "EN"}<ChevronDown size={13} /></button>
          <button className="icon-button view-toggle" onClick={() => setViewMode(viewMode === "desktop" ? "mobile" : "desktop")} aria-label="Toggle view mode">{viewMode === "desktop" ? <LayoutDashboard size={17} /> : <Smartphone size={17} />}</button>
          <div className="profile">SP</div><ChevronDown size={14} className="profile-chevron" />
        </nav>
      </header>

      <section className="section-heading overview-heading"><div><div className="eyebrow"><span className="live-dot" /> {text.live} · {clock}</div><h1>{text.summary} <button className="inline-icon" onClick={() => setHideOverview((value) => !value)} aria-label={hideOverview ? text.show : text.hide}>{hideOverview ? <Eye size={19} /> : <EyeOff size={19} />}</button></h1><p>{text.summaryHint}</p></div></section>

      {!hideOverview && <>
        <section className="summary-grid">
          <SummaryCard icon={<FileText size={18} />} color="blue" label={text.total} value={applications.length} hint={text.allPipeline} trend="12.4%" />
          <SummaryCard icon={<CalendarClock size={18} />} color="amber" label={text.prepare} value={counts.Prepare ?? 0} hint={text.needsWork} trend="8.3%" />
          <SummaryCard icon={<Send size={18} />} color="sky" label={text.applied} value={counts.Applied ?? 0} hint={text.sent} trend="15.2%" />
          <SummaryCard icon={<LoaderCircle size={18} />} color="violet" label={text.progress} value={counts["In Progress"] ?? 0} hint={text.moving} trend="10.1%" />
          <div className="summary-card custom-card"><div className="card-icon teal"><Sparkles size={18} /></div><div className="card-label"><select value={customStatus} onChange={(event) => setCustomStatus(event.target.value)}>{["Done", "Offer", "Rejected"].map((status) => <option key={status} value={status}>{displayLabel(status, language, statusLabels)}</option>)}</select><span>{text.custom}</span></div><strong>{counts[customStatus] ?? 0}</strong><div className="trend muted">— 0% <small>{text.nonStandard}</small></div></div>
        </section>

        <section className="chart-grid">
          <div className="panel deadline-panel"><PanelHeading icon={<CalendarClock size={16} />} title={text.deadline} hint={text.deadlineHint} action={<button className="text-button">{text.detail} <ChevronRight size={14} /></button>} />
            <div className="urgency-list">{urgencyData.map((item, index) => <button className="urgency-row" key={item.key}><span>{urgencyLabel(item.key, language)}</span><div className="bar-track" data-tooltip={`${urgencyLabel(item.key, language)}: ${item.count}`}><i style={{ width: `${Math.max(10, (item.count / Math.max(...urgencyData.map((item) => item.count), 1)) * 100)}%`, background: ["#ef6b7b", "#f3b34c", "#4c7af2", "#3f9fea", "#49b9dd", "#7867e6"][index], animationDelay: `${index * 90}ms` }} /></div><b>{item.count}</b></button>)}</div>
          </div>
          <div className="panel source-panel"><PanelHeading icon={<BarChart3 size={16} />} title={text.source} hint={text.sourceHint} action={<select className="compact-select"><option>500 {language === "id" ? "lamaran" : "applications"}</option><option>90 {language === "id" ? "hari terakhir" : "days"}</option></select>} />
            <div className="source-chart-area"><div className="source-axis">{[80, 60, 40, 20, 0].map((value) => <span key={value}>{value}</span>)}</div><div className="source-plot"><div className="source-gridlines">{[80, 60, 40, 20, 0].map((value) => <i key={value} />)}</div><div className="stacked-chart">{sourceData.map((item) => <div className="stacked-column" key={item.source} onMouseEnter={() => setHoveredSource(item.source)} onMouseLeave={() => setHoveredSource(null)}><div className="stacked-bar">{item.values.map((value, index) => <i className={index === item.values.findLastIndex((entry) => entry > 0) ? "stacked-top" : ""} key={`${item.source}-${processes[index]}`} style={{ height: `${Math.max(2, value * 2)}px`, background: colors[index], animationDelay: `${(sourceData.indexOf(item) * 70) + (index * 35)}ms` }} />)}</div><span>{item.source.replace("Company Web", "Company")}</span>{hoveredSource === item.source && <div className="source-tooltip"><strong>{item.source}</strong>{item.values.map((value, index) => <span key={`${item.source}-tooltip-${processes[index]}`}><i style={{ background: colors[index] }} />{displayLabel(processes[index], language, processLabels)}: {value}</span>)}</div>}</div>)}</div></div></div><div className="legend">{processes.map((process, index) => <span key={process}><i style={{ background: colors[index] }} />{displayLabel(process, language, processLabels)}</span>)}</div>
          </div>
        </section>

        <section className="analysis-grid"><div className="panel platform-panel"><PanelHeading icon={<Trophy size={16} />} title={text.platform} hint={text.platformHint} /><div className="platform-table"><div className="platform-head"><span>#</span><span>{language === "id" ? "Platform" : "Platform"}</span><span>{text.applications}</span><span>{text.positive}</span><span>Progress</span><span>{text.score}</span></div>{platformData.map((item, index) => <div className="platform-row" key={item.source}><span className="rank">{index + 1}</span><span className="platform-name"><span className={`source-dot s-${index}`} />{item.source}</span><span>{item.count}</span><span>{item.positive}%</span><span><span className="mini-progress"><i style={{ width: `${item.positive}%` }} /></span></span><strong>{item.score}</strong><em><ArrowUp size={11} /> {Math.max(1, Math.round(item.score / 5))}.2</em></div>)}</div></div>
          <div className="panel pipeline-panel"><PanelHeading icon={<Target size={16} />} title={text.pipeline} hint={text.pipelineHint} /><div className="pipeline-list">{processData.map((item) => <div className="pipeline-row" key={item.process}><span>{displayLabel(item.process, language, processLabels)}</span><div className="pipeline-track" data-tooltip={`${displayLabel(item.process, language, processLabels)}: ${item.count}`}><i style={{ width: `${Math.max(8, (item.count / Math.max(...processData.map((item) => item.count), 1)) * 100)}%`, background: item.color }} /></div><b>{item.count}</b></div>)}</div><div className="bottleneck"><div className="bulb"><Lightbulb size={17} /></div><div><strong>{text.bottleneck}</strong><b>{displayLabel(bottleneck.process, language, processLabels)}</b><span>{bottleneck.drop} {language === "id" ? "lamaran berhenti" : "applications stopped"} · {bottleneck.conversion}% {language === "id" ? "konversi" : "conversion"}</span></div><ArrowDown size={16} className="danger-arrow" /></div></div></section>

        <section className="insight-section"><div className="section-heading"><div><h2>{text.insight}</h2><p>{text.insightHint}</p></div><button className="outline-button" onClick={() => setQuoteIndex((value) => (value + 1) % 3)}><RefreshCcw size={14} /> {text.refresh}</button></div><div className="insight-grid"><InsightCard icon={<AlertTriangle size={18} />} tone="red" label={text.highPriority} value={`${overdue.length} ${language === "id" ? "lamaran" : "apps"}`} title={text.overdue} body={language === "id" ? "Segera lakukan follow-up atau reschedule untuk mencegah application decay." : "Follow up or reschedule soon to prevent application decay."} /><InsightCard icon={<CalendarClock size={18} />} tone="amber" label={text.next7} value={`${nextWeek.length} ${language === "id" ? "lamaran" : "apps"}`} title={text.attention} body={nextWeek.length ? `${language === "id" ? "Prioritaskan" : "Prioritize"} ${nextWeek.slice(0, 2).map((item) => item.company).join(" & ")}.` : (language === "id" ? "Tidak ada deadline dalam 7 hari." : "No deadlines in the next 7 days.")} /><InsightCard icon={<Sparkles size={18} />} tone="violet" label={text.strategic} value={`${stageLeader.count} ${language === "id" ? "lamaran" : "apps"}`} title={`${text.focus} ${displayLabel(stageLeader.process, language, processLabels)}`} body={language === "id" ? `Tahap ini memiliki volume terbesar. Gunakan insight dari ${platformData[0]?.source ?? "platform utama"} untuk mempercepat progres.` : `This stage has the largest volume. Learn from ${platformData[0]?.source ?? "your top platform"} to accelerate progress.`} /></div><div className="quote"><span>“</span><i>{quoteIndex === 0 ? text.motivation : quoteIndex === 1 ? (language === "id" ? "Kesempatan datang kepada mereka yang terus mempersiapkan diri." : "Opportunity finds those who keep preparing.") : (language === "id" ? "Langkah kecil yang konsisten menghasilkan perubahan besar." : "Consistent small steps create meaningful change.")}</i><b>— {text.author}</b></div></section>
      </>}

      {dataError && <div className="database-error" role="alert">{language === "id" ? "Operasi database gagal:" : "Database operation failed:"} {dataError}</div>}
      {importMessage && <div className="import-message" role="status">{importMessage}</div>}
      {applications.length === 0 && !dataLoading && <button className="primary-button import-button" onClick={() => void importSpreadsheet()} disabled={importing}><Download size={15} /> {importing ? (language === "id" ? "Mengimpor spreadsheet..." : "Importing spreadsheet...") : (language === "id" ? "Impor 500 lamaran dari spreadsheet" : "Import 500 applications from spreadsheet")}</button>}
      {dataLoading && <div className="table-loading">{language === "id" ? "Memuat data lamaran..." : "Loading applications..."}</div>}

      <section className="table-section"><div className="section-heading table-heading"><div><h2>{text.table}</h2><p>{text.tableHint}</p></div><div className="table-actions"><div className="search-wrap"><Search size={15} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder={text.search} /></div><select className="filter-select" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}><option value="">{text.allStatuses}</option>{statuses.map((status) => <option key={status} value={status}>{displayLabel(status, language, statusLabels)}</option>)}</select><select className="filter-select source-filter" value={sourceFilter} onChange={(event) => { setSourceFilter(event.target.value); setPage(1); }}><option value="">{text.allSources}</option>{sources.map((source) => <option key={source}>{source}</option>)}</select><div className="columns-wrap"><button className="outline-button" onClick={() => setColumnsOpen((value) => !value)}><Columns3 size={14} /> {text.columns}</button>{columnsOpen && <div className="columns-menu">{Object.keys(visibleColumns).map((column) => <label key={column}><input type="checkbox" checked={visibleColumns[column]} onChange={() => setVisibleColumns((current) => ({ ...current, [column]: !current[column] }))} />{column}</label>)}</div>}</div><button className="outline-button export-button" onClick={exportData}><Download size={14} /> {text.export}</button><button className="primary-button" onClick={() => { setEditing(null); setFormOpen(true); }}><Plus size={16} /> {text.add}</button></div></div>
        <div className="table-wrap"><table><thead><tr>{Object.entries({ company: text.company, role: text.role, status: text.status, process: text.process, deadline: "Deadline", source: text.sourceCol, link: text.link, file: text.file, notes: text.notes }).filter(([key]) => visibleColumns[key]).map(([key, label]) => <th key={key}><button onClick={() => sortBy(key as SortKey)}>{label} {sort.key === key ? sort.direction === "asc" ? <ArrowUp size={11} /> : <ArrowDown size={11} /> : <ChevronDown size={11} />}</button></th>)}<th>{text.action}</th></tr></thead><tbody>{pageRows.map((application) => <tr key={application.no}>{visibleColumns.company && <td className="company-cell">{application.company}</td>}{visibleColumns.role && <td>{application.role}</td>}{visibleColumns.status && <td><select className={`status-select status-${application.status.replace(" ", "-").toLowerCase()}`} value={application.status} onChange={(event) => updateApplication(application.no, "status", event.target.value)}>{statuses.map((status) => <option key={status} value={status}>{displayLabel(status, language, statusLabels)}</option>)}</select></td>}{visibleColumns.process && <td><select className="inline-select" value={application.process} onChange={(event) => updateApplication(application.no, "process", event.target.value)}>{processes.map((process) => <option key={process} value={process}>{displayLabel(process, language, processLabels)}</option>)}</select></td>}{visibleColumns.deadline && <td><span className={`deadline ${urgency(application.deadline)}`}>{application.deadline}</span></td>}{visibleColumns.source && <td>{application.source}</td>}{visibleColumns.link && <td><a href={application.link} target="_blank" rel="noreferrer">↗</a></td>}{visibleColumns.file && <td className="file-cell">{application.filePath ? <button type="button" className="file-link" onClick={() => void openAttachment(application.filePath)}><Eye size={14} /> {application.file}</button> : application.file}</td>}{visibleColumns.notes && <td className="notes-cell">{application.notes}</td>}<td><button className="row-menu" onClick={() => { setEditing(application); setFormOpen(true); }} aria-label={text.edit}><MoreHorizontal size={17} /></button></td></tr>)}</tbody></table>{!pageRows.length && <div className="empty-state"><CircleHelp size={20} />{text.empty}</div>}</div><div className="pagination"><span>{text.page} {page} {text.of} {totalPages} · {filtered.length} {text.rows}</span><div><button disabled={page === 1} onClick={() => setPage((value) => value - 1)}><ChevronLeft size={15} /></button>{[...Array(Math.min(5, totalPages))].map((_, index) => <button className={page === index + 1 ? "active" : ""} key={index} onClick={() => setPage(index + 1)}>{index + 1}</button>)}<button disabled={page === totalPages} onClick={() => setPage((value) => value + 1)}><ChevronRight size={15} /></button></div></div></section>
    </div>
    {formOpen && <div className="modal-backdrop"><form className="modal" onSubmit={saveForm}><div className="modal-title"><div><span className="eyebrow">{editing ? text.edit : text.add}</span><h2>{editing ? editing.company : text.add}</h2></div><button type="button" className="icon-button" onClick={() => setFormOpen(false)}><X size={17} /></button></div><div className="form-grid"><label>{text.company}<input name="company" required defaultValue={editing?.company} /></label><label>{text.role}<input name="role" required defaultValue={editing?.role} /></label><label>{text.status}<select name="status" defaultValue={editing?.status ?? "Prepare"}>{statuses.map((status) => <option key={status} value={status}>{displayLabel(status, language, statusLabels)}</option>)}</select></label><label>{text.process}<select name="process" defaultValue={editing?.process ?? "Administration"}>{processes.map((process) => <option key={process} value={process}>{displayLabel(process, language, processLabels)}</option>)}</select></label><label>Deadline<input type="date" name="deadline" required defaultValue={editing?.deadline ?? localDateInputValue()} /></label><label>{text.sourceCol}<select name="source" defaultValue={editing?.source ?? lastAddedSource}>{sources.map((source) => <option key={source}>{source}</option>)}</select></label><label className="wide">{text.link}<input name="link" type="url" defaultValue={editing?.link} /></label><label className="wide">{text.file}<input name="file" type="file" accept=".pdf,.jpeg,.jpg,.png,application/pdf,image/jpeg,image/png" /><small>PDF, JPEG, JPG, PNG</small>{editing?.filePath && <button type="button" className="file-link" onClick={() => void openAttachment(editing.filePath)}>{editing.file}</button>}</label><label className="wide">{text.notes}<textarea name="notes" defaultValue={editing?.notes} /></label></div><div className="modal-actions">{editing && <button type="button" className="danger-button" onClick={() => { setFormOpen(false); setDeleteId(editing.no); }}><Trash2 size={14} /> {text.delete}</button>}<button type="button" className="outline-button" onClick={() => setFormOpen(false)}>{text.cancel}</button><button type="submit" className="primary-button"><Check size={15} /> {text.save}</button></div></form></div>}
    {deleteId && <div className="modal-backdrop"><div className="confirm-modal"><div className="danger-icon"><Trash2 size={19} /></div><h2>{text.confirmDelete}</h2><p>{language === "id" ? "Data yang dihapus tidak dapat dipulihkan." : "Deleted data cannot be recovered."}</p><div className="modal-actions"><button className="outline-button" onClick={() => setDeleteId(null)}>{text.cancel}</button><button className="danger-button" onClick={() => void deleteApplication(deleteId)}>{text.delete}</button></div></div></div>}
  </main>;
}

function AuthPanel({ language, setLanguage, mode, setMode, onSubmit, pending, error, notice, configured }: { language: Language; setLanguage: (language: Language) => void; mode: "login" | "signup"; setMode: (mode: "login" | "signup") => void; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void; pending: boolean; error: string; notice: string; configured: boolean }) {
  const isId = language === "id";
  return <main className="app auth-page"><div className="auth-shell"><div className="auth-brand"><div className="brand-mark">JF</div><div><strong>JobFlow Tracker</strong><span>{isId ? "Pusat kendali lamaran kerja" : "Your job search command center"}</span></div></div><section className="auth-panel"><span className="auth-kicker">{isId ? "RUANG KERJA PERSONAL" : "YOUR PERSONAL WORKSPACE"}</span><h1>{!configured ? (isId ? "Hubungkan Supabase" : "Connect Supabase") : mode === "login" ? (isId ? "Selamat datang kembali" : "Welcome back") : (isId ? "Buat akun" : "Create your account")}</h1><p>{!configured ? (isId ? "Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY di .env.local." : "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.") : (isId ? "Masuk untuk mengelola seluruh proses lamaran kerja Anda." : "Sign in to manage your job application pipeline.")}</p>{configured && <form onSubmit={onSubmit} className="auth-form"><label>Email<input name="email" type="email" autoComplete="email" required /></label><label>{isId ? "Kata sandi" : "Password"}<input name="password" type="password" minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} required /></label>{error && <div className="auth-message error" role="alert">{error}</div>}{notice && <div className="auth-message success" role="status">{notice}</div>}<button className="primary-button" disabled={pending}>{pending ? (isId ? "Memproses..." : "Working...") : mode === "login" ? (isId ? "Masuk" : "Sign in") : (isId ? "Daftar" : "Create account")}</button></form>}{configured && <button className="auth-switch" type="button" onClick={() => setMode(mode === "login" ? "signup" : "login")}>{mode === "login" ? (isId ? "Belum punya akun? Daftar" : "New here? Create an account") : (isId ? "Sudah punya akun? Masuk" : "Already registered? Sign in")}</button>}</section><div className="auth-language"><button onClick={() => setLanguage(isId ? "en" : "id")}>{isId ? "Bahasa Indonesia · English" : "English · Bahasa Indonesia"}</button></div></div></main>;
}

function SummaryCard({ icon, color, label, value, hint, trend }: { icon: React.ReactNode; color: string; label: string; value: number; hint: string; trend: string }) { return <div className="summary-card"><div className={`card-icon ${color}`}>{icon}</div><div className="card-label"><span>{label}</span><small>{hint}</small></div><strong>{value}</strong><div className="trend"><ArrowUp size={11} /> {trend}<small>vs last month</small></div></div>; }
function PanelHeading({ icon, title, hint, action }: { icon: React.ReactNode; title: string; hint: string; action?: React.ReactNode }) { return <div className="panel-heading"><div><h3>{icon}{title}</h3><p>{hint}</p></div>{action}</div>; }
function InsightCard({ icon, tone, label, value, title, body }: { icon: React.ReactNode; tone: string; label: string; value: string; title: string; body: string }) { return <article className={`insight-card ${tone}`}><div className="insight-top"><span><span className="insight-icon">{icon}</span>{label}</span><b>{value}</b></div><h3>{title}</h3><p>{body}</p></article>; }
