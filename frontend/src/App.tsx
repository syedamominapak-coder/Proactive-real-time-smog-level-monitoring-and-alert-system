import { useEffect, useMemo, useState, type ReactNode } from "react"

interface AirQualityData {
  status: "current" | "stale" | "unavailable" | "refreshed"
  location?: string
  aqi: number | null
  pm25: number | null
  pm10: number | null
  category: string
  source?: string
  recordedAt?: string | null
  updatedAt?: string | null
  stale: boolean
  message?: string
}

function useAirQuality() {
  const [data, setData] = useState<AirQualityData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = (forceRefresh = false) => {
    setLoading(true)
    const endpoint = forceRefresh ? "/api/air-quality/refresh" : "/api/air-quality/current"
    fetch(endpoint)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((d: AirQualityData) => {
        setData(d)
        setError(null)
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load(false)
  }, [])

  return { data, loading, error, refresh: () => load(true) }
}

function formatRelative(iso?: string | null): string {
  if (!iso) return "—"
  const diff = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (Number.isNaN(diff)) return "—"
  if (diff < 2) return "just now"
  if (diff < 60) return `${diff} minutes ago`
  const hrs = Math.round(diff / 60)
  return hrs === 1 ? "1 hour ago" : `${hrs} hours ago`
}

function formatTimeOnly(iso?: string | null): string {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })
}

function getAqiGuidance(aqi: number | null | undefined): string {
  if (aqi == null) return "Waiting for live air-quality measurements from the monitoring service."
  if (aqi <= 50) return "Air quality is satisfactory, and air pollution poses little or no risk."
  if (aqi <= 100) return "Air quality is acceptable. Unusually sensitive people should consider limiting prolonged outdoor exertion."
  if (aqi <= 150) return "People with respiratory conditions, older adults and children should reduce prolonged outdoor activity."
  if (aqi <= 200) return "Everyone may begin to experience health effects; sensitive groups should avoid prolonged outdoor exertion."
  return "Health alert: everyone may experience more serious health effects. Avoid outdoor activity."
}

type Page = "dashboard" | "areas" | "alerts" | "trends" | "admin"
type IconName = "grid" | "pin" | "bell" | "chart" | "settings" | "search" | "chevron" | "wind" | "droplet" | "clock" | "database" | "arrowUp" | "arrowDown" | "activity" | "warning" | "check" | "plus" | "trash" | "menu" | "close" | "filter" | "download" | "more" | "shield" | "sliders" | "cloud" | "refresh" | "info"

const iconPaths: Record<IconName, ReactNode> = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>
  ),
  chart: (
    <>
      <path d="M3 3v18h18" />
      <path d="m7 16 4-5 3 3 5-7" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.08a1.7 1.7 0 0 0-1.04-1.55 1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15 1.7 1.7 0 0 0 3.08 14H3v-4h.08A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.63 1.7 1.7 0 0 0 10 3.08V3h4v.08a1.7 1.7 0 0 0 1.03 1.55 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9 1.7 1.7 0 0 0 20.92 10H21v4h-.08A1.7 1.7 0 0 0 19.4 15Z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  chevron: <path d="m9 18 6-6-6-6" />,
  wind: (
    <>
      <path d="M3 8h11a3 3 0 1 0-3-3" />
      <path d="M3 12h16a2 2 0 1 1-2 2" />
      <path d="M3 16h8a2 2 0 1 1-2 2" />
    </>
  ),
  droplet: <path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
      <path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
    </>
  ),
  arrowUp: (
    <>
      <path d="m18 15-6-6-6 6" />
      <path d="M12 9v10" />
    </>
  ),
  arrowDown: (
    <>
      <path d="m6 9 6 6 6-6" />
      <path d="M12 5v10" />
    </>
  ),
  activity: <path d="M3 12h4l2-7 4 14 2-7h6" />,
  warning: (
    <>
      <path d="M10.3 3.6 2.2 18a2 2 0 0 0 1.7 3h16.2a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M10 11v6M14 11v6" />
      <path d="m9 7 1-3h4l1 3M6 7l1 14h10l1-14" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12M18 6 6 18" />
    </>
  ),
  filter: <path d="M4 5h16l-6 7v6l-4 2v-8Z" />,
  download: (
    <>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 21h14" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 6h7M15 6h5M4 12h2M10 12h10M4 18h10M18 18h2" />
      <circle cx="13" cy="6" r="2" />
      <circle cx="8" cy="12" r="2" />
      <circle cx="16" cy="18" r="2" />
    </>
  ),
  cloud: (
    <path d="M17.5 19H7a5 5 0 1 1 1.7-9.7A6 6 0 0 1 20 12a3.5 3.5 0 0 1-2.5 7Z" />
  ),
  refresh: (
    <>
      <path d="M20 7h-5V2" />
      <path d="M20 7a9 9 0 1 0 1 8" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7h.01" />
    </>
  ),
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  )
}

