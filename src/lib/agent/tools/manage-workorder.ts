import { tool } from "@langchain/core/tools";
import { z } from "zod";
import type { WorkOrder, WorkOrderStatus, WorkOrderPriority } from "@/lib/store";

/**
 * 工单管理工具
 * 支持创建、更新、分配、查询工单
 */
export const manageWorkOrderTool = tool(
    async (input): Promise<string> => {
        const { getMockWorkOrders, getMockProjects } = await import("@/lib/mock");

        const workOrders = await getMockWorkOrders();
        const projects = await getMockProjects();

        switch (input.action) {
            case "list":
                return formatWorkOrderList(workOrders, input);

            case "create":
                return createWorkOrder(input, projects);

            case "update":
                return updateWorkOrder(workOrders, input);

            case "assign":
                return assignWorkOrder(workOrders, input.workOrderId, input.assignee);

            case "stats":
                return getWorkOrderStats(workOrders);

            default:
                return "未知操作类型";
        }
    },
    {
        name: "manage_workorder",
        description: "管理工单：查询、创建、更新、分配工单。可以按状态、优先级、负责人筛选。",
        schema: z.object({
            action: z.enum(["list", "create", "update", "assign", "stats"])
                .describe("操作类型: list-查询, create-创建, update-更新, assign-分配, stats-统计"),
            status: z.enum(["pending", "in-progress", "completed", "closed"]).optional()
                .describe("工单状态筛选"),
            priority: z.enum(["high", "medium", "low"]).optional()
                .describe("优先级筛选"),
            assignee: z.string().optional()
                .describe("负责人筛选/分配"),
            workOrderId: z.string().optional()
                .describe("工单ID（更新/分配时必填）"),
            // 创建工单时的参数
            projectId: z.string().optional()
                .describe("项目ID（创建时必填）"),
            title: z.string().optional()
                .describe("工单标题（创建时必填）"),
            description: z.string().optional()
                .describe("工单描述"),
            relatedAlarms: z.array(z.string()).optional()
                .describe("关联告警ID列表"),
            dueDate: z.string().optional()
                .describe("截止日期 (YYYY-MM-DD)"),
            newStatus: z.enum(["pending", "in-progress", "completed", "closed"]).optional()
                .describe("新状态（更新时使用）"),
        }),
    }
);

function formatWorkOrderList(
    workOrders: WorkOrder[],
    filters: { status?: WorkOrderStatus; priority?: WorkOrderPriority; assignee?: string }
): string {
    let filtered = workOrders;

    if (filters.status) {
        filtered = filtered.filter(w => w.status === filters.status);
    }
    if (filters.priority) {
        filtered = filtered.filter(w => w.priority === filters.priority);
    }
    if (filters.assignee) {
        filtered = filtered.filter(w =>
            w.assignee?.toLowerCase().includes(filters.assignee!.toLowerCase())
        );
    }

    if (filtered.length === 0) {
        return "未找到符合条件的工单。";
    }

    const priorityEmoji: Record<WorkOrderPriority, string> = {
        high: "🔴",
        medium: "🟡",
        low: "🟢",
    };

    const statusText: Record<WorkOrderStatus, string> = {
        pending: "待处理",
        "in-progress": "进行中",
        completed: "已完成",
        closed: "已关闭",
    };

    const rows = filtered.slice(0, 15).map(w =>
        `| ${priorityEmoji[w.priority]} | ${w.projectName} | ${w.title.slice(0, 25)}${w.title.length > 25 ? '...' : ''} | ${statusText[w.status]} | ${w.assignee || '-'} | ${w.id.slice(0, 8)} |`
    );

    return `## 工单列表

| 优先级 | 项目 | 标题 | 状态 | 负责人 | ID |
|--------|------|------|------|--------|-----|
${rows.join('\n')}

共 ${filtered.length} 条工单${filtered.length > 15 ? '（显示前15条）' : ''}`;
}

