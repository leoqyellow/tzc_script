import { ACTIVITY_LIMIT, API_BASE, USER_LIMIT, WIDGET_TOKEN } from "./config"

export type WidgetStats = {
  total_visits: number
  today_visits?: number
  today_success: number
  today_executions: number
  recent_users?: Array<{ mask: string; time: string }>
}

export type WidgetUser = {
  user_key: string
  avatar_url?: string
  name: string
  last_status: string
  last_run_time: string
  fail_count: number
  exec_count: number
  success_count: number
  ip: string
  ua: string
  schedule?: {
    enabled: boolean
    start_time: string
    end_time: string
    next_run_at: string
    last_run_at: string
    last_status: string
  }
  cookie?: {
    status: string
    saved_at: string
    refreshed_at: string
    message: string
  }
}

export type WidgetExecution = {
  user_key: string
  name: string
  status: string
  message: string
  run_time: string
  ip: string
  ua: string
}

export type WidgetVisit = {
  ip: string
  ua: string
  created_at: string
}

export type WidgetTrend = {
  range: string
  labels: string[]
  visits: number[]
  executions: number[]
  success: number[]
  android?: number[]
  ios?: number[]
  web?: number[]
}

export type WidgetDashboardResponse = {
  status: "success" | "error"
  generated_at?: string
  stats?: WidgetStats
  trend_24h?: WidgetTrend
  users?: WidgetUser[]
  recent_executions?: WidgetExecution[]
  recent_visits?: WidgetVisit[]
  message?: string
}

export function statusLabel(value?: string) {
  if (value === "Success") return "成功"
  if (value === "Fail") return "失败"
  if (value === "Ready") return "就绪"
  if (value === "Skipped") return "跳过"
  return "未知"
}

export function shortTime(value?: string) {
  const text = String(value || "")
  if (!text) return "暂无"
  return text.length >= 16 ? text.slice(5, 16) : text
}

export function successRate(user?: WidgetUser) {
  if (!user || !user.exec_count) return 0
  return Math.round((user.success_count / user.exec_count) * 100)
}

export function scheduledUsers(users: WidgetUser[]) {
  return users.filter((user) => Number(user.schedule?.enabled) > 0)
}

export function failedUsers(users: WidgetUser[]) {
  return users.filter((user) => user.last_status === "Fail")
}

export function warningUsers(users: WidgetUser[]) {
  return users.filter((user) => user.last_status !== "Success" && user.last_status !== "Ready")
}

export function attentionUsers(users: WidgetUser[]) {
  const picked = users.filter((user) => user.last_status === "Fail" || user.fail_count > 0)
  return picked.length ? picked : warningUsers(users)
}

export function dashboardMood(data?: WidgetDashboardResponse | null) {
  if (!data || data.status !== "success") return { title: "离线", level: "danger", hint: "无法读取后台数据" }
  const users = data.users || []
  const failed = failedUsers(users).length
  const scheduled = scheduledUsers(users).length
  const executions = data.stats?.today_executions || 0
  if (failed > 0) return { title: "留意", level: "danger", hint: `${failed} 个账号需要查看` }
  if (scheduled > 0) return { title: "待完成", level: "warn", hint: `${scheduled} 个账号已安排稍后完成` }
  if (executions > 0) return { title: "稳定", level: "ok", hint: "今日已有执行记录" }
  return { title: "安静", level: "idle", hint: "今晚还没有动作" }
}

export function nextScheduleText(users: WidgetUser[]) {
  const times = scheduledUsers(users)
    .map((user) => user.schedule?.start_time || "")
    .filter(Boolean)
    .sort()
  if (!times.length) return "暂无稍后安排"
  return `${times[0]} 开始`
}

export function buildDashboardUrl() {
  const base = API_BASE.replace(/\/+$/, "")
  const params = [
    `limit=${encodeURIComponent(String(USER_LIMIT))}`,
    `activity_limit=${encodeURIComponent(String(ACTIVITY_LIMIT))}`,
  ]
  return `${base}/api/widget/dashboard?${params.join("&")}`
}

export async function loadWidgetDashboard(): Promise<WidgetDashboardResponse> {
  try {
    const res = await fetch(buildDashboardUrl(), {
      headers: WIDGET_TOKEN ? { Authorization: `Bearer ${WIDGET_TOKEN}` } : {},
    })
    const body = await res.json()
    if (!res.ok) {
      return { status: "error", message: body?.message || `HTTP ${res.status}` }
    }
    return body
  } catch (error) {
    return {
      status: "error",
      message: "网络请求失败，请检查 API_BASE 或证书配置",
    }
  }
}