const navItems: { id: Page; label: string; icon: IconName }[] = [
  { id: "dashboard", label: "Dashboard", icon: "grid" },
  { id: "areas", label: "Areas", icon: "pin" },
  { id: "alerts", label: "Alerts", icon: "bell" },
  { id: "trends", label: "Historical Trends", icon: "chart" },
  { id: "admin", label: "Administration", icon: "settings" },
]

const locations = [
  {
    name: "Central District",
    area: "Metro Core",
    aqi: 142,
    status: "Unhealthy for sensitive groups",
    pm25: 52.4,
    pm10: 88.2,
    updated: "2 min ago",
    trend: 8,
  },
  {
    name: "North Campus",
    area: "University Zone",
    aqi: 68,
    status: "Moderate",
    pm25: 21.7,
    pm10: 42.1,
    updated: "4 min ago",
    trend: -3,
  },
  {
    name: "Riverside",
    area: "West Corridor",
    aqi: 45,
    status: "Good",
    pm25: 11.2,
    pm10: 25.8,
    updated: "1 min ago",
    trend: -7,
  },
  {
    name: "Industrial Estate",
    area: "South Zone",
    aqi: 176,
    status: "Unhealthy",
    pm25: 74.9,
    pm10: 118.4,
    updated: "6 min ago",
    trend: 12,
  },
  {
    name: "East Residential",
    area: "East Borough",
    aqi: 93,
    status: "Moderate",
    pm25: 32.6,
    pm10: 58.3,
    updated: "18 min ago",
    trend: 2,
  },
]

const alerts = [
  {
    id: "ALT-2841",
    location: "Industrial Estate",
    detail: "AQI reached 176",
    threshold: "150 AQI",
    time: "Today, 10:42",
    status: "Active",
    severity: "high",
  },
  {
    id: "ALT-2840",
    location: "Central District",
    detail: "PM2.5 reached 52.4 μg/m³",
    threshold: "45 μg/m³",
    time: "Today, 09:18",
    status: "Active",
    severity: "medium",
  },
  {
    id: "ALT-2839",
    location: "East Residential",
    detail: "AQI reached 106",
    threshold: "100 AQI",
    time: "Yesterday, 18:05",
    status: "Resolved",
    severity: "medium",
  },
  {
    id: "ALT-2838",
    location: "North Campus",
    detail: "PM10 reached 82.1 μg/m³",
    threshold: "80 μg/m³",
    time: "May 21, 14:32",
    status: "Resolved",
    severity: "low",
  },
]

function statusClass(aqi: number) {
  if (aqi <= 50) return "good"
  if (aqi <= 100) return "moderate"
  if (aqi <= 150) return "sensitive"
  return "unhealthy"
}

function StatusPill({ aqi, label }: { aqi: number; label: string }) {
  return (
    <span className={`status-pill ${statusClass(aqi)}`}>
      <span className="status-dot" />
      {label}
    </span>
  )
}

function Card({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return <section className={`card ${className}`}>{children}</section>
}

function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string
  title: string
  description: string
  actions?: ReactNode
}) {
  return (
    <div className="page-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-description">{description}</p>
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  )
}

