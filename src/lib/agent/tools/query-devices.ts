import { tool } from "@langchain/core/tools";
import { z } from "zod";
import type { ToolResult } from "../types";
import type { Project, Alarm, OverviewData } from "@/lib/store";

/**
 * 设备查询工具
 * 支持按项目、状态、在线率等条件查询设备
 */
export const queryDevicesTool = tool(
    async (input): Promise<string> => {
        // 动态导入 mock 数据（服务端运行）
        const { getMockProjects, getMockAlarms, getMockOverview } = await import("@/lib/mock");

        const projects = await getMockProjects();
        const alarms = await getMockAlarms();
        const overview = await getMockOverview();

        let filteredProjects = projects;

        // 按状态筛选
        if (input.status) {
            filteredProjects = filteredProjects.filter(p => p.status === input.status);
        }

        // 按在线率筛选
        if (input.minOnlineRate !== undefined) {
            filteredProjects = filteredProjects.filter(p => p.onlineRate >= input.minOnlineRate!);
        }
        if (input.maxOnlineRate !== undefined) {
            filteredProjects = filteredProjects.filter(p => p.onlineRate <= input.maxOnlineRate!);
        }

        // 按项目名称或ID筛选
        if (input.projectFilter) {
            const filter = input.projectFilter.toLowerCase();
            filteredProjects = filteredProjects.filter(
                p => p.name.toLowerCase().includes(filter) ||
                    p.id.toLowerCase().includes(filter) ||
                    p.code.toLowerCase().includes(filter)
            );
        }

        // 查询类型处理
        if (input.queryType === "overview") {
            return formatOverview(overview);
        }

        if (input.queryType === "anomaly") {
            const anomalyProjects = filteredProjects.filter(p => p.onlineRate < 0.9 || p.status !== "active");
            const projectAlarms = alarms.filter(a =>
                anomalyProjects.some(p => p.id === a.projectId) && a.status === "active"
            );
            return formatAnomalyReport(anomalyProjects, projectAlarms);
        }

        if (input.queryType === "offline") {
            const offlineProjects = filteredProjects.filter(p => p.onlineRate < 0.9);
            return formatProjectList(offlineProjects, "离线/低在线率设备");
        }

        return formatProjectList(filteredProjects, "设备查询结果");
    },
    {
        name: "query_devices",
        description: "查询设备和项目信息。可以按状态、在线率、项目名称筛选，支持查看总览、异常设备、离线设备等。",
        schema: z.object({
            queryType: z.enum(["list", "overview", "anomaly", "offline"]).optional()
                .describe("查询类型: list-列表, overview-总览, anomaly-异常, offline-离线"),
            status: z.enum(["active", "inactive", "maintenance"]).optional()
                .describe("项目状态筛选"),
            minOnlineRate: z.number().min(0).max(1).optional()
                .describe("最小在线率 (0-1)"),
            maxOnlineRate: z.number().min(0).max(1).optional()
                .describe("最大在线率 (0-1)"),
            projectFilter: z.string().optional()
                .describe("项目名称/ID/代码模糊搜索"),
        }),
    }
);

function formatOverview(overview: OverviewData): string {
    return `## 系统总览

| 指标 | 数值 |
|------|------|
| 项目总数 | ${overview.totalProjects} |
| 设备总数 | ${overview.totalDevices} |
| 平均在线率 | ${(overview.averageOnlineRate * 100).toFixed(1)}% |
| 日能耗 | ${overview.dailyEnergyUsage.toFixed(2)} kWh |

### 告警分布
${overview.alarmDistribution.map(a => `- ${a.level}: ${a.count}条`).join('\n')}

### 异常项目 (${overview.anomalyProjects.length})
${overview.anomalyProjects.map(p => `- ${p.name}: 在线率 ${(p.onlineRate * 100).toFixed(1)}%`).join('\n') || '无异常项目'}
`;
}

function formatProjectList(projects: Project[], title: string): string {
    if (projects.length === 0) {
        return `## ${title}\n\n未找到符合条件的项目。`;
    }

    const rows = projects.map(p =>
        `| ${p.name} | ${p.status} | ${p.deviceCount} | ${(p.onlineRate * 100).toFixed(1)}% | ${p.energyUsage.toFixed(1)} kWh |`
    );

    return `## ${title}

| 项目名称 | 状态 | 设备数 | 在线率 | 能耗 |
|----------|------|--------|--------|------|
${rows.join('\n')}

共 ${projects.length} 个项目`;
}

function formatAnomalyReport(projects: Project[], alarms: Alarm[]): string {
    if (projects.length === 0) {
        return `## 异常报告\n\n系统运行正常，未发现异常。`;
    }

    const criticalAlarms = alarms.filter(a => a.level === "critical");
    const warningAlarms = alarms.filter(a => a.level === "warning");

    return `## 异常报告

### 异常项目 (${projects.length})
${projects.map(p => `- **${p.name}**: 在线率 ${(p.onlineRate * 100).toFixed(1)}%, 状态: ${p.status}`).join('\n')}

### 活跃告警
- 严重告警: ${criticalAlarms.length} 条
- 警告: ${warningAlarms.length} 条

${criticalAlarms.length > 0 ? `### 严重告警详情
${criticalAlarms.slice(0, 5).map(a => `- [${a.projectName}] ${a.message}`).join('\n')}
${criticalAlarms.length > 5 ? `\n...还有 ${criticalAlarms.length - 5} 条严重告警` : ''}` : ''}
`;
}
