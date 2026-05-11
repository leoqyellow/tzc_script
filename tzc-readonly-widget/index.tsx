import {
  Button,
  HStack,
  Image,
  List,
  Navigation,
  NavigationLink,
  NavigationStack,
  modifiers,
  ProgressView,
  Script,
  Section,
  Spacer,
  Text,
  VStack,
  Widget,
  useEffect,
  useState,
} from "scripting"

import {
  attentionUsers,
  dashboardMood,
  failedUsers,
  loadWidgetDashboard,
  nextScheduleText,
  scheduledUsers,
  shortTime,
  statusLabel,
  successRate,
  WidgetDashboardResponse,
  WidgetExecution,
  WidgetTrend,
  WidgetUser,
  WidgetVisit,
  warningUsers,
} from "./api"

function statusTone(value?: string) {
  if (value === "Success" || value === "ok") return "#1DB954"
  if (value === "Ready" || value === "warn") return "#FF9F0A"
  if (value === "Fail" || value === "danger") return "#FF3B30"
  return "#8E8E93"
}

function moodIcon(level?: string) {
  if (level === "ok") return "checkmark.seal.fill"
  if (level === "warn") return "clock.badge.exclamationmark.fill"
  if (level === "danger") return "exclamationmark.triangle.fill"
  return "moon.stars.fill"
}

function tintBg(color: string) {
  if (color === "#1DB954") return "#E8F8EF"
  if (color === "#FF9F0A") return "#FFF4E0"
  if (color === "#FF3B30") return "#FFE9E7"
  if (color === "#64D2FF") return "#E6F7FF"
  if (color === "#8E8EFF") return "#EEEEFF"
  return "#EEF0FF"
}

function Badge({ text, color = "#5E5CE6" }: { text: string; color?: string }) {
  return (
    <Text
      font={12}
      fontWeight="semibold"
      foregroundStyle={color as any}
      padding={{ horizontal: 8, vertical: 4 }}
      background={tintBg(color) as any}
      modifiers={modifiers().clipShape("capsule")}
    >
      {text}
    </Text>
  )
}

function MetricCard({ title, value, hint, color }: { title: string; value: string | number; hint: string; color: string }) {
  return (
    <VStack
      alignment="leading"
      spacing={4}
      padding={12}
      frame={{ maxWidth: "infinity", alignment: "leading" }}
      modifiers={modifiers().background("#FFFFFF").clipShape({ type: "rect", cornerRadius: 18 }).shadow({ color: "rgba(30,40,80,0.08)", radius: 10, y: 4 })}
    >
      <Text font={12} foregroundStyle="#7A8499">{title}</Text>
      <Text font={24} fontWeight="bold" foregroundStyle={color as any}>{value}</Text>
      <Text font={11} foregroundStyle="#99A1B3">{hint}</Text>
    </VStack>
  )
}

function UserAvatar({ user }: { user: WidgetUser }) {
  const initial = (user.name || user.user_key || "?").slice(0, 1)
  if (!user.avatar_url) {
    return (
      <Text
        font={18}
        fontWeight="bold"
        foregroundStyle="#FFFFFF"
        frame={{ width: 46, height: 46 }}
        modifiers={modifiers().background("#5E5CE6").clipShape({ type: "rect", cornerRadius: 14 })}
      >
        {initial}
      </Text>
    )
  }
  return (
    <Image
      imageUrl={user.avatar_url}
      resizable
      scaleToFill
      frame={{ width: 46, height: 46 }}
      modifiers={modifiers().clipShape({ type: "rect", cornerRadius: 14 })}
      placeholder={<Text>{initial}</Text>}
    />
  )
}

