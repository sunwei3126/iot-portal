import { tool } from "@langchain/core/tools";
import { z } from "zod";
import type { MaintenanceRecommendation, AnalysisResult } from "../types";

/**
 * 数据分析工具
 * 异常检测、预测性维护、能耗分析
 */
export const analyzeDataTool = tool(
    async (input): Promise<string> => {
        const { getMockProjects, getMockAlarms, getMockOverview, getMockWorkOrders } = await import("@/lib/mock");

        const [projects, alarms, overview, workOrders] = await Promise.all([
            getMockProjects(),
            getMockAlarms(),
            getMockOverview(),
            getMockWorkOrders(),
        ]);

        switch (input.analysisType) {
            case "anomaly":
                return analyzeAnomalies(projects, alarms, overview);

            case "maintenance":
                return generateMaintenanceRecommendations(projects, alarms, workOrders);

            case "energy":
                return analyzeEnergy(projects, overview);

            case "trend":
                return analyzeTrends(projects, alarms, input.timeRange);

            case "summary":
                return generateExecutiveSummary(projects, alarms, workOrders, overview);

            default:
                return "未知的分析类型";
        }
    },
    {
        name: "analyze_data",
        description: "数据分析：异常检测、预测性维护建议、能耗分析、趋势分析、管理摘要。",
        schema: z.object({
            analysisType: z.enum(["anomaly", "maintenance", "energy", "trend", "summary"])
                .describe("分析类型: anomaly-异常检测, maintenance-维护建议, energy-能耗分析, trend-趋势分析, summary-管理摘要"),
            projectId: z.string().optional()
                .describe("指定项目ID（可选，不指定则分析全部）"),
            timeRange: z.enum(["day", "week", "month"]).optional()
                .describe("时间范围（趋势分析使用）"),
        }),
    }
);

function analyzeAnomalies(
    projects: { id: string; name: string; onlineRate: number; status: string; deviceCount: number }[],
    alarms: { projectId: string; level: string; status: string; message: string }[],
    overview: { anomalyProjects: { name: string; onlineRate: number }[] }
): string {
    const activeAlarms = alarms.filter(a => a.status === "active");
    const criticalAlarms = activeAlarms.filter(a => a.level === "critical");
    const lowOnlineProjects = projects.filter(p => p.onlineRate < 0.85);

    // 异常评分
    const anomalyScore = Math.min(100,
        criticalAlarms.length * 15 +
        lowOnlineProjects.length * 10 +
        (100 - projects.reduce((acc, p) => acc + p.onlineRate, 0) / projects.length * 100)
    );

    const riskLevel = anomalyScore > 60 ? "高" : anomalyScore > 30 ? "中" : "低";
    const riskEmoji = anomalyScore > 60 ? "🔴" : anomalyScore > 30 ? "🟡" : "🟢";

    // 异常模式识别
    const patterns: string[] = [];
    if (criticalAlarms.length > 5) {
        patterns.push("大量严重告警可能表明存在系统性问题（如网络中断、电力故障）");
    }
    if (lowOnlineProjects.length > 3) {
        patterns.push("多项目在线率下降，建议检查共用基础设施");
    }

    // 按项目识别最严重问题
    const projectIssues = new Map<string, number>();
    activeAlarms.forEach(a => {
        const count = projectIssues.get(a.projectId) || 0;
        projectIssues.set(a.projectId, count + (a.level === 'critical' ? 3 : 1));
    });

    const topIssueProjects = Array.from(projectIssues.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([projId, score]) => {
            const proj = projects.find(p => p.id === projId);
            return proj ? { name: proj.name, score } : null;
        })
        .filter(Boolean);

    return `## 🔍 异常检测报告

### 系统健康评分
${riskEmoji} **风险等级**: ${riskLevel} (异常分数: ${anomalyScore.toFixed(0)}/100)

### 异常统计
| 指标 | 数值 |
|------|------|
| 严重告警 | ${criticalAlarms.length} |
| 活跃告警总数 | ${activeAlarms.length} |
| 低在线率项目 | ${lowOnlineProjects.length} |

${lowOnlineProjects.length > 0 ? `### 在线率异常项目
${lowOnlineProjects.map(p => `- **${p.name}**: ${(p.onlineRate * 100).toFixed(1)}% (${p.deviceCount} 台设备)`).join('\n')}` : ''}

${topIssueProjects.length > 0 ? `### 问题最多的项目
${topIssueProjects.map((p, i) => `${i + 1}. ${p!.name} (问题分数: ${p!.score})`).join('\n')}` : ''}

${patterns.length > 0 ? `### 异常模式
${patterns.map(p => `- ⚠️ ${p}`).join('\n')}` : '### 无明显异常模式'}

### 建议
${anomalyScore > 60
            ? '- 🚨 建议立即派人检查严重告警对应的设备\n- 创建紧急工单并分配给运维团队'
            : anomalyScore > 30
                ? '- ⚡ 建议安排时间检查低在线率项目\n- 关注活跃告警趋势'
                : '- ✅ 系统运行正常，继续监控即可'}`;
}

