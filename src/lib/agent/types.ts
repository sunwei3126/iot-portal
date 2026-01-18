import { Annotation, messagesStateReducer } from "@langchain/langgraph";
import type { BaseMessage } from "@langchain/core/messages";

/**
 * Agent 状态定义
 * 使用 LangGraph Annotation 定义状态结构
 */
export const AgentState = Annotation.Root({
    // 消息历史
    messages: Annotation<BaseMessage[]>({
        reducer: messagesStateReducer,
        default: () => [],
    }),
    // 当前执行步骤
    currentStep: Annotation<string>({
        reducer: (_, next) => next,
        default: () => "",
    }),
    // 是否需要人工确认
    requiresConfirmation: Annotation<boolean>({
        reducer: (_, next) => next,
        default: () => false,
    }),
    // 待确认的操作
    pendingAction: Annotation<PendingAction | null>({
        reducer: (_, next) => next,
        default: () => null,
    }),
});

export type AgentStateType = typeof AgentState.State;

/**
 * 待确认操作
 */
export interface PendingAction {
    type: "device_control" | "batch_operation";
    action: string;
    target: string;
    description: string;
    params: Record<string, unknown>;
}

/**
 * 工具执行结果
 */
export interface ToolResult<T = unknown> {
    success: boolean;
    data?: T;
    message: string;
    error?: string;
}

/**
 * 设备控制命令
 */
export interface DeviceCommand {
    action: "restart" | "configure" | "diagnose" | "shutdown";
    deviceId: string;
    projectId: string;
    params?: Record<string, unknown>;
    requiresConfirmation: boolean;
}

/**
 * 设备诊断结果
 */
export interface DiagnosticResult {
    deviceId: string;
    status: "healthy" | "warning" | "critical";
    issues: string[];
    recommendations: string[];
    metrics: {
        cpu?: number;
        memory?: number;
        temperature?: number;
        uptime?: number;
    };
}

/**
 * 维护建议
 */
export interface MaintenanceRecommendation {
    deviceId: string;
    projectName: string;
    urgency: "immediate" | "scheduled" | "optional";
    reason: string;
    suggestedAction: string;
    estimatedDowntime?: string;
}

/**
 * 数据分析结果
 */
export interface AnalysisResult {
    type: "anomaly" | "trend" | "prediction";
    findings: string[];
    recommendations: MaintenanceRecommendation[];
    visualData?: {
        type: "chart" | "table";
        data: unknown;
    };
}