function createWorkOrder(
    input: {
        projectId?: string;
        title?: string;
        description?: string;
        priority?: WorkOrderPriority;
        assignee?: string;
        relatedAlarms?: string[];
        dueDate?: string;
    },
    projects: { id: string; name: string }[]
): string {
    if (!input.projectId || !input.title) {
        return "创建工单需要提供: projectId（项目ID）, title（标题）";
    }

    const project = projects.find(p =>
        p.id === input.projectId ||
        p.name.includes(input.projectId!)
    );

    if (!project) {
        return `未找到项目: ${input.projectId}。请检查项目ID或名称。`;
    }

    const newWorkOrderId = `wo_${Date.now()}`;
    const priority = input.priority || "medium";

    return `## 工单创建成功

✅ 新工单已创建：
- **ID**: ${newWorkOrderId}
- **项目**: ${project.name}
- **标题**: ${input.title}
- **描述**: ${input.description || '无'}
- **优先级**: ${priority}
- **负责人**: ${input.assignee || '待分配'}
- **截止日期**: ${input.dueDate || '未设置'}
- **关联告警**: ${input.relatedAlarms?.length || 0} 条
- **状态**: pending
- **创建时间**: ${new Date().toLocaleString('zh-CN')}

${input.priority === 'high' ? '⚠️ 这是一个高优先级工单，建议立即分配处理。' : ''}`;
}

function updateWorkOrder(
    workOrders: WorkOrder[],
    input: {
        workOrderId?: string;
        newStatus?: WorkOrderStatus;
        priority?: WorkOrderPriority;
        description?: string;
    }
): string {
    if (!input.workOrderId) {
        return "更新工单需要提供 workOrderId。";
    }

    const workOrder = workOrders.find(w =>
        w.id === input.workOrderId ||
        w.id.startsWith(input.workOrderId!)
    );

    if (!workOrder) {
        return `未找到工单: ${input.workOrderId}`;
    }

    const updates: string[] = [];
    if (input.newStatus) updates.push(`状态: ${workOrder.status} → ${input.newStatus}`);
    if (input.priority) updates.push(`优先级: ${workOrder.priority} → ${input.priority}`);
    if (input.description) updates.push(`描述已更新`);

    if (updates.length === 0) {
        return "没有指定要更新的内容。";
    }

    return `## 工单更新成功

✅ 工单 ${workOrder.id} 已更新：
- **标题**: ${workOrder.title}
- **项目**: ${workOrder.projectName}

### 变更内容
${updates.map(u => `- ${u}`).join('\n')}

更新时间: ${new Date().toLocaleString('zh-CN')}`;
}

function assignWorkOrder(
    workOrders: WorkOrder[],
    workOrderId?: string,
    assignee?: string
): string {
    if (!workOrderId || !assignee) {
        return "分配工单需要提供: workOrderId（工单ID）, assignee（负责人）";
    }

    const workOrder = workOrders.find(w =>
        w.id === workOrderId ||
        w.id.startsWith(workOrderId)
    );

    if (!workOrder) {
        return `未找到工单: ${workOrderId}`;
    }

    const previousAssignee = workOrder.assignee || '无';

    return `## 工单分配成功

✅ 工单已分配：
- **工单**: ${workOrder.title}
- **项目**: ${workOrder.projectName}
- **原负责人**: ${previousAssignee}
- **新负责人**: ${assignee}

${workOrder.priority === 'high' ? '⚠️ 提醒：这是高优先级工单，请尽快处理。' : ''}`;
}

function getWorkOrderStats(workOrders: WorkOrder[]): string {
    const byStatus = {
        pending: workOrders.filter(w => w.status === "pending").length,
        "in-progress": workOrders.filter(w => w.status === "in-progress").length,
        completed: workOrders.filter(w => w.status === "completed").length,
        closed: workOrders.filter(w => w.status === "closed").length,
    };

    const byPriority = {
        high: workOrders.filter(w => w.priority === "high").length,
        medium: workOrders.filter(w => w.priority === "medium").length,
        low: workOrders.filter(w => w.priority === "low").length,
    };

    const overdueCount = workOrders.filter(w => {
        if (!w.dueDate || w.status === "completed" || w.status === "closed") return false;
        return new Date(w.dueDate) < new Date();
    }).length;

    const unassignedCount = workOrders.filter(w =>
        !w.assignee && w.status !== "completed" && w.status !== "closed"
    ).length;

    return `## 工单统计

### 按状态
| 状态 | 数量 |
|------|------|
| 待处理 | ${byStatus.pending} |
| 进行中 | ${byStatus["in-progress"]} |
| 已完成 | ${byStatus.completed} |
| 已关闭 | ${byStatus.closed} |

### 按优先级
| 优先级 | 数量 |
|--------|------|
| 🔴 高 | ${byPriority.high} |
| 🟡 中 | ${byPriority.medium} |
| 🟢 低 | ${byPriority.low} |

### 关注项
- ⚠️ 逾期工单: ${overdueCount}
- 📋 未分配: ${unassignedCount}

**总计**: ${workOrders.length} 条工单`;
}
