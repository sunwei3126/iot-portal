import { tool } from "@langchain/core/tools";
import { z } from "zod";
import type { PendingAction, DeviceCommand, DiagnosticResult } from "../types";

/**
 * 设备控制工具
 * ⚠️ 危险操作需要人工确认
 */
export const controlDeviceTool = tool(
    async (input): Promise<string> => {
        const { getMockProjects } = await import("@/lib/mock");
        const projects = await getMockProjects();

        // 验证项目存在
        const project = projects.find(p =>
            p.id === input.projectId ||
            p.name.toLowerCase().includes(input.projectId.toLowerCase()) ||
            p.code.toLowerCase() === input.projectId.toLowerCase()
        );

        if (!project) {
            return `❌ 未找到项目: ${input.projectId}。请检查项目ID或名称。`;
        }

        // 根据操作类型处理
        switch (input.action) {
            case "restart":
                return handleRestartDevice(project.name, input.deviceId, input.confirmed);

            case "configure":
                return handleConfigureDevice(project.name, input.deviceId, input.configParams, input.confirmed);

            case "diagnose":
                return handleDiagnoseDevice(project.name, input.deviceId);

            case "shutdown":
                return handleShutdownDevice(project.name, input.deviceId, input.confirmed);

            default:
                return "未知的设备控制操作";
        }
    },
    {
        name: "control_device",
        description: `控制设备：重启、配置、诊断、关机。⚠️ 危险操作需要用户确认。
    
使用流程：
1. 首次调用时不带 confirmed 参数，系统会返回确认请求
2. 用户确认后，再次调用并设置 confirmed=true 执行操作
3. diagnose 操作不需要确认`,
        schema: z.object({
            action: z.enum(["restart", "configure", "diagnose", "shutdown"])
                .describe("操作类型: restart-重启, configure-配置, diagnose-诊断, shutdown-关机"),
            projectId: z.string()
                .describe("项目ID或名称"),
            deviceId: z.string()
                .describe("设备ID（使用 'all' 表示所有设备）"),
            configParams: z.record(z.unknown()).optional()
                .describe("配置参数（configure 操作时使用）"),
            confirmed: z.boolean().optional()
                .describe("用户是否已确认执行危险操作"),
        }),
    }
);

function handleRestartDevice(projectName: string, deviceId: string, confirmed?: boolean): string {
    const isAllDevices = deviceId.toLowerCase() === "all";
    const targetDesc = isAllDevices ? "所有设备" : `设备 ${deviceId}`;

    if (!confirmed) {
        return `## ⚠️ 重启确认请求

**操作**: 重启设备
**项目**: ${projectName}
**目标**: ${targetDesc}

${isAllDevices ? '🔴 **警告**: 您即将重启该项目下的所有设备，这可能导致服务短暂中断。' : ''}

**预计影响**:
- 设备将离线约 30-60 秒
- 正在进行的数据采集将中断
- 重启后需要重新建立连接

---
**请回复"确认重启"以执行操作，或"取消"放弃。**`;
    }

    // 模拟执行重启
    const timestamp = new Date().toLocaleString('zh-CN');
    return `## ✅ 重启命令已发送

**项目**: ${projectName}
**目标**: ${targetDesc}
**执行时间**: ${timestamp}
**状态**: 命令已下发，等待设备响应

### 预计恢复时间
- 单设备: 约 30-60 秒
${isAllDevices ? '- 所有设备: 约 2-5 分钟（按顺序重启）' : ''}

💡 提示: 可以使用设备查询工具监控设备恢复状态。`;
}

function handleConfigureDevice(
    projectName: string,
    deviceId: string,
    configParams?: Record<string, unknown>,
    confirmed?: boolean
): string {
    if (!configParams || Object.keys(configParams).length === 0) {
        return `## ❌ 配置失败

需要提供配置参数 (configParams)。

**支持的配置项示例**:
- \`{ "samplingInterval": 60 }\` - 采样间隔(秒)
- \`{ "reportThreshold": 0.1 }\` - 上报阈值
- \`{ "powerMode": "low" }\` - 电源模式
- \`{ "networkTimeout": 30000 }\` - 网络超时(ms)`;
    }

    const configSummary = Object.entries(configParams)
        .map(([k, v]) => `  - ${k}: ${JSON.stringify(v)}`)
        .join('\n');

    if (!confirmed) {
        return `## ⚠️ 配置确认请求

**操作**: 修改设备配置
**项目**: ${projectName}
**设备**: ${deviceId}

**将要应用的配置**:
${configSummary}

**注意事项**:
- 配置变更可能需要设备重启才能生效
- 错误的配置可能导致设备异常

---
**请回复"确认配置"以执行操作，或"取消"放弃。**`;
    }

    return `## ✅ 配置已更新

**项目**: ${projectName}
**设备**: ${deviceId}
**时间**: ${new Date().toLocaleString('zh-CN')}

**已应用配置**:
${configSummary}

**状态**: 配置已下发，设备将在下次同步时应用新配置。`;
}

