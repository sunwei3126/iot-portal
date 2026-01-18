import {
    CopilotRuntime,
    copilotRuntimeNextJSAppRouterEndpoint,
    langGraphPlatformEndpoint,
} from "@copilotkit/runtime";
import { NextRequest } from "next/server";
import { createDeviceOpsAgent, DEVICE_OPS_AGENT_PROMPT, getCurrentTimeContext, allTools } from "@/lib/agent";

/**
 * CopilotKit API 端点
 * 集成 LangGraph 设备运维智能体
 */
export const POST = async (req: NextRequest) => {
    // 创建 LangGraph agent
    const agent = createDeviceOpsAgent();

    const runtime = new CopilotRuntime({
        remoteEndpoints: [],
    });

    const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
        runtime,
        serviceAdapter: {
            model: "claude-sonnet-4-20250514",
            tools: allTools,
            systemPrompt: `${DEVICE_OPS_AGENT_PROMPT}\n\n${getCurrentTimeContext()}`,
        } as never, // Type workaround for CopilotKit
        endpoint: "/api/copilotkit",
    });

    return handleRequest(req);
};

// 支持 Edge Runtime
export const runtime = "nodejs";