function UserRow({ user }: { user: WidgetUser }) {
  const schedule = user.schedule?.enabled
    ? `${user.schedule.start_time || "-"}-${user.schedule.end_time || "-"}`
    : "未安排"
  const color = statusTone(user.last_status)
  return (
    <HStack spacing={12} padding={{ vertical: 6 }}>
      <UserAvatar user={user} />
      <VStack alignment="leading" spacing={5} frame={{ maxWidth: "infinity", alignment: "leading" }}>
        <HStack>
          <Text font={16} fontWeight="semibold">{user.name || user.user_key}</Text>
          <Spacer />
          <Badge text={statusLabel(user.last_status)} color={color} />
        </HStack>
        <Text font={13} foregroundStyle="#687083">
          执行 {user.exec_count} · 成功 {user.success_count} · 失败 {user.fail_count} · 成功率 {successRate(user)}%
        </Text>
        <Text font={12} foregroundStyle="#9AA3B7">最近 {shortTime(user.last_run_time)} · {schedule}</Text>
      </VStack>
    </HStack>
  )
}

function ExecutionRow({ item }: { item: WidgetExecution }) {
  const color = statusTone(item.status)
  return (
    <VStack alignment="leading" spacing={6} padding={{ vertical: 6 }}>
      <HStack>
        <Text font={15} fontWeight="semibold">{item.name || item.user_key}</Text>
        <Spacer />
        <Badge text={statusLabel(item.status)} color={color} />
      </HStack>
      <Text font={12} foregroundStyle="#8E96A8">{shortTime(item.run_time)}</Text>
      <Text font={13} foregroundStyle="#4B5365">{item.message || "暂无日志内容"}</Text>
    </VStack>
  )
}

function VisitRow({ item }: { item: WidgetVisit }) {
  return (
    <VStack alignment="leading" spacing={5} padding={{ vertical: 6 }}>
      <HStack>
        <Text font={15} fontWeight="semibold">{item.ip || "unknown ip"}</Text>
        <Spacer />
        <Text font={12} foregroundStyle="#8E96A8">{shortTime(item.created_at)}</Text>
      </HStack>
      <Text font={12} foregroundStyle="#687083">{item.ua || "unknown ua"}</Text>
    </VStack>
  )
}

function previewOptions() {
  const options: Record<string, string> = {
    默认: JSON.stringify({ mode: "overview" }),
  }
  return { options, default: "默认" }
}

function AccountsPage({ users }: { users: WidgetUser[] }) {
  return (
    <List navigationTitle="账号状态" listStyle="insetGroup" scrollContentBackground="hidden" background="#F4F7FB">
      <Section header={<Text>账号健康度</Text>}>
        {users.length === 0 ? <Text foregroundStyle="#8E96A8">暂无账号数据</Text> : users.map((user, index) => <UserRow key={index} user={user} />)}
      </Section>
    </List>
  )
}

function ExecutionsPage({ executions }: { executions: WidgetExecution[] }) {
  return (
    <List navigationTitle="签到记录" listStyle="insetGroup" scrollContentBackground="hidden" background="#F4F7FB">
      <Section header={<Text>最近动作</Text>}>
        {executions.length === 0 ? <Text foregroundStyle="#8E96A8">暂无签到记录</Text> : executions.map((item, index) => <ExecutionRow key={index} item={item} />)}
      </Section>
    </List>
  )
}

function VisitsPage({ visits }: { visits: WidgetVisit[] }) {
  return (
    <List navigationTitle="访问记录" listStyle="insetGroup" scrollContentBackground="hidden" background="#F4F7FB">
      <Section header={<Text>最近访问</Text>}>
        {visits.length === 0 ? <Text foregroundStyle="#8E96A8">暂无访问记录</Text> : visits.map((item, index) => <VisitRow key={index} item={item} />)}
      </Section>
    </List>
  )
}

function trendBar(value: number, max: number) {
  const width = max <= 0 ? 0 : Math.max(1, Math.round((value / max) * 12))
  return "━━━━━━━━━━━━".slice(0, width)
}

