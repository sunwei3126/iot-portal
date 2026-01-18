"use client";

import { CopilotKit } from "@copilotkit/react-core";
import { CopilotSidebar } from "@copilotkit/react-ui";
import "@copilotkit/react-ui/styles.css";

interface CopilotProviderProps {
    children: React.ReactNode;
}

/**
 * CopilotKit Provider 封装
 * 配置 runtime URL 和 AI 助手界面
 */
export function CopilotProvider({ children }: CopilotProviderProps) {
    return (
        <CopilotKit runtimeUrl="/api/copilotkit">
            {children}
            <CopilotSidebar
                labels={{
                    title: "IoT 设备运维助手",
                    initial: "你好！我是 IoT 设备运维智能体，可以帮你：\n\n• 📊 查询设备和项目状态\n• 🔔 管理和分析告警\n• 📋 创建和跟踪工单\n• 🔧 控制和诊断设备\n• 📈 数据分析和维护建议\n\n有什么可以帮你的？",
                    placeholder: "输入你的问题...",
                    stopGenerating: "停止生成",
                    regenerateResponse: "重新生成",
                }}
                defaultOpen={false}
                clickOutsideToClose={true}
                className="copilot-sidebar"
            />
        </CopilotKit>
    );
}
