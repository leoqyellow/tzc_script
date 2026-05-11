import { HStack, Image, modifiers, Spacer, Text, VStack, Widget } from "scripting"

import {
  dashboardMood,
  loadWidgetDashboard,
  shortTime,
  WidgetDashboardResponse,
  WidgetTrend,
} from "./api"

function tone(value?: string) {
  if (value === "Success" || value === "ok") return "#1DB954"
  if (value === "Ready" || value === "warn") return "#FF9F0A"
  if (value === "Fail" || value === "danger") return "#FF453A"
  return "#8E8E93"
}

function moodIcon(level?: string) {
  if (level === "ok") return "checkmark.seal.fill"
  if (level === "warn") return "clock.badge.exclamationmark.fill"
  if (level === "danger") return "exclamationmark.triangle.fill"
  return "moon.stars.fill"
}

function pillBg(color: string) {
  if (color === "#1DB954") return "#E8F8EF"
  if (color === "#FF9F0A") return "#FFF4E0"
  if (color === "#FF453A") return "#FFE9E7"
  if (color === "#0A84FF") return "#E6F2FF"
  return "#EEF0FF"
}

function Pill({ text, color }: { text: string; color: string }) {
  return (
    <Text
      font={11}
      fontWeight="semibold"
      foregroundStyle={color as any}
      padding={{ horizontal: 7, vertical: 3 }}
      background={pillBg(color) as any}
      modifiers={modifiers().clipShape("capsule")}
    >
      {text}
    </Text>
  )
}

function ErrorWidget({ data }: { data: WidgetDashboardResponse }) {
  return (
    <VStack alignment="leading" spacing={8} padding={14} background="#1C1C28" frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "topLeading" }}>
      <Text font={13} fontWeight="semibold" foregroundStyle="#8E8EFF">TZC</Text>
      <Text font={22} fontWeight="black" foregroundStyle="#FFFFFF">连接失败</Text>
      <Text font={12} foregroundStyle="#D8DCE8">{data.message || "请检查配置"}</Text>
    </VStack>
  )
}

function SignalText({ level }: { level: string }) {
  const color = tone(level)
  const text = level === "ok" ? "稳定" : level === "warn" ? "待完成" : level === "danger" ? "需留意" : "安静"
  return <Pill text={text} color={color} />
}

function sum(values?: number[]) {
  return (values || []).reduce((total, item) => total + Number(item || 0), 0)
}

function spark(values?: number[], points = 12) {
  const source = (values || []).slice(-points)
  if (!source.length) return "暂无趋势"
  const max = Math.max(1, ...source)
  const blocks = "▁▂▃▄▅▆▇█"
  return source.map((value) => blocks[Math.min(blocks.length - 1, Math.round((Number(value || 0) / max) * (blocks.length - 1)))]).join("")
}

function Metric({ title, value, color }: { title: string; value: number; color: string }) {
  return (
    <VStack alignment="leading" spacing={2} frame={{ maxWidth: "infinity", alignment: "leading" }}>
      <Text font={10} foregroundStyle="#B6BED3">{title}</Text>
      <Text font={22} fontWeight="black" foregroundStyle={color as any}>{value}</Text>
    </VStack>
  )
}

function TrendLine({ title, values, color }: { title: string; values?: number[]; color: string }) {
  return (
    <HStack spacing={7}>
      <Text font={10} foregroundStyle="#B6BED3" frame={{ width: 28, alignment: "leading" }}>{title}</Text>
      <Text font={13} fontWeight="bold" foregroundStyle={color as any}>{spark(values)}</Text>
    </HStack>
  )
}

function TrendBlock({ trend }: { trend?: WidgetTrend }) {
  return (
    <VStack alignment="leading" spacing={4}>
      <TrendLine title="访问" values={trend?.visits} color="#64D2FF" />
      <TrendLine title="执行" values={trend?.executions} color="#FF9F0A" />
      <TrendLine title="成功" values={trend?.success} color="#1DB954" />
    </VStack>
  )
}

