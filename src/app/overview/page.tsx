'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useStore } from '@/lib/store';
import { Building2, Cpu, Zap, TrendingUp, Activity, AlertTriangle, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { ProjectMap } from '@/components/map/ProjectMap';
import { EmptyStates } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';

export default function OverviewPage() {
  const { overviewData, projects } = useStore();

  const COLORS = ['#26A69A', '#FF9800', '#4CAF50', '#2196F3', '#FFC107'];

  // Mock trend data for the last 7 days
  const trendData = [
    { day: '周一', energy: 850000, devices: 3050 },
    { day: '周二', energy: 872000, devices: 3060 },
    { day: '周三', energy: 865000, devices: 3062 },
    { day: '周四', energy: 889000, devices: 3065 },
    { day: '周五', energy: 902000, devices: 3066 },
    { day: '周六', energy: 878000, devices: 3067 },
    { day: '周日', energy: 892500, devices: 3068 },
  ];

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="animate-slide-in">
        <h1 className="text-3xl font-bold text-foreground gradient-text">全局概览</h1>
        <p className="text-muted-foreground mt-1">跨项目物联网设备与能源综合监控</p>
      </div>

      {/* Core Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="项目总数"
          value={overviewData.totalProjects}
          icon={Building2}
          color="bg-primary/10 text-primary"
          trend="+2 本月"
          trendType="positive"
        />
        <MetricCard
          title="设备总数"
          value={overviewData.totalDevices.toLocaleString()}
          icon={Cpu}
          color="bg-secondary/10 text-secondary"
          trend="+128 本周"
          trendType="positive"
        />
        <MetricCard
          title="平均在线率"
          value={`${overviewData.averageOnlineRate}%`}
          icon={Activity}
          color="bg-accent/10 text-accent"
          trend="+0.3%"
          trendType="positive"
        />
        <MetricCard
          title="今日能耗"
          value={`${(overviewData.dailyEnergyUsage / 1000).toFixed(1)}MWh`}
          icon={Zap}
          color="bg-chart-4/10 text-chart-4"
          trend="-5.2%"
          trendType="negative"
        />
      </div>

      {/* Project Map */}
      <div className="animate-slide-in" style={{ animationDelay: '0.1s' }}>
        <ProjectMap projects={projects} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Energy Trend Chart */}
        <Card className="card-glow lg:col-span-2 animate-slide-in" style={{ animationDelay: '0.2s' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-accent" />
              能耗趋势（近7日）
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                  }}
                  formatter={(value) => [`${((value as number) / 1000).toFixed(1)} kWh`, '能耗']}
                />
                <Line
                  type="monotone"
                  dataKey="energy"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  dot={{ fill: 'var(--primary)', strokeWidth: 2, r: 3 }}
                  activeDot={{ r: 6, fill: 'var(--accent)' }}
                  animationDuration={1000}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Device Distribution Pie Chart */}
        <Card className="card-glow animate-slide-in" style={{ animationDelay: '0.3s' }}>
          <CardHeader>
            <CardTitle>设备分布</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={overviewData.deviceDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  animationBegin={200}
                  animationDuration={800}
                >
                  {overviewData.deviceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-3 mt-4 justify-center">
              {overviewData.deviceDistribution.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2 text-xs group">
                  <div
                    className={cn(
                      'w-3 h-3 rounded-full transition-all duration-200',
                      'group-hover:scale-125'
                    )}
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-muted-foreground group-hover:text-foreground transition-colors">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alarm Distribution Bar Chart */}
        <Card className="card-glow animate-slide-in" style={{ animationDelay: '0.4s' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              报警分布
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={overviewData.alarmDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                <XAxis dataKey="level" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                />
                <Bar
                  dataKey="count"
                  fill="var(--accent)"
                  radius={[4, 4, 0, 0]}
                  animationDuration={800}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Anomaly Projects */}
        <Card className="card-glow animate-slide-in" style={{ animationDelay: '0.5s' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive animate-pulse" />
              异常项目
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {overviewData.anomalyProjects.map((project) => (
                <div
                  key={project.id}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-lg border',
                    'transition-all duration-200 hover:scale-[1.02] hover:shadow-md',
                    project.status === 'maintenance'
                      ? 'bg-accent/5 border-accent/20'
                      : 'bg-destructive/5 border-destructive/20'
                  )}
                >
                  <div>
                    <div className="font-medium text-sm">{project.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {project.status === 'maintenance' ? '维护中' : `在线率 ${project.onlineRate}%`}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">{project.deviceCount} 设备</div>
                    <div className={cn(
                      'text-xs font-medium px-2 py-0.5 rounded-full',
                      project.status === 'maintenance'
                        ? 'bg-accent/10 text-accent'
                        : 'bg-destructive/10 text-destructive'
                    )}>
                      {project.status === 'maintenance' ? '维护' : '异常'}
                    </div>
                  </div>
                </div>
              ))}
              {overviewData.anomalyProjects.length === 0 && (
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm">所有项目运行正常</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({
  title,
  value,
  icon: Icon,
  color,
  trend,
  trendType,
}: {
  title: string;
  value: string | number;
  icon: any;
  color: string;
  trend?: string;
  trendType?: 'positive' | 'negative' | 'neutral';
}) {
  const getTrendIcon = () => {
    if (trendType === 'positive') return <ArrowUp className="h-3 w-3" />;
    if (trendType === 'negative') return <ArrowDown className="h-3 w-3" />;
    return <Minus className="h-3 w-3" />;
  };

  const getTrendColor = () => {
    if (trendType === 'positive') return 'text-green-400';
    if (trendType === 'negative') return 'text-red-400';
    return 'text-muted-foreground';
  };

  return (
    <Card className="card-glow tech-border animate-scale-in overflow-hidden group">
      <CardContent className="p-6 relative">
        {/* Subtle gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="relative flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold text-foreground tracking-tight">{value}</p>
            {trend && (
              <p className={cn('text-xs flex items-center gap-1', getTrendColor())}>
                {getTrendIcon()}
                {trend}
              </p>
            )}
          </div>
          <div className={cn('p-3 rounded-xl', color)}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
