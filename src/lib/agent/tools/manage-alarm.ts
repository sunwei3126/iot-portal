import { tool } from "@langchain/core/tools";
import { z } from "zod";
import type { Alarm, AlarmLevel, AlarmStatus } from "@/lib/store";

/**
 * 告警管理工具
 * 支持查询、确认、解决告警
 */
export const manageAlarmTool = tool(
    async (input): Promise<string> => {
        const { getMockAlarms, getMockProjects } = await import("@/lib/mock");

        const alarms = await getMockAlarms();
        const projects = await getMockProjects();

        switch (input.action) {
            case "list":
                return formatAlarmList(alarms, input);

            case "analyze":
                return analyzeAlarms(alarms, projects, input.alarmIds);

            case "acknowledge":
                return acknowledgeAlarms(alarms, input.alarmIds || []);

            case "resolve":
                return resolveAlarms(alarms, input.alarmIds || []);

            case "create":
                return createAlarm(input);

            default:
                return "未知操作类型";
        }
    },
    {
        name: "manage_alarm",
        description: "管理告警：查询、分析、确认、解决告警。可以按级别、状态、项目筛选。",
        schema: z.object({
            action: z.enum(["list", "analyze", "acknowledge", "resolve", "create"])
                .describe("操作类型: list-查询, analyze-分析, acknowledge-确认, resolve-解决, create-创建"),
            level: z.enum(["critical", "warning", "info"]).optional()
                .describe("告警级别筛选"),
            status: z.enum(["active", "acknowledged", "resolved"]).optional()
                .describe("告警状态筛选"),
            projectId: z.string().optional()
                .describe("项目ID筛选"),
            alarmIds: z.array(z.string()).optional()
                .describe("告警ID列表（用于批量操作）"),
            // 创建告警时的参数
            message: z.string().optional()
                .describe("告警消息（创建告警时必填）"),
            deviceId: z.string().optional()
                .describe("设备ID（创建告警时可选）"),
        }),
    }
);

function formatAlarmList(
    alarms: Alarm[],
    filters: { level?: AlarmLevel; status?: AlarmStatus; projectId?: string }
): string {
    let filtered = alarms;

    if (filters.level) {
        filtered = filtered.filter(a => a.level === filters.level);
    }
    if (filters.status) {
        filtered = filtered.filter(a => a.status === filters.status);
    }
    if (filters.projectId) {
        filtered = filtered.filter(a => a.projectId === filters.projectId);
    }

    if (filtered.length === 0) {
        return "未找到符合条件的告警。";
    }

    const levelEmoji: Record<AlarmLevel, string> = {
        critical: "🔴",
        warning: "🟡",
        info: "🔵",
    };

    const statusText: Record<AlarmStatus, string> = {
        active: "活跃",
        acknowledged: "已确认",
        resolved: "已解决",
    };

    const rows = filtered.slice(0, 20).map(a =>
        `| ${levelEmoji[a.level]} ${a.level} | ${a.projectName} | ${a.message.slice(0, 30)}${a.message.length > 30 ? '...' : ''} | ${statusText[a.status]} | ${a.id.slice(0, 8)} |`
    );

    return `## 告警列表

| 级别 | 项目 | 消息 | 状态 | ID |
|------|------|------|------|-----|
${rows.join('\n')}

共 ${filtered.length} 条告警${filtered.length > 20 ? '（显示前20条）' : ''}`;
}