function TrendPage({ trend }: { trend?: WidgetTrend }) {
  const labels = trend?.labels || []
  const visits = trend?.visits || []
  const executions = trend?.executions || []
  const success = trend?.success || []
  const maxValue = Math.max(1, ...visits, ...executions, ...success)
  return (
    <List navigationTitle="24小时曲线" listStyle="insetGroup" scrollContentBackground="hidden" background="#F4F7FB">
      <Section header={<Text>访问 / 执行 / 成功</Text>}>
        {labels.length === 0 ? (
          <Text foregroundStyle="#8E96A8">暂无趋势数据</Text>
        ) : (
          labels.map((label, index) => (
            <VStack key={index} alignment="leading" spacing={4} padding={{ vertical: 5 }}>
              <Text font={13} fontWeight="semibold">{label}</Text>
              <Text font={12} foregroundStyle="#0A84FF">访 {visits[index] || 0} {trendBar(visits[index] || 0, maxValue)}</Text>
              <Text font={12} foregroundStyle="#FF9F0A">执 {executions[index] || 0} {trendBar(executions[index] || 0, maxValue)}</Text>
              <Text font={12} foregroundStyle="#1DB954">成 {success[index] || 0} {trendBar(success[index] || 0, maxValue)}</Text>
            </VStack>
          ))
        )}
      </Section>
    </List>
  )
}

function AttentionPage({ users }: { users: WidgetUser[] }) {
  const attention = attentionUsers(users)
  return (
    <List navigationTitle="需要关注" listStyle="insetGroup" scrollContentBackground="hidden" background="#F4F7FB">
      <Section header={<Text>优先处理</Text>}>
        {attention.length === 0 ? <Text foregroundStyle="#8E96A8">当前没有需要关注的账号</Text> : attention.map((user, index) => <UserRow key={index} user={user} />)}
      </Section>
    </List>
  )
}

function PreviewPage({ previewWidget }: { previewWidget: (family: "systemSmall" | "systemMedium" | "systemLarge") => void }) {
  return (
    <List navigationTitle="组件预览" listStyle="insetGroup" scrollContentBackground="hidden" background="#F4F7FB">
      <Section header={<Text>展示策略</Text>}>
        <Text>小组件：今日访问和访问趋势，一眼看流量。</Text>
        <Text>中组件：访问、执行、成功三项核心指标。</Text>
        <Text>大组件：趋势、指标和状态提示一起展示。</Text>
      </Section>
      <Section header={<Text>快速预览</Text>}>
        <Button title="预览小组件" action={() => previewWidget("systemSmall")} />
        <Button title="预览中组件" action={() => previewWidget("systemMedium")} />
        <Button title="预览大组件" action={() => previewWidget("systemLarge")} />
      </Section>
    </List>
  )
}

function ActionLink({ title, subtitle, icon, color, destination }: { title: string; subtitle: string; icon: string; color: string; destination: any }) {
  return (
    <NavigationLink destination={destination}>
      <HStack spacing={12} padding={{ vertical: 6 }}>
        <Image systemName={icon} foregroundStyle={color as any} frame={{ width: 28, height: 28 }} />
        <VStack alignment="leading" spacing={3}>
          <Text font={15} fontWeight="semibold">{title}</Text>
          <Text font={12} foregroundStyle="#8E96A8">{subtitle}</Text>
        </VStack>
      </HStack>
    </NavigationLink>
  )
}

