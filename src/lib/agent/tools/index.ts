/**
 * 设备运维智能体工具集
 * 导出所有可用工具
 */

export { queryDevicesTool } from "./query-devices";
export { manageAlarmTool } from "./manage-alarm";
export { manageWorkOrderTool } from "./manage-workorder";
export { controlDeviceTool } from "./control-device";
export { analyzeDataTool } from "./analyze-data";

import { queryDevicesTool } from "./query-devices";
import { manageAlarmTool } from "./manage-alarm";
import { manageWorkOrderTool } from "./manage-workorder";
import { controlDeviceTool } from "./control-device";
import { analyzeDataTool } from "./analyze-data";

/**
 * 所有工具列表
 */
export const allTools = [
    queryDevicesTool,
    manageAlarmTool,
    manageWorkOrderTool,
    controlDeviceTool,
    analyzeDataTool,
];