function SmallSignalWidget({ data }: { data: WidgetDashboardResponse }) {
  const mood = dashboardMood(data)
  const stats = data.stats
  const color = tone(mood.level)
  const trend = data.trend_24h
  return (
    <VStack alignment="leading" spacing={8} padding={14} background="#1C1C28" frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "topLeading" }}>
      <HStack>
        <Text font={12} fontWeight="bold" foregroundStyle="#8E8EFF">TZC</Text>
        <Spacer />
        <Image systemName={moodIcon(mood.level)} foregroundStyle={color as any} frame={{ width: 20, height: 20 }} />
      </HStack>
      <Text font={24} fontWeight="black" foregroundStyle="#FFFFFF">{stats?.today_visits ?? stats?.total_visits ?? 0}</Text>
      <Text font={11} foregroundStyle="#D8DCE8">今日访问</Text>
      <Text font={12} fontWeight="bold" foregroundStyle="#64D2FF">{spark(trend?.visits, 8)}</Text>
      <Spacer />
      <Pill text={`执行 ${stats?.today_executions || 0} · 成功 ${stats?.today_success || 0}`} color={color} />
    </VStack>
  )
}

function MediumStatsWidget({ data }: { data: WidgetDashboardResponse }) {
  const stats = data.stats
  const trend = data.trend_24h
  return (
    <VStack alignment="leading" spacing={10} padding={14} background="#F6F8FF" frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "topLeading" }}>
      <HStack>
        <VStack alignment="leading" spacing={2}>
          <Text font={18} fontWeight="black" foregroundStyle="#111827">运行概览</Text>
          <Text font={11} foregroundStyle="#7A8499">刷新 {shortTime(data.generated_at)}</Text>
        </VStack>
        <Spacer />
        <Pill text="近24小时" color="#0A84FF" />
      </HStack>
      <HStack spacing={10}>
        <Metric title="访问" value={stats?.today_visits ?? sum(trend?.visits)} color="#0A84FF" />
        <Metric title="执行" value={stats?.today_executions || 0} color="#FF9F0A" />
        <Metric title="成功" value={stats?.today_success || 0} color="#1DB954" />
      </HStack>
      <TrendBlock trend={trend} />
    </VStack>
  )
}

function LargeOpsWidget({ data }: { data: WidgetDashboardResponse }) {
  const mood = dashboardMood(data)
  const stats = data.stats
  const trend = data.trend_24h
  const color = tone(mood.level)
  return (
    <VStack alignment="leading" spacing={10} padding={14} background="#1C1C28" frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "topLeading" }}>
      <HStack>
        <VStack alignment="leading" spacing={2}>
          <Text font={20} fontWeight="black" foregroundStyle="#FFFFFF">TZC 数据台</Text>
          <Text font={11} foregroundStyle="#B6BED3">刷新 {shortTime(data.generated_at)}</Text>
        </VStack>
        <Spacer />
        <SignalText level={mood.level} />
      </HStack>
      <HStack spacing={12}>
        <Metric title="访问" value={stats?.today_visits ?? sum(trend?.visits)} color="#64D2FF" />
        <Metric title="执行" value={stats?.today_executions || 0} color="#FF9F0A" />
        <Metric title="成功" value={stats?.today_success || 0} color="#1DB954" />
      </HStack>
      <TrendBlock trend={trend} />
      <HStack spacing={8}>
        <Image systemName={moodIcon(mood.level)} foregroundStyle={color as any} frame={{ width: 20, height: 20 }} />
        <Text font={12} foregroundStyle="#D8DCE8">{mood.hint}</Text>
      </HStack>
    </VStack>
  )
}

function DashboardWidget({ data }: { data: WidgetDashboardResponse }) {
  if (data.status !== "success") return <ErrorWidget data={data} />
  const family = String(Widget.family || "").toLowerCase()
  if (family.includes("large")) return <LargeOpsWidget data={data} />
  if (family.includes("medium")) return <MediumStatsWidget data={data} />
  return <SmallSignalWidget data={data} />
}

async function run() {
  const data = await loadWidgetDashboard()
  Widget.present(<DashboardWidget data={data} />)
}

run()