function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<WidgetDashboardResponse | null>(null)
  const [error, setError] = useState("")

  async function refresh() {
    setLoading(true)
    setError("")
    const next = await loadWidgetDashboard()
    setData(next)
    if (next.status !== "success") setError(next.message || "读取失败")
    setLoading(false)
  }

  async function previewWidget(family: "systemSmall" | "systemMedium" | "systemLarge") {
    await Widget.preview({
      family: family as any,
      parameters: previewOptions(),
    })
  }

  useEffect(() => {
    refresh()
  }, [])

  if (loading && !data) {
    return (
      <VStack spacing={14} padding={24} background="#F4F7FB" frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
        <ProgressView />
        <Text font={16} fontWeight="semibold">正在同步数据台...</Text>
        <Text font={12} foregroundStyle="#8E96A8">读取后台概览和账号状态</Text>
      </VStack>
    )
  }

  const stats = data?.stats
  const users = data?.users || []
  const executions = data?.recent_executions || []
  const visits = data?.recent_visits || []
  const trend = data?.trend_24h
  const mood = dashboardMood(data)
  const scheduled = scheduledUsers(users)
  const failed = failedUsers(users)
  const warning = warningUsers(users)
  const attention = attentionUsers(users)
  const moodColor = statusTone(mood.level)

  return (
    <NavigationStack>
      <List navigationTitle="TZC 数据台" listStyle="insetGroup" scrollContentBackground="hidden" background="#F4F7FB">
        <Section>
          <VStack
            alignment="leading"
            spacing={14}
            padding={16}
            modifiers={modifiers().background("#1C1C28").clipShape({ type: "rect", cornerRadius: 24 }).shadow({ color: "rgba(22,26,46,0.22)", radius: 16, y: 8 })}
          >
            <HStack>
              <VStack alignment="leading" spacing={4}>
                <Text font={13} foregroundStyle="#B6BED3">今晚状态</Text>
                <Text font={30} fontWeight="black" foregroundStyle="#FFFFFF">{mood.title}</Text>
              </VStack>
              <Spacer />
              <Image systemName={moodIcon(mood.level)} foregroundStyle={moodColor as any} frame={{ width: 36, height: 36 }} />
            </HStack>
            <Text font={14} foregroundStyle="#D8DCE8">{mood.hint}</Text>
            <HStack>
              <Badge text={`刷新 ${shortTime(data?.generated_at)}`} color="#8E8EFF" />
              <Badge text={nextScheduleText(users)} color="#64D2FF" />
            </HStack>
          </VStack>
        </Section>

        <Section header={<Text>核心指标</Text>}>
          <HStack spacing={10}>
            <MetricCard title="今日访问" value={stats?.today_visits ?? stats?.total_visits ?? 0} hint="访问次数" color="#0A84FF" />
            <MetricCard title="今日成功" value={stats?.today_success || 0} hint="完成次数" color="#1DB954" />
          </HStack>
          <HStack spacing={10}>
            <MetricCard title="今日执行" value={stats?.today_executions || 0} hint="总触发" color="#0A84FF" />
            <MetricCard title="稍后安排" value={scheduled.length} hint={nextScheduleText(users)} color="#FF9F0A" />
            <MetricCard title="需关注" value={attention.length} hint={`失败 ${failed.length} · 异常 ${warning.length}`} color="#FF3B30" />
          </HStack>
        </Section>

        <Section header={<Text>快速入口</Text>}>
          <ActionLink title="账号状态" subtitle={`${users.length} 个账号 · 查看成功率和排班`} icon="person.2.fill" color="#5E5CE6" destination={<AccountsPage users={users} />} />
          <ActionLink title="签到记录" subtitle={`${executions.length} 条最近动作`} icon="checklist.checked" color="#1DB954" destination={<ExecutionsPage executions={executions} />} />
          <ActionLink title="访问记录" subtitle={`${visits.length} 条请求足迹`} icon="network" color="#0A84FF" destination={<VisitsPage visits={visits} />} />
          <ActionLink title="24小时曲线" subtitle="访问、执行和成功趋势" icon="chart.xyaxis.line" color="#FF9F0A" destination={<TrendPage trend={trend} />} />
          <ActionLink title="组件预览" subtitle="检查小、中、大组件展示" icon="rectangle.3.group.fill" color="#BF5AF2" destination={<PreviewPage previewWidget={previewWidget} />} />
        </Section>

        <Section header={<Text>关注提醒</Text>}>
          <NavigationLink destination={<AttentionPage users={users} />}>
            <HStack padding={{ vertical: 6 }}>
              <VStack alignment="leading" spacing={4}>
                <Text font={16} fontWeight="semibold">优先处理 {attention.length} 个账号</Text>
                <Text font={12} foregroundStyle="#8E96A8">失败 {failed.length} · 异常/跳过 {warning.length}</Text>
              </VStack>
              <Spacer />
              <Badge text={attention.length ? "查看" : "稳定"} color={attention.length ? "#FF3B30" : "#1DB954"} />
            </HStack>
          </NavigationLink>
        </Section>

        {error ? (
          <Section header={<Text>错误</Text>}>
            <Text foregroundStyle="#FF3B30">{error}</Text>
          </Section>
        ) : null}

        <Section>
          <Button title={loading ? "刷新中..." : "刷新数据台"} action={refresh} />
        </Section>
      </List>
    </NavigationStack>
  )
}

async function run() {
  await Navigation.present({
    element: <DashboardPage />,
  })
  Script.exit()
}

run()
