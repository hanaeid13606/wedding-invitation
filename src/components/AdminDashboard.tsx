"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { RsvpRecord, StorageMode, VisitRecord } from "@/lib/storage";

interface StatsPayload {
  summary: {
    totalPageViews: number;
    uniqueVisitors: number;
    totalEnvelopeOpens: number;
    attendingParties: number;
    declinedParties: number;
    totalConfirmedGuests: number;
  };
  dailySeries: Array<{ date: string; count: number }>;
  rsvps: RsvpRecord[];
  recentVisits: VisitRecord[];
  storageMode: StorageMode;
  isDefaultPassword: boolean;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatShortDay(isoDate: string): string {
  const [, month, day] = isoDate.split("-");
  return `${day}/${month}`;
}

export function AdminDashboard({ initialAuthenticated }: { initialAuthenticated: boolean }) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [stats, setStats] = useState<StatsPayload | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [filter, setFilter] = useState<"all" | "yes" | "no">("all");
  const [search, setSearch] = useState("");

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as StatsPayload;
        setStats(data);
      }
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      void fetchStats();
    }
  }, [authenticated, fetchStats]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || "Incorrect passcode.");
      }
      setPassword("");
      setAuthenticated(true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
    setStats(null);
  };

  const handleDeleteRsvp = async (id: string, guestName: string) => {
    if (!window.confirm(`Remove RSVP for "${guestName}"?`)) return;
    const res = await fetch(`/api/admin/stats?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      void fetchStats();
    }
  };

  const handleExportCsv = () => {
    if (!stats) return;
    const headers = ["Name", "Status", "Guests", "Device", "Submitted At"];
    const rows = stats.rsvps.map((r) => [
      `"${r.name.replace(/"/g, '""')}"`,
      r.attending === "yes" ? "Attending" : "Declined",
      String(r.guests),
      r.device || "Desktop",
      r.updatedAt || r.submittedAt,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "karim-hala-rsvps.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredRsvps = useMemo(() => {
    if (!stats) return [];
    const q = search.trim().toLowerCase();
    return stats.rsvps.filter((r) => {
      if (filter !== "all" && r.attending !== filter) return false;
      if (q && !r.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [stats, filter, search]);

  const maxDailyCount = useMemo(() => {
    if (!stats) return 1;
    return Math.max(1, ...stats.dailySeries.map((d) => d.count));
  }, [stats]);

  if (!authenticated) {
    return (
      <main className="admin-shell">
        <section className="admin-login-card" aria-label="Private dashboard sign in">
          <p className="admin-eyebrow">Private Access</p>
          <h1 className="admin-title">Karim &amp; Hala</h1>
          <p className="admin-subtitle">Enter your dashboard passcode to view RSVPs &amp; visits.</p>

          <form className="admin-login-form" onSubmit={handleLogin}>
            <div className="admin-pass-wrap">
              <input
                type={showPass ? "text" : "password"}
                className="admin-input"
                placeholder="Passcode"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
              />
              <button
                type="button"
                className="admin-show-btn"
                onClick={() => setShowPass((v) => !v)}
              >
                {showPass ? "Hide" : "Show"}
              </button>
            </div>
            {authError && <p className="admin-error">{authError}</p>}
            <button type="submit" className="admin-primary-btn" disabled={authLoading}>
              {authLoading ? "Verifying…" : "Enter Private Dashboard"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  const openRate =
    stats && stats.summary.totalPageViews > 0
      ? Math.min(
          100,
          Math.round((stats.summary.totalEnvelopeOpens / stats.summary.totalPageViews) * 100)
        )
      : 0;

  return (
    <main className="admin-shell">
      <div className="admin-container">
        <header className="admin-header">
          <div>
            <p className="admin-eyebrow">Private Wedding Dashboard</p>
            <h1 className="admin-title">Karim &amp; Hala · RSVPs &amp; Visits</h1>
          </div>

          <div className="admin-header-actions">
            {stats && (
              <span
                className={`storage-badge ${
                  stats.storageMode === "memory-warning" ? "is-warn" : "is-ok"
                }`}
              >
                {stats.storageMode === "redis"
                  ? "● Cloud Redis Active"
                  : stats.storageMode === "local-file"
                  ? "● Local File Storage"
                  : "▲ Ephemeral Memory"}
              </span>
            )}
            <Link href="/" className="admin-outline-btn">
              View Invitation
            </Link>
            <button
              type="button"
              className="admin-outline-btn"
              onClick={() => void fetchStats()}
              disabled={loadingStats}
            >
              {loadingStats ? "Refreshing…" : "Refresh"}
            </button>
            <button type="button" className="admin-outline-btn" onClick={handleExportCsv}>
              Export CSV
            </button>
            <button type="button" className="admin-outline-btn" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </header>

        {stats?.storageMode === "memory-warning" && (
          <div className="admin-notice" role="status">
            <strong>Heads up (Cloud Storage):</strong> You are running on Vercel without a Redis
            database attached yet, so counts reset when serverless instances sleep. In Vercel, add a
            free <strong>Upstash Redis</strong> integration (or set{" "}
            <code>UPSTASH_REDIS_REST_URL</code> &amp; <code>UPSTASH_REDIS_REST_TOKEN</code>) to keep
            every RSVP &amp; visit permanently.
          </div>
        )}

        {stats?.isDefaultPassword && (
          <div className="admin-notice" role="status">
            <strong>Security Tip:</strong> You are currently using the default passcode (
            <code>karim-hala-2027</code>). Set a custom <code>ADMIN_PASSWORD</code> environment
            variable in Vercel Project Settings for your own private passcode.
          </div>
        )}

        {/* KPI Cards */}
        <section className="kpi-grid" aria-label="Summary metrics">
          <div className="kpi-card">
            <span className="kpi-label">Total Visits</span>
            <strong className="kpi-value">{stats?.summary.totalPageViews ?? "—"}</strong>
            <span className="kpi-sub">Invitation page loads</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Unique Visitors</span>
            <strong className="kpi-value">{stats?.summary.uniqueVisitors ?? "—"}</strong>
            <span className="kpi-sub">Distinct guests/devices</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Envelope Opens</span>
            <strong className="kpi-value">{stats?.summary.totalEnvelopeOpens ?? "—"}</strong>
            <span className="kpi-sub">{openRate}% tapped the seal</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Confirmed Guests</span>
            <strong className="kpi-value">{stats?.summary.totalConfirmedGuests ?? "—"}</strong>
            <span className="kpi-sub">
              Across {stats?.summary.attendingParties ?? 0} attending parties
            </span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Declined</span>
            <strong className="kpi-value">{stats?.summary.declinedParties ?? "—"}</strong>
            <span className="kpi-sub">Unable to attend</span>
          </div>
        </section>

        {/* Daily Visits Bar Chart */}
        <section className="admin-panel" aria-label="Daily visits over the last 14 days">
          <div className="panel-header">
            <h2 className="panel-heading">Visits — Last 14 Days</h2>
          </div>
          <div className="chart-bars">
            {stats?.dailySeries.map((day) => {
              const pct = Math.round((day.count / maxDailyCount) * 100);
              return (
                <div className="chart-col" key={day.date} title={`${day.date}: ${day.count} visits`}>
                  <span className="chart-bar-count">{day.count > 0 ? day.count : ""}</span>
                  <div className="chart-bar-track">
                    <div className="chart-bar-fill" style={{ height: `${pct}%` }} />
                  </div>
                  <span className="chart-bar-date">{formatShortDay(day.date)}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Guest RSVP Table */}
        <section className="admin-panel" aria-label="Guest RSVPs">
          <div className="panel-header">
            <h2 className="panel-heading">Guest Responses ({filteredRsvps.length})</h2>
            <div className="filter-bar">
              <div className="filter-tabs" role="tablist" aria-label="Filter RSVPs">
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === "all"}
                  className={`filter-tab ${filter === "all" ? "is-active" : ""}`}
                  onClick={() => setFilter("all")}
                >
                  All
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === "yes"}
                  className={`filter-tab ${filter === "yes" ? "is-active" : ""}`}
                  onClick={() => setFilter("yes")}
                >
                  Attending
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === "no"}
                  className={`filter-tab ${filter === "no" ? "is-active" : ""}`}
                  onClick={() => setFilter("no")}
                >
                  Declined
                </button>
              </div>
              <input
                type="search"
                className="search-input"
                placeholder="Search guest name…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {filteredRsvps.length === 0 ? (
            <p className="empty-state">No RSVP responses recorded yet.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Guest Name</th>
                    <th>Status</th>
                    <th>Party Size</th>
                    <th>Device</th>
                    <th>Submitted</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filteredRsvps.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <strong>{r.name}</strong>
                      </td>
                      <td>
                        <span className={`status-pill ${r.attending === "yes" ? "is-yes" : "is-no"}`}>
                          {r.attending === "yes" ? "Attending" : "Declined"}
                        </span>
                      </td>
                      <td>{r.attending === "yes" ? r.guests : "—"}</td>
                      <td>{r.device || "Desktop"}</td>
                      <td>{formatDateTime(r.updatedAt || r.submittedAt)}</td>
                      <td>
                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => void handleDeleteRsvp(r.id, r.name)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent Visits Feed */}
        <section className="admin-panel" aria-label="Recent visit activity">
          <div className="panel-header">
            <h2 className="panel-heading">Recent Activity</h2>
          </div>
          {!stats || stats.recentVisits.length === 0 ? (
            <p className="empty-state">No visits logged yet.</p>
          ) : (
            <ul className="visits-list">
              {stats.recentVisits.map((v) => (
                <li className="visit-item" key={v.id}>
                  <span className="visit-type">
                    {v.type === "envelope_open" ? "✦ Opened Envelope" : "○ Viewed Invitation"}
                  </span>
                  <span className="visit-meta">
                    {v.device} · {formatDateTime(v.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