function MiniTrend({
  points,
  color = "teal",
}: {
  points: number[]
  color?: "teal" | "orange" | "blue"
}) {
  const max = Math.max(...points),
    min = Math.min(...points)
  const coords = points
    .map(
      (p, i) =>
        `${(i / (points.length - 1)) * 120},${36 - ((p - min) / (max - min || 1)) * 28}`,
    )
    .join(" ")
  return (
    <svg
      className={`mini-trend ${color}`}
      viewBox="0 0 120 42"
      preserveAspectRatio="none"
      aria-label="Recent trend"
    >
      <polyline
        points={coords}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function TrendChart({ series = "aqi" }: { series?: "aqi" | "pollutants" }) {
  const aqi = [88, 82, 91, 96, 106, 102, 112, 119, 116, 127, 133, 142]
  const pm25 = [28, 25, 31, 34, 39, 37, 42, 45, 43, 48, 50, 52]
  const pm10 = [52, 49, 58, 61, 66, 63, 71, 75, 72, 79, 83, 88]
  const toPath = (data: number[], max: number) =>
    data
      .map((v, i) => `${i ? "L" : "M"} ${42 + i * 53} ${210 - (v / max) * 165}`)
      .join(" ")
  return (
    <div className="chart-wrap">
      <svg
        className="trend-chart"
        viewBox="0 0 660 250"
        role="img"
        aria-label={`${series === "aqi" ? "AQI" : "Pollutant"} trend over time`}
      >
        {[45, 86, 127, 168, 209].map((y) => (
          <line key={y} x1="42" y1={y} x2="625" y2={y} className="grid-line" />
        ))}
        {series === "aqi" ? (
          <>
            <defs>
              <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e97b38" stopOpacity=".28" />
                <stop offset="100%" stopColor="#e97b38" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={`${toPath(aqi, 180)} L 625 210 L 42 210 Z`}
              fill="url(#areaFill)"
            />
            <path d={toPath(aqi, 180)} className="line-orange" />
            {aqi.map((v, i) => (
              <circle
                key={i}
                cx={42 + i * 53}
                cy={210 - (v / 180) * 165}
                r={i === aqi.length - 1 ? 5 : 2.5}
                className="point-orange"
              />
            ))}
          </>
        ) : (
          <>
            <path d={toPath(pm25, 120)} className="line-teal" />
            <path d={toPath(pm10, 120)} className="line-blue" />
          </>
        )}
        {["00:00", "04:00", "08:00", "12:00", "16:00", "20:00"].map((t, i) => (
          <text
            key={t}
            x={42 + i * 116.5}
            y="238"
            textAnchor={i === 0 ? "start" : i === 5 ? "end" : "middle"}
          >
            {t}
          </text>
        ))}
        {(series === "aqi"
          ? ["0", "50", "100", "150", "200"]
          : ["0", "30", "60", "90", "120"]
        )
          .reverse()
          .map((t, i) => (
            <text key={t} x="30" y={49 + i * 41} textAnchor="end">
              {t}
            </text>
          ))}
      </svg>
    </div>
  )
}

function Dashboard() {
  const { data, loading, error, refresh } = useAirQuality()
  const aqi = data?.aqi ?? null
  const gaugePct = aqi != null ? Math.min(100, Math.max(4, Math.round((aqi / 250) * 100))) : 0
  const scaleBucket =
    aqi == null
      ? ""
      : aqi <= 50
        ? "good"
        : aqi <= 100
          ? "moderate"
          : aqi <= 150
            ? "sensitive"
            : aqi <= 200
              ? "unhealthy"
              : "hazardous"

  return (
    <>
      <PageHeader
        eyebrow="Live environmental overview"
        title="Good morning, Alex"
        description="Here’s the latest air quality situation across your monitored areas."
        actions={
          <button className="btn secondary" onClick={refresh} disabled={loading}>
            <Icon name="refresh" size={17} /> {loading ? "Refreshing…" : "Refresh data"}
          </button>
        }
      />
      <div className="dashboard-grid">
        <Card className="aqi-hero">
          <div className="aqi-topline">
            <span className="live-badge">
              <span /> {data?.status === "stale" ? "STALE" : error || data?.status === "unavailable" ? "OFFLINE" : "LIVE"}
            </span>
            <span className="location-label">
              <Icon name="pin" size={16} /> {data?.location ?? "Lahore"}
            </span>
          </div>
          <div className="aqi-content">
            <div className="gauge" aria-label={`Current AQI ${aqi ?? "unavailable"}`}>
              <svg viewBox="0 0 240 140">
                <path
                  d="M25 120a95 95 0 0 1 190 0"
                  pathLength="100"
                  className="gauge-track"
                />
                <path
                  d="M25 120a95 95 0 0 1 190 0"
                  pathLength="100"
                  className="gauge-value"
                  style={{ strokeDasharray: `${gaugePct} 100` }}
                />
              </svg>
              <div className="gauge-number">
                <span>{aqi ?? (loading ? "…" : "—")}</span>
                <small>US AQI</small>
              </div>
            </div>
            <div className="aqi-copy">
              <p className="section-kicker">Current air quality</p>
              <h2>
                {data?.category ?? (loading ? "Loading…" : "Unavailable")}
              </h2>
              <p>
                {error
                  ? `Unable to reach backend (${error}).`
                  : data?.status === "unavailable" && data?.message
                    ? data.message
                    : getAqiGuidance(aqi)}
              </p>
              <div className="updated">
                <Icon name="clock" size={15} />{" "}
                {data?.recordedAt ? `Updated ${formatRelative(data.recordedAt)}` : loading ? "Fetching latest reading…" : "No timestamp"}
              </div>
            </div>
          </div>
          <div className="aqi-scale">
            <div className={scaleBucket === "good" ? "current" : ""}>
              <span className="scale good" />
              <small>Good</small>
              <b>0–50</b>
            </div>
            <div className={scaleBucket === "moderate" ? "current" : ""}>
              <span className="scale moderate" />
              <small>Moderate</small>
              <b>51–100</b>
            </div>
            <div className={scaleBucket === "sensitive" ? "current" : ""}>
              <span className="scale sensitive" />
              <small>Sensitive</small>
              <b>101–150</b>
            </div>
            <div className={scaleBucket === "unhealthy" ? "current" : ""}>
              <span className="scale unhealthy" />
              <small>Unhealthy</small>
              <b>151–200</b>
            </div>
            <div className={scaleBucket === "hazardous" ? "current" : ""}>
              <span className="scale hazardous" />
              <small>Very unhealthy</small>
              <b>201+</b>
            </div>
          </div>
        </Card>

        <Card className="health-card">
          <div className="card-heading">
            <div className="icon-box amber">
              <Icon name="shield" />
            </div>
            <div>
              <p className="section-kicker">Health guidance</p>
              <h3>Take precautions today</h3>
            </div>
          </div>
          <ul className="guidance-list">
            <li>
              <span>
                <Icon name="check" size={15} />
              </span>
              Keep windows closed during peak hours
            </li>
            <li>
              <span>
                <Icon name="check" size={15} />
              </span>
              Consider a mask for extended outdoor activity
            </li>
            <li>
              <span>
                <Icon name="check" size={15} />
              </span>
              Use indoor air filtration if available
            </li>
          </ul>
          <button className="text-button">
            View full health guidance <Icon name="chevron" size={16} />
          </button>
        </Card>
      </div>

      <div className="metric-grid">
        <Card className="metric-card">
          <div className="metric-icon cyan">
            <Icon name="wind" />
          </div>
          <div>
            <p>PM2.5</p>
            <strong>
              {data?.pm25 != null ? data.pm25.toFixed(1) : "—"} <small>μg/m³</small>
            </strong>
            <span className="delta up">
              <Icon name="arrowUp" size={14} /> Fine particulate matter
            </span>
          </div>
          <MiniTrend points={[34, 31, 38, 36, 44, 41, 48, 52]} color="orange" />
        </Card>
        <Card className="metric-card">
          <div className="metric-icon blue">
            <Icon name="cloud" />
          </div>
          <div>
            <p>PM10</p>
            <strong>
              {data?.pm10 != null ? data.pm10.toFixed(1) : "—"} <small>μg/m³</small>
            </strong>
            <span className="delta up">
              <Icon name="arrowUp" size={14} /> Coarse particulate matter
            </span>
          </div>
          <MiniTrend points={[62, 58, 65, 71, 69, 78, 83, 88]} color="blue" />
        </Card>
        <Card className="metric-card source">
          <div className="metric-icon green">
            <Icon name="database" />
          </div>
          <div>
            <p>Data source</p>
            <strong>{data?.source ?? "Open-Meteo"}</strong>
            <span className="connected">
              <span /> {error ? "Backend unreachable" : "Connected · Live API"}
            </span>
          </div>
        </Card>
        <Card className="metric-card source">
          <div className="metric-icon violet">
            <Icon name="clock" />
          </div>
          <div>
            <p>Last updated</p>
            <strong>{formatTimeOnly(data?.recordedAt)}</strong>
            <span>
              {data?.recordedAt ? `${formatShortDate(data.recordedAt)} · ${data?.stale ? "Stale" : "Live feed"}` : "Waiting for data"}
            </span>
          </div>
        </Card>
      </div>

      {(data?.stale || error) && (
        <div className="stale-banner">
          <div className="warning-symbol">
            <Icon name="warning" />
          </div>
          <div>
            <strong>
              {error ? "Backend connection issue" : `Delayed data from ${data?.location ?? "station"}`}
            </strong>
            <p>
              {error
                ? `Could not load current air quality: ${error}`
                : data?.message ?? `Latest reading was recorded ${formatRelative(data?.recordedAt)}. Click Refresh data to retry.`}
            </p>
          </div>
          <button onClick={refresh}>
            Retry now <Icon name="chevron" size={15} />
          </button>
        </div>
      )}

      <div className="two-column">
        <Card>
          <div className="card-title-row">
            <div>
              <p className="section-kicker">Last 24 hours</p>
              <h3>Air quality movement</h3>
            </div>
            <div className="chart-legend">
              <span className="orange-dot" /> AQI
            </div>
          </div>
          <TrendChart />
        </Card>
        <Card>
          <div className="card-title-row">
            <div>
              <p className="section-kicker">Needs your attention</p>
              <h3>Recent alerts</h3>
            </div>
            <button className="text-button">
              View all <Icon name="chevron" size={15} />
            </button>
          </div>
          <div className="alert-list">
            {alerts.slice(0, 3).map((a) => (
              <div className="alert-item" key={a.id}>
                <div className={`alert-icon ${a.severity}`}>
                  <Icon name="warning" size={18} />
                </div>
                <div className="alert-copy">
                  <strong>{a.location}</strong>
                  <p>{a.detail}</p>
                  <span>{a.time}</span>
                </div>
                <span className={`tiny-status ${a.status.toLowerCase()}`}>
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}

function Areas() {
  const [query, setQuery] = useState("")
  const filtered = locations.filter(
    (l) =>
      l.name.toLowerCase().includes(query.toLowerCase()) ||
      l.area.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <>
      <PageHeader
        eyebrow="Location intelligence"
        title="Area monitoring"
        description="Monitor current conditions and compare air quality across your coverage area."
        actions={
          <button className="btn primary">
            <Icon name="plus" size={18} /> Add comparison
          </button>
        }
      />
      <Card className="toolbar">
        <label className="search-box">
          <Icon name="search" size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search area or location…"
          />
        </label>
        <label className="select-box">
          <Icon name="filter" size={17} />
          <select>
            <option>All status levels</option>
            <option>Good</option>
            <option>Moderate</option>
            <option>Unhealthy</option>
          </select>
          <Icon name="chevron" size={15} />
        </label>
        <span className="result-count">
          {filtered.length} monitored locations
        </span>
      </Card>
      <div className="area-summary">
        <Card>
          <span className="summary-label">Coverage status</span>
          <strong>
            5 <small>areas online</small>
          </strong>
          <span className="connected">
            <span /> 100% operational
          </span>
        </Card>
        <Card>
          <span className="summary-label">Citywide average</span>
          <strong>
            105 <small>AQI</small>
          </strong>
          <StatusPill aqi={105} label="Sensitive" />
        </Card>
        <Card>
          <span className="summary-label">Highest reading</span>
          <strong>
            176 <small>AQI</small>
          </strong>
          <span className="summary-location">Industrial Estate</span>
        </Card>
      </div>
      <div className="comparison-head">
        <div>
          <p className="section-kicker">Live readings</p>
          <h3>Location comparison</h3>
        </div>
        <p>Select any row to view detailed conditions</p>
      </div>
      <div className="location-grid">
        {filtered.map((l, i) => (
          <Card className="location-card" key={l.name}>
            <div className="location-card-head">
              <div className={`location-pin ${statusClass(l.aqi)}`}>
                <Icon name="pin" size={19} />
              </div>
              <div>
                <h3>{l.name}</h3>
                <p>{l.area}</p>
              </div>
              <button className="icon-button">
                <Icon name="more" />
              </button>
            </div>
            <div className="location-aqi">
              <div>
                <span>Current AQI</span>
                <strong>{l.aqi}</strong>
              </div>
              <StatusPill aqi={l.aqi} label={l.status} />
            </div>
            <div className="pollutant-row">
              <div>
                <span>PM2.5</span>
                <strong>{l.pm25}</strong>
                <small> μg/m³</small>
              </div>
              <div>
                <span>PM10</span>
                <strong>{l.pm10}</strong>
                <small> μg/m³</small>
              </div>
              <MiniTrend
                points={[
                  35 + i * 3,
                  32 + i * 2,
                  39 + i * 4,
                  43 + i * 4,
                  42 + i * 5,
                  50 + i * 5,
                ]}
                color={l.aqi > 100 ? "orange" : "teal"}
              />
            </div>
            <div className="location-footer">
              <span>
                <Icon name="clock" size={14} /> Updated {l.updated}
              </span>
              <span className={l.trend > 0 ? "trend-up" : "trend-down"}>
                <Icon name={l.trend > 0 ? "arrowUp" : "arrowDown"} size={14} />
                {Math.abs(l.trend)} AQI
              </span>
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}

function Alerts() {
  const [enabled, setEnabled] = useState(true)
  const [threshold, setThreshold] = useState(120)
  const [saved, setSaved] = useState(false)
  return (
    <>
      <PageHeader
        eyebrow="Public safety center"
        title="Smog alerts"
        description="Review air-quality events and set the conditions that matter to you."
        actions={
          <button className="btn secondary">
            <Icon name="download" size={17} /> Export history
          </button>
        }
      />
      <div className="alert-stats">
        <Card>
          <div className="stat-icon red">
            <Icon name="bell" />
          </div>
          <div>
            <span>Active alerts</span>
            <strong>2</strong>
            <small>Requires attention</small>
          </div>
        </Card>
        <Card>
          <div className="stat-icon amber">
            <Icon name="activity" />
          </div>
          <div>
            <span>Events this week</span>
            <strong>7</strong>
            <small>2 fewer than last week</small>
          </div>
        </Card>
        <Card>
          <div className="stat-icon green">
            <Icon name="check" />
          </div>
          <div>
            <span>Resolved</span>
            <strong>18</strong>
            <small>In the last 30 days</small>
          </div>
        </Card>
      </div>
      <div className="alerts-layout">
        <Card className="alerts-table-card">
          <div className="card-title-row">
            <div>
              <p className="section-kicker">Event log</p>
              <h3>Alert activity</h3>
            </div>
            <div className="segmented">
              <button className="active">All</button>
              <button>Active</button>
              <button>Resolved</button>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Location & event</th>
                  <th>Threshold</th>
                  <th>Triggered</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div className="table-event">
                        <span className={`alert-icon ${a.severity}`}>
                          <Icon name="warning" size={17} />
                        </span>
                        <div>
                          <strong>{a.location}</strong>
                          <small>
                            {a.detail} · {a.id}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>{a.threshold}</td>
                    <td>{a.time}</td>
                    <td>
                      <span className={`tiny-status ${a.status.toLowerCase()}`}>
                        {a.status}
                      </span>
                    </td>
                    <td>
                      <button className="icon-button">
                        <Icon name="more" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card className="config-card">
          <div className="card-heading">
            <div className="icon-box teal">
              <Icon name="sliders" />
            </div>
            <div>
              <p className="section-kicker">My preferences</p>
              <h3>Alert configuration</h3>
            </div>
          </div>
          <p className="config-intro">
            Get an in-app notification when air quality exceeds your preferred
            level.
          </p>
          <label className="field">
            <span>Monitored location</span>
            <div className="select-box wide">
              <Icon name="pin" size={17} />
              <select>
                <option>Central District</option>
                <option>North Campus</option>
                <option>All monitored areas</option>
              </select>
              <Icon name="chevron" size={15} />
            </div>
          </label>
          <label className="field">
            <span>AQI alert threshold</span>
            <div className="threshold-input">
              <input
                type="number"
                value={threshold}
                min="51"
                max="300"
                onChange={(e) => setThreshold(Number(e.target.value))}
              />
              <span>AQI</span>
            </div>
          </label>
          <div className="threshold-scale">
            <div className="threshold-track">
              <span
                style={{
                  left: `${Math.min(100, Math.max(0, (threshold - 50) / 2.5))}%`,
                }}
              />
            </div>
            <div>
              <span>50</span>
              <span>150</span>
              <span>300</span>
            </div>
          </div>
          <div className="toggle-row">
            <div>
              <strong>In-app alerts</strong>
              <p>Show notifications in this dashboard</p>
            </div>
            <button
              className={`toggle ${enabled ? "on" : ""}`}
              onClick={() => setEnabled(!enabled)}
              aria-label="Toggle alerts"
            >
              <span />
            </button>
          </div>
          <button
            className="btn primary full"
            onClick={() => {
              setSaved(true)
              setTimeout(() => setSaved(false), 2200)
            }}
          >
            <Icon name={saved ? "check" : "shield"} size={18} />
            {saved ? "Preferences saved" : "Save preferences"}
          </button>
          <p className="privacy-note">
            <Icon name="info" size={14} /> Alerts are delivered in-app only.
          </p>
        </Card>
      </div>
    </>
  )
}

function Trends() {
  const [series, setSeries] = useState<"aqi" | "pollutants">("aqi")
  return (
    <>
      <PageHeader
        eyebrow="Historical intelligence"
        title="Air quality trends"
        description="Explore patterns, compare pollutants and understand how conditions change over time."
        actions={
          <button className="btn secondary">
            <Icon name="download" size={17} /> Download CSV
          </button>
        }
      />
      <Card className="trend-filters">
        <label className="field compact">
          <span>Location</span>
          <div className="select-box wide">
            <Icon name="pin" size={17} />
            <select>
              <option>Central District</option>
              <option>North Campus</option>
              <option>Industrial Estate</option>
            </select>
            <Icon name="chevron" size={15} />
          </div>
        </label>
        <label className="field compact">
          <span>Date range</span>
          <div className="select-box wide">
            <Icon name="clock" size={17} />
            <select>
              <option>Last 24 hours</option>
              <option>Last 7 days</option>
              <option>Last 30 days</option>
            </select>
            <Icon name="chevron" size={15} />
          </div>
        </label>
        <button className="btn primary">Apply filters</button>
      </Card>
      <div className="trend-stats">
        <Card>
          <span>Average AQI</span>
          <strong>108</strong>
          <small className="delta up">
            <Icon name="arrowUp" size={14} /> 6.8% from previous period
          </small>
        </Card>
        <Card>
          <span>Highest reading</span>
          <strong>
            147 <small>AQI</small>
          </strong>
          <small>Today at 9:00 PM</small>
        </Card>
        <Card>
          <span>Lowest reading</span>
          <strong>
            76 <small>AQI</small>
          </strong>
          <small>Today at 2:00 AM</small>
        </Card>
        <Card>
          <span>Dominant pollutant</span>
          <strong>PM2.5</strong>
          <small>Average 41.2 μg/m³</small>
        </Card>
      </div>
      <Card className="large-chart-card">
        <div className="card-title-row">
          <div>
            <p className="section-kicker">Central District · Last 24 hours</p>
            <h3>
              {series === "aqi" ? "AQI over time" : "Pollutant concentration"}
            </h3>
          </div>
          <div className="segmented">
            <button
              className={series === "aqi" ? "active" : ""}
              onClick={() => setSeries("aqi")}
            >
              AQI
            </button>
            <button
              className={series === "pollutants" ? "active" : ""}
              onClick={() => setSeries("pollutants")}
            >
              PM2.5 & PM10
            </button>
          </div>
        </div>
        <div className="chart-meta">
          <span className={series === "aqi" ? "orange-dot" : "teal-dot"} />
          {series === "aqi" ? "AQI index" : "PM2.5 μg/m³"}
          {series === "pollutants" && (
            <>
              <span className="blue-dot" />
              PM10 μg/m³
            </>
          )}
        </div>
        <TrendChart series={series} />
        <div className="chart-insight">
          <div className="icon-box amber">
            <Icon name="activity" />
          </div>
          <div>
            <strong>Notable change detected</strong>
            <p>
              AQI increased by 31% between 2:00 PM and 8:00 PM, likely due to
              evening traffic and low wind speed.
            </p>
          </div>
        </div>
      </Card>
    </>
  )
}

function Admin() {
  const [managed, setManaged] = useState(locations.slice(0, 4))
  const [showAdd, setShowAdd] = useState(false)
  const remove = (name: string) =>
    setManaged((current) => current.filter((l) => l.name !== name))
  const add = () => {
    if (!managed.some((l) => l.name === "East Residential"))
      setManaged([...managed, locations[4]])
    setShowAdd(false)
  }
  return (
    <>
      <PageHeader
        eyebrow="System administration"
        title="Monitoring & rules"
        description="Manage coverage locations, data connections and system-wide alert thresholds."
        actions={
          <button className="btn primary" onClick={() => setShowAdd(!showAdd)}>
            <Icon name={showAdd ? "close" : "plus"} size={18} />
            {showAdd ? "Cancel" : "Add location"}
          </button>
        }
      />
      {showAdd && (
        <Card className="add-location-panel">
          <div>
            <p className="section-kicker">New monitoring location</p>
            <h3>Add location to network</h3>
          </div>
          <label className="field">
            <span>Available location</span>
            <div className="select-box wide">
              <Icon name="pin" size={17} />
              <select>
                <option>East Residential · East Borough</option>
              </select>
              <Icon name="chevron" size={15} />
            </div>
          </label>
          <button className="btn primary" onClick={add}>
            Add to network
          </button>
        </Card>
      )}
      <div className="admin-overview">
        <Card>
          <div className="admin-icon">
            <Icon name="pin" />
          </div>
          <div>
            <span>Monitored locations</span>
            <strong>{managed.length}</strong>
            <small>{managed.length} active · 0 paused</small>
          </div>
        </Card>
        <Card>
          <div className="admin-icon">
            <Icon name="database" />
          </div>
          <div>
            <span>Data network</span>
            <strong>Healthy</strong>
            <small className="connected">
              <span /> All services operational
            </small>
          </div>
        </Card>
        <Card>
          <div className="admin-icon">
            <Icon name="sliders" />
          </div>
          <div>
            <span>Active rules</span>
            <strong>6</strong>
            <small>Across {managed.length} locations</small>
          </div>
        </Card>
      </div>
      <div className="admin-grid">
        <Card className="management-card">
          <div className="card-title-row">
            <div>
              <p className="section-kicker">Coverage network</p>
              <h3>Monitored locations</h3>
            </div>
            <button className="text-button">
              <Icon name="refresh" size={15} /> Sync all
            </button>
          </div>
          <div className="management-list">
            {managed.map((l) => (
              <div className="management-item" key={l.name}>
                <div className="location-pin good">
                  <Icon name="pin" size={18} />
                </div>
                <div className="management-name">
                  <strong>{l.name}</strong>
                  <span>{l.area} · City AQ Network</span>
                </div>
                <span className="connected">
                  <span /> Active
                </span>
                <span className="last-sync">Synced {l.updated}</span>
                <button
                  className="icon-button danger"
                  onClick={() => remove(l.name)}
                  aria-label={`Remove ${l.name}`}
                >
                  <Icon name="trash" size={17} />
                </button>
              </div>
            ))}
          </div>
        </Card>
        <Card className="rules-card">
          <div className="card-title-row">
            <div>
              <p className="section-kicker">System defaults</p>
              <h3>Alert rules</h3>
            </div>
            <button className="icon-button">
              <Icon name="settings" size={18} />
            </button>
          </div>
          <div className="rule-list">
            <div className="rule-item">
              <div className="rule-color amber" />
              <div>
                <strong>Sensitive group advisory</strong>
                <span>When AQI is greater than 100</span>
              </div>
              <span className="tiny-status active">Enabled</span>
            </div>
            <div className="rule-item">
              <div className="rule-color red" />
              <div>
                <strong>Unhealthy air warning</strong>
                <span>When AQI is greater than 150</span>
              </div>
              <span className="tiny-status active">Enabled</span>
            </div>
            <div className="rule-item">
              <div className="rule-color violet" />
              <div>
                <strong>PM2.5 concentration</strong>
                <span>When PM2.5 exceeds 45 μg/m³</span>
              </div>
              <span className="tiny-status active">Enabled</span>
            </div>
            <div className="rule-item">
              <div className="rule-color gray" />
              <div>
                <strong>Stale data notification</strong>
                <span>No update for more than 15 minutes</span>
              </div>
              <span className="tiny-status active">Enabled</span>
            </div>
          </div>
          <button className="btn secondary full">
            <Icon name="plus" size={17} /> Create new rule
          </button>
        </Card>
      </div>
    </>
  )
}

export default function App() {
  const [page, setPage] = useState<Page>("dashboard")
  const [menuOpen, setMenuOpen] = useState(false)
  const [backendStatus, setBackendStatus] = useState<string>("Connecting to API...")
  const [backendConnected, setBackendConnected] = useState<boolean | null>(null)

  useEffect(() => {
    fetch("/api/test")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.text()
      })
      .then((data) => {
        setBackendStatus(data)
        setBackendConnected(true)
      })
      .catch((err) => {
        setBackendStatus("Backend offline (/api/test)")
        setBackendConnected(false)
      })
  }, [])

  const title = useMemo(
    () => navItems.find((n) => n.id === page)?.label,
    [page],
  )
  const navigate = (id: Page) => {
    setPage(id)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }
  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Icon name="wind" size={23} />
          </div>
          <div>
            <strong>AERIS</strong>
            <span>Air Intelligence</span>
          </div>
          <button className="mobile-close" onClick={() => setMenuOpen(false)}>
            <Icon name="close" />
          </button>
        </div>
        <nav>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? "active" : ""}
              onClick={() => navigate(item.id)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.id === "alerts" && <b>2</b>}
            </button>
          ))}
        </nav>
        <div className="system-card">
          <div className="system-icon">
            <Icon name="activity" size={18} />
          </div>
          <div>
            <strong>System operational</strong>
            <span>24 stations connected</span>
          </div>
        </div>
        <div className="system-card" style={{ marginTop: "10px" }}>
          <div
            className="system-icon"
            style={{
              backgroundColor: backendConnected ? "rgba(26,177,162,.14)" : "rgba(239,68,68,.14)",
              color: backendConnected ? "#42c6b8" : "#f87171"
            }}
          >
            <Icon name={backendConnected ? "database" : "warning"} size={18} />
          </div>
          <div>
            <strong>Backend API</strong>
            <span style={{ color: backendConnected ? "#42c6b8" : "#fca5a5" }}>
              {backendStatus}
            </span>
          </div>
        </div>
        <div className="user-card">
          <div className="avatar">AK</div>
          <div>
            <strong>Alex Kim</strong>
            <span>Administrator</span>
          </div>
          <button>
            <Icon name="more" />
          </button>
        </div>
      </aside>
      {menuOpen && (
        <button
          className="overlay"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <div className="main-shell">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(true)}>
            <Icon name="menu" />
          </button>
          <span className="mobile-title">{title}</span>
          <div className="topbar-right">
            <div className="data-live">
              <span /> Data live
            </div>
            <button className="top-icon">
              <Icon name="search" size={19} />
            </button>
            <button className="top-icon notification">
              <Icon name="bell" size={19} />
              <span />
            </button>
            <div className="date">
              <strong>
                {new Date().toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" })}
              </strong>
              <span>
                {new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} local time
              </span>
            </div>
          </div>
        </header>
        <main>
          {page === "dashboard" && <Dashboard />}
          {page === "areas" && <Areas />}
          {page === "alerts" && <Alerts />}
          {page === "trends" && <Trends />}
          {page === "admin" && <Admin />}
        </main>
      </div>
    </div>
  )
}