function handleDiagnoseDevice(projectName: string, deviceId: string): string {
    // 模拟诊断结果
    const diagnosis: DiagnosticResult = {
        deviceId,
        status: Math.random() > 0.7 ? "warning" : "healthy",
        issues: [],
        recommendations: [],
        metrics: {
            cpu: Math.floor(Math.random() * 40 + 20),
            memory: Math.floor(Math.random() * 50 + 30),
            temperature: Math.floor(Math.random() * 20 + 35),
            uptime: Math.floor(Math.random() * 72 + 24),
        },
    };

    // 根据指标生成问题
    if (diagnosis.metrics.cpu! > 50) {
        diagnosis.issues.push("CPU 使用率偏高");
        diagnosis.recommendations.push("考虑优化数据处理逻辑或增加采样间隔");
    }
    if (diagnosis.metrics.memory! > 70) {
        diagnosis.issues.push("内存使用率较高");
        diagnosis.recommendations.push("建议清理缓存或重启设备释放内存");
    }
    if (diagnosis.metrics.temperature! > 50) {
        diagnosis.status = "warning";
        diagnosis.issues.push("设备温度偏高");
        diagnosis.recommendations.push("检查设备通风情况，必要时增加散热措施");
    }
    if (diagnosis.metrics.uptime! > 168) {
        diagnosis.recommendations.push("设备已连续运行超过一周，建议安排维护重启");
    }

    const statusEmoji = {
        healthy: "🟢",
        warning: "🟡",
        critical: "🔴",
    };

    return `## 🔍 设备诊断报告

**项目**: ${projectName}
**设备**: ${deviceId}
**状态**: ${statusEmoji[diagnosis.status]} ${diagnosis.status === 'healthy' ? '健康' : diagnosis.status === 'warning' ? '需关注' : '异常'}
**诊断时间**: ${new Date().toLocaleString('zh-CN')}

### 实时指标
| 指标 | 数值 | 状态 |
|------|------|------|
| CPU 使用率 | ${diagnosis.metrics.cpu}% | ${diagnosis.metrics.cpu! > 50 ? '⚠️' : '✅'} |
| 内存使用率 | ${diagnosis.metrics.memory}% | ${diagnosis.metrics.memory! > 70 ? '⚠️' : '✅'} |
| 设备温度 | ${diagnosis.metrics.temperature}°C | ${diagnosis.metrics.temperature! > 50 ? '⚠️' : '✅'} |
| 连续运行 | ${diagnosis.metrics.uptime} 小时 | ${diagnosis.metrics.uptime! > 168 ? 'ℹ️' : '✅'} |

${diagnosis.issues.length > 0 ? `### 发现问题
${diagnosis.issues.map(i => `- ⚠️ ${i}`).join('\n')}` : '### 无异常发现\n设备运行状态良好。'}

${diagnosis.recommendations.length > 0 ? `### 建议
${diagnosis.recommendations.map(r => `- 💡 ${r}`).join('\n')}` : ''}`;
}

function handleShutdownDevice(projectName: string, deviceId: string, confirmed?: boolean): string {
    if (!confirmed) {
        return `## 🔴 关机确认请求

**操作**: 关闭设备
**项目**: ${projectName}
**设备**: ${deviceId}

⚠️ **严重警告**: 
- 关闭设备后需要现场人员手动启动
- 设备关闭期间无法采集任何数据
- 此操作不可远程撤销

---
**请回复"确认关机"以执行操作，或"取消"放弃。**`;
    }

    return `## ✅ 关机命令已发送

**项目**: ${projectName}
**设备**: ${deviceId}
**执行时间**: ${new Date().toLocaleString('zh-CN')}
**状态**: 命令已下发，设备将在 10 秒内关闭

⚠️ 提醒: 如需重新启动设备，请联系现场运维人员。`;
}