function analyzeAlarms(
    alarms: Alarm[],
    projects: { id: string; name: string }[],
    alarmIds?: string[]
): string {
    const targetAlarms = alarmIds
        ? alarms.filter(a => alarmIds.includes(a.id))
        : alarms.filter(a => a.status === "active");

    if (targetAlarms.length === 0) {
        return "没有需要分析的告警。";
    }

    // 按项目分组
    const byProject = new Map<string, Alarm[]>();
    targetAlarms.forEach(a => {
        const existing = byProject.get(a.projectId) || [];
        existing.push(a);
        byProject.set(a.projectId, existing);
    });

    // 按级别统计
    const criticalCount = targetAlarms.filter(a => a.level === "critical").length;
    const warningCount = targetAlarms.filter(a => a.level === "warning").length;
    const infoCount = targetAlarms.filter(a => a.level === "info").length;

    // 根因分析（模拟）
    const rootCauses: string[] = [];
    if (criticalCount > 0) {
        rootCauses.push("存在设备通信中断或硬件故障的可能");
    }
    if (warningCount > 3) {
        rootCauses.push("多个警告可能指示系统负载过高或网络不稳定");
    }

    // 建议
    const recommendations: string[] = [];
    if (criticalCount > 0) {
        recommendations.push("建议立即检查严重告警对应的设备状态");
        recommendations.push("考虑创建紧急工单分配给运维人员");
    }
    if (byProject.size > 3) {
        recommendations.push("多个项目同时出现告警，建议检查共用的网络或电力设施");
    }

    return `## 告警分析报告

### 统计概览
- 分析告警数: ${targetAlarms.length}
- 严重: ${criticalCount}, 警告: ${warningCount}, 信息: ${infoCount}
- 涉及项目: ${byProject.size}

### 项目分布
${Array.from(byProject.entries()).map(([projId, als]) => {
        const projName = projects.find(p => p.id === projId)?.name || projId;
        return `- **${projName}**: ${als.length}条 (严重: ${als.filter(a => a.level === "critical").length})`;
    }).join('\n')}

### 可能原因
${rootCauses.length > 0 ? rootCauses.map(r => `- ${r}`).join('\n') : '- 需要更多信息进行分析'}

### 建议措施
${recommendations.length > 0 ? recommendations.map(r => `- ${r}`).join('\n') : '- 继续监控，暂无需立即处理'}
`;
}

function acknowledgeAlarms(alarms: Alarm[], alarmIds: string[]): string {
    const targetAlarms = alarms.filter(a => alarmIds.includes(a.id));

    if (targetAlarms.length === 0) {
        return "未找到指定的告警，请检查告警ID。";
    }

    // 模拟确认操作
    const acknowledged = targetAlarms.filter(a => a.status === "active");

    return `## 告警确认结果

✅ 已确认 ${acknowledged.length} 条告警：
${acknowledged.map(a => `- [${a.projectName}] ${a.message.slice(0, 40)}`).join('\n')}

${targetAlarms.length > acknowledged.length ? `⚠️ ${targetAlarms.length - acknowledged.length} 条告警已不在活跃状态` : ''}`;
}

function resolveAlarms(alarms: Alarm[], alarmIds: string[]): string {
    const targetAlarms = alarms.filter(a => alarmIds.includes(a.id));

    if (targetAlarms.length === 0) {
        return "未找到指定的告警，请检查告警ID。";
    }

    const resolvable = targetAlarms.filter(a => a.status !== "resolved");

    return `## 告警解决结果

✅ 已解决 ${resolvable.length} 条告警：
${resolvable.map(a => `- [${a.projectName}] ${a.message.slice(0, 40)}`).join('\n')}

${targetAlarms.length > resolvable.length ? `ℹ️ ${targetAlarms.length - resolvable.length} 条告警已经是解决状态` : ''}`;
}

function createAlarm(input: {
    projectId?: string;
    level?: AlarmLevel;
    message?: string;
    deviceId?: string
}): string {
    if (!input.projectId || !input.level || !input.message) {
        return "创建告警需要提供: projectId（项目ID）, level（级别）, message（消息）";
    }

    const newAlarmId = `alarm_${Date.now()}`;

    return `## 告警创建成功

✅ 新告警已创建：
- ID: ${newAlarmId}
- 项目: ${input.projectId}
- 级别: ${input.level}
- 消息: ${input.message}
${input.deviceId ? `- 设备: ${input.deviceId}` : ''}
- 状态: active
- 时间: ${new Date().toLocaleString('zh-CN')}`;
}