function generateMaintenanceRecommendations(
    projects: { id: string; name: string; onlineRate: number; status: string; deviceCount: number; energyUsage: number }[],
    alarms: { projectId: string; level: string; status: string; createdAt: Date }[],
    workOrders: { projectId: string; status: string }[]
): string {
    const recommendations: MaintenanceRecommendation[] = [];

    projects.forEach(project => {
        // 在线率低需要维护
        if (project.onlineRate < 0.85) {
            recommendations.push({
                deviceId: "multiple",
                projectName: project.name,
                urgency: project.onlineRate < 0.7 ? "immediate" : "scheduled",
                reason: `在线率仅 ${(project.onlineRate * 100).toFixed(1)}%，低于正常水平`,
                suggestedAction: "检查网络连接和设备状态，可能需要现场排查",
                estimatedDowntime: "2-4小时",
            });
        }

        // 高告警数量需要维护
        const projectAlarms = alarms.filter(a => a.projectId === project.id && a.status === "active");
        if (projectAlarms.length > 5) {
            recommendations.push({
                deviceId: "multiple",
                projectName: project.name,
                urgency: projectAlarms.some(a => a.level === "critical") ? "immediate" : "scheduled",
                reason: `有 ${projectAlarms.length} 条活跃告警`,
                suggestedAction: "逐一处理告警，找出共性问题",
                estimatedDowntime: "1-2小时",
            });
        }

        // 维护状态项目
        if (project.status === "maintenance") {
            recommendations.push({
                deviceId: "all",
                projectName: project.name,
                urgency: "scheduled",
                reason: "项目处于维护状态",
                suggestedAction: "完成维护任务后恢复正常状态",
            });
        }

        // 能耗异常
        const avgEnergy = projects.reduce((acc, p) => acc + p.energyUsage, 0) / projects.length;
        if (project.energyUsage > avgEnergy * 1.5) {
            recommendations.push({
                deviceId: "multiple",
                projectName: project.name,
                urgency: "optional",
                reason: `能耗 ${project.energyUsage.toFixed(0)} kWh，高于平均值 ${((project.energyUsage / avgEnergy - 1) * 100).toFixed(0)}%`,
                suggestedAction: "检查是否有设备异常运行，优化能源使用",
            });
        }
    });

    // 排序：immediate > scheduled > optional
    const urgencyOrder = { immediate: 0, scheduled: 1, optional: 2 };
    recommendations.sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency]);

    const immediateCount = recommendations.filter(r => r.urgency === "immediate").length;
    const scheduledCount = recommendations.filter(r => r.urgency === "scheduled").length;

    return `## 🔧 预测性维护建议

### 本周维护概览
- 🔴 **立即处理**: ${immediateCount} 项
- 🟡 **计划安排**: ${scheduledCount} 项
- 🟢 **可选优化**: ${recommendations.length - immediateCount - scheduledCount} 项

${recommendations.length === 0 ? '✅ 所有项目运行良好，暂无维护建议。' : ''}

${immediateCount > 0 ? `### 🔴 立即处理
${recommendations.filter(r => r.urgency === "immediate").map(r => `
**${r.projectName}**
- 原因: ${r.reason}
- 建议: ${r.suggestedAction}
${r.estimatedDowntime ? `- 预计停机: ${r.estimatedDowntime}` : ''}`).join('\n')}` : ''}

${scheduledCount > 0 ? `### 🟡 计划安排
${recommendations.filter(r => r.urgency === "scheduled").map(r => `- **${r.projectName}**: ${r.reason}`).join('\n')}` : ''}

${recommendations.filter(r => r.urgency === "optional").length > 0 ? `### 🟢 可选优化
${recommendations.filter(r => r.urgency === "optional").map(r => `- **${r.projectName}**: ${r.reason}`).join('\n')}` : ''}

---
💡 **提示**: 使用工单管理工具创建维护工单，分配给相应的运维人员。`;
}

