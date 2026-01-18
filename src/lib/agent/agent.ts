import { StateGraph, END, START } from "@langchain/langgraph";
import { ChatAnthropic } from "@langchain/anthropic";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { HumanMessage, AIMessage, SystemMessage, BaseMessage } from "@langchain/core/messages";
import { AgentState, AgentStateType } from "./types";
import { allTools } from "./tools";
import { DEVICE_OPS_AGENT_PROMPT, getCurrentTimeContext } from "./prompts";

/**
 * 创建设备运维智能体
 */
export function createDeviceOpsAgent() {
    // 初始化 Anthropic Claude
    const model = new ChatAnthropic({
        modelName: "claude-sonnet-4-20250514",
        temperature: 0,
        anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    });

    // 绑定工具到模型
    const modelWithTools = model.bindTools(allTools);

    // Agent 节点 - 调用 LLM 进行推理
    async function agentNode(state: AgentStateType): Promise<Partial<AgentStateType>> {
        const messages = state.messages;

        // 构建系统消息
        const systemMessage = new SystemMessage(
            `${DEVICE_OPS_AGENT_PROMPT}\n\n${getCurrentTimeContext()}`
        );

        // 调用模型
        const response = await modelWithTools.invoke([systemMessage, ...messages]);

        return {
            messages: [response],
            currentStep: "thinking",
        };
    }

    // 工具节点 - 执行工具调用
    const toolNode = new ToolNode(allTools);

    // 条件边 - 判断是否需要继续执行工具
    function shouldContinue(state: AgentStateType): "tools" | typeof END {
        const lastMessage = state.messages[state.messages.length - 1];

        // 检查是否有工具调用
        if (
            lastMessage &&
            "tool_calls" in lastMessage &&
            Array.isArray((lastMessage as AIMessage).tool_calls) &&
            (lastMessage as AIMessage).tool_calls!.length > 0
        ) {
            return "tools";
        }

        return END;
    }

    // 构建图
    const graph = new StateGraph(AgentState)
        .addNode("agent", agentNode)
        .addNode("tools", toolNode)
        .addEdge(START, "agent")
        .addConditionalEdges("agent", shouldContinue)
        .addEdge("tools", "agent");

    // 编译图
    const compiledGraph = graph.compile();

    return compiledGraph;
}

/**
 * 运行智能体
 */
export async function runAgent(
    userMessage: string,
    conversationHistory: BaseMessage[] = []
): Promise<{ messages: BaseMessage[]; finalResponse: string }> {
    const agent = createDeviceOpsAgent();

    const initialState: Partial<AgentStateType> = {
        messages: [...conversationHistory, new HumanMessage(userMessage)],
    };

    const result = await agent.invoke(initialState);

    // 获取最终响应
    const lastMessage = result.messages[result.messages.length - 1];
    const finalResponse = typeof lastMessage.content === "string"
        ? lastMessage.content
        : JSON.stringify(lastMessage.content);

    return {
        messages: result.messages,
        finalResponse,
    };
}

export { AgentState, type AgentStateType } from "./types";