function analyzeEnergy(
    projects: { name: string; energyUsage: number; deviceCount: number; onlineRate: number }[],
    overview: { dailyEnergyUsage: number; totalDevices: number }
): string {
    const totalEnergy = overview.dailyEnergyUsage;
    const avgPerDevice = totalEnergy / overview.totalDevices;

    // 按能耗排序
    const sortedProjects = [...projects].sort((a, b) => b.energyUsage - a.energyUsage);
    const top5 = sortedProjects.slice(0, 5);

    // 效率分析
    const efficiencyData = projects.map(p => ({
        name: p.name,
        energyPerDevice: p.deviceCount > 0 ? p.energyUsage / p.deviceCount : 0,
        onlineRate: p.onlineRate,
    })).sort((a, b) => b.energyPerDevice - a.energyPerDevice);

    // 节能建议
    const savingOpportunities: string[] = [];
    efficiencyData.forEach(p => {
        if (p.energyPerDevice > avgPerDevice * 1.3) {
            savingOpportunities.push(`${p.name}: 单设备能耗高于平均 ${((p.energyPerDevice / avgPerDevice - 1) * 100).toFixed(0)}%`);
        }
    });

    return `## ⚡ 能耗分析报告

### 总览
| 指标 | 数值 |
|------|------|
| 日总能耗 | ${totalEnergy.toFixed(1)} kWh |
| 设备总数 | ${overview.totalDevices} |
| 平均能耗/设备 | ${avgPerDevice.toFixed(2)} kWh |

### 能耗排名 (Top 5)
| 项目 | 能耗 (kWh) | 占比 |
|------|------------|------|
${top5.map((p, i) => `| ${i + 1}. ${p.name} | ${p.energyUsage.toFixed(1)} | ${(p.energyUsage / totalEnergy * 100).toFixed(1)}% |`).join('\n')}

### 能效分析
${efficiencyData.slice(0, 5).map(p =>
        `- **${p.name}**: ${p.energyPerDevice.toFixed(2)} kWh/设备 ${p.energyPerDevice > avgPerDevice * 1.3 ? '⚠️ 偏高' : '✅'}`
    ).join('\n')}

${savingOpportunities.length > 0 ? `### 💰 节能机会
${savingOpportunities.map(s => `- ${s}`).join('\n')}

**预估节能潜力**: 优化后每日可节省约 ${(savingOpportunities.length * avgPerDevice * 0.3).toFixed(1)} kWh` : '### 能效良好\n各项目能耗处于正常范围。'}`;
}

function analyzeTrends(
    projects: { name: string; onlineRate: number; status: string }[],
    alarms: { createdAt: Date; level: string; status: string }[],
    timeRange?: "day" | "week" | "month"
): string {
    const range = timeRange || "week";
    const rangeText = { day: "今日", week: "本周", month: "本月" }[range];

    // 模拟趋势数据
    const trendData = {
        onlineRate: {
            current: projects.reduce((acc, p) => acc + p.onlineRate, 0) / projects.length,
            previous: 0.92 + Math.random() * 0.05,
        },
        alarmCount: {
            current: alarms.filter(a => a.status === "active").length,
            previous: Math.floor(alarms.length * 0.8 + Math.random() * 10),
        },
    };

    const onlineRateTrend = trendData.onlineRate.current - trendData.onlineRate.previous;
    const alarmTrend = trendData.alarmCount.current - trendData.alarmCount.previous;

    return `## 📈 ${rangeText}趋势分析

### 在线率趋势
- **当前**: ${(trendData.onlineRate.current * 100).toFixed(1)}%
- **上期**: ${(trendData.onlineRate.previous * 100).toFixed(1)}%
- **变化**: ${onlineRateTrend >= 0 ? '📈 +' : '📉 '}${(onlineRateTrend * 100).toFixed(2)}%

### 告警趋势
- **当前活跃**: ${trendData.alarmCount.current} 条
- **上期同期**: ${trendData.alarmCount.previous} 条
- **变化**: ${alarmTrend >= 0 ? '📈 +' : '📉 '}${alarmTrend} 条

### 趋势解读
${onlineRateTrend >= 0 && alarmTrend <= 0
            ? '✅ 系统整体趋势向好，在线率提升且告警减少。'
            : onlineRateTrend < -0.02 || alarmTrend > 5
                ? '⚠️ 需要关注：' + (onlineRateTrend < -0.02 ? '在线率下降明显；' : '') + (alarmTrend > 5 ? '告警数量增加；' : '')
                : '📊 系统运行平稳，无明显变化。'}

### 建议
${onlineRateTrend < -0.02 ? '- 分析在线率下降原因，检查网络和设备状态\n' : ''}${alarmTrend > 5 ? '- 关注新增告警的类型和来源，及时处理\n' : ''}- 继续保持监控，定期查看趋势报告`;
}

function generateExecutiveSummary(
    projects: { name: string; onlineRate: number; status: string; deviceCount: number }[],
    alarms: { level: string; status: string }[],
    workOrders: { status: string; priority: string }[],
    overview: { totalProjects: number; totalDevices: number; averageOnlineRate: number }
): string {
    const activeAlarms = alarms.filter(a => a.status === "active");
    const criticalAlarms = activeAlarms.filter(a => a.level === "critical");
    const pendingWorkOrders = workOrders.filter(w => w.status === "pending" || w.status === "in-progress");
    const highPriorityWO = pendingWorkOrders.filter(w => w.priority === "high");

    const healthScore = Math.max(0, 100 - criticalAlarms.length * 10 - (100 - overview.averageOnlineRate * 100));
    const healthEmoji = healthScore >= 80 ? "🟢" : healthScore >= 60 ? "🟡" : "🔴";

    return `## 📋 管理摘要

**报告时间**: ${new Date().toLocaleString('zh-CN')}

---

### ${healthEmoji} 系统健康度: ${healthScore.toFixed(0)}/100

| 核心指标 | 数值 | 状态 |
|----------|------|------|
| 项目总数 | ${overview.totalProjects} | - |
| 设备总数 | ${overview.totalDevices} | - |
| 平均在线率 | ${(overview.averageOnlineRate * 100).toFixed(1)}% | ${overview.averageOnlineRate >= 0.95 ? '✅' : '⚠️'} |
| 严重告警 | ${criticalAlarms.length} | ${criticalAlarms.length === 0 ? '✅' : '🔴'} |
| 待处理工单 | ${pendingWorkOrders.length} | ${pendingWorkOrders.length < 5 ? '✅' : '⚠️'} |

### 需要关注
${criticalAlarms.length > 0 ? `- 🔴 有 ${criticalAlarms.length} 条**严重告警**需要立即处理\n` : ''}${highPriorityWO.length > 0 ? `- ⚡ 有 ${highPriorityWO.length} 个**高优先级工单**待处理\n` : ''}${projects.filter(p => p.onlineRate < 0.85).length > 0 ? `- ⚠️ ${projects.filter(p => p.onlineRate < 0.85).length} 个项目在线率低于 85%\n` : ''}${criticalAlarms.length === 0 && highPriorityWO.length === 0 && projects.filter(p => p.onlineRate < 0.85).length === 0 ? '- ✅ 无紧急事项\n' : ''}

### 建议行动
1. ${criticalAlarms.length > 0 ? '首先处理严重告警' : '继续监控系统状态'}
2. ${pendingWorkOrders.length > 3 ? '清理待处理工单，防止积压' : '保持当前工单处理节奏'}
3. ${overview.averageOnlineRate < 0.93 ? '调查在线率下降原因' : '记录当前良好状态作为基线'}`;
}
