import type { Project, Alarm, WorkOrder, OverviewData } from '@/lib/store';

// Mock Projects
export const mockProjects: Project[] = [
  { id: '1', name: '智慧工厂-苏州', code: 'sz-factory', baseUrl: 'http://ssss.com', status: 'active', deviceCount: 128, onlineRate: 98.4, energyUsage: 45200, latitude: 31.2989, longitude: 120.5853 },
  { id: '2', name: '绿色园区-上海', code: 'sh-park', baseUrl: 'http://ssss.com', status: 'active', deviceCount: 256, onlineRate: 95.2, energyUsage: 78300, latitude: 31.2304, longitude: 121.4737 },
  { id: '3', name: '数据中心-北京', code: 'bj-dc', baseUrl: 'http://ssss.com', status: 'active', deviceCount: 512, onlineRate: 99.8, energyUsage: 156000, latitude: 39.9042, longitude: 116.4074 },
  { id: '4', name: '智能制造-深圳', code: 'sz-smart', baseUrl: 'http://ssss.com', status: 'active', deviceCount: 384, onlineRate: 92.7, energyUsage: 89400, latitude: 22.5431, longitude: 114.0579 },
  { id: '5', name: '能源中心-成都', code: 'cd-energy', baseUrl: 'http://ssss.com', status: 'maintenance', deviceCount: 192, onlineRate: 75.3, energyUsage: 32100, latitude: 30.5728, longitude: 104.0668 },
  { id: '6', name: '智慧楼宇-广州', code: 'gz-building', baseUrl: 'http://ssss.com', status: 'active', deviceCount: 96, onlineRate: 97.1, energyUsage: 18500, latitude: 23.1291, longitude: 113.2644 },
  { id: '7', name: '绿色工厂-杭州', code: 'hz-green', baseUrl: 'http://ssss.com', status: 'active', deviceCount: 168, onlineRate: 94.8, energyUsage: 52300, latitude: 30.2741, longitude: 120.1551 },
  { id: '8', name: '仓储物流-武汉', code: 'wh-logistics', baseUrl: 'http://ssss.com', status: 'active', deviceCount: 224, onlineRate: 88.5, energyUsage: 67800, latitude: 30.5928, longitude: 114.3055 },
  { id: '9', name: '智慧园区-南京', code: 'nj-park', baseUrl: 'http://ssss.com', status: 'inactive', deviceCount: 144, onlineRate: 0, energyUsage: 0, latitude: 32.0603, longitude: 118.7969 },
  { id: '10', name: '数据中心-西安', code: 'xa-dc', baseUrl: 'http://ssss.com', status: 'active', deviceCount: 384, onlineRate: 99.5, energyUsage: 112000, latitude: 34.3416, longitude: 108.9398 },
  { id: '11', name: '智能制造-重庆', code: 'cq-smart', baseUrl: 'http://ssss.com', status: 'active', deviceCount: 320, onlineRate: 91.2, energyUsage: 75600, latitude: 29.4316, longitude: 106.9123 },
  { id: '12', name: '能源中心-天津', code: 'tj-energy', baseUrl: 'http://ssss.com', status: 'active', deviceCount: 256, onlineRate: 96.4, energyUsage: 68300, latitude: 39.0842, longitude: 117.2010 },
];

// Mock Alarms
export const mockAlarms: Alarm[] = [
  { id: 'a1', projectId: '1', projectName: '智慧工厂-苏州', sourceId: 'al-001', level: 'critical', message: '温度传感器超限', deviceId: 'dev-001', status: 'active', createdAt: new Date(Date.now() - 3600000) },
  { id: 'a2', projectId: '2', projectName: '绿色园区-上海', sourceId: 'al-002', level: 'warning', message: '能耗异常波动', deviceId: 'dev-002', status: 'active', createdAt: new Date(Date.now() - 7200000) },
  { id: 'a3', projectId: '1', projectName: '智慧工厂-苏州', sourceId: 'al-003', level: 'warning', message: '设备离线', deviceId: 'dev-003', status: 'acknowledged', createdAt: new Date(Date.now() - 10800000) },
  { id: 'a4', projectId: '3', projectName: '数据中心-北京', sourceId: 'al-004', level: 'critical', message: 'UPS电源告警', deviceId: 'dev-004', status: 'active', createdAt: new Date(Date.now() - 1800000) },
  { id: 'a5', projectId: '4', projectName: '智能制造-深圳', sourceId: 'al-005', level: 'info', message: '系统升级完成', deviceId: 'dev-005', status: 'resolved', createdAt: new Date(Date.now() - 86400000) },
  { id: 'a6', projectId: '5', projectName: '能源中心-成都', sourceId: 'al-006', level: 'critical', message: '供电异常', deviceId: 'dev-006', status: 'active', createdAt: new Date(Date.now() - 900000) },
  { id: 'a7', projectId: '2', projectName: '绿色园区-上海', sourceId: 'al-007', level: 'warning', message: '网络延迟过高', deviceId: 'dev-007', status: 'active', createdAt: new Date(Date.now() - 5400000) },
  { id: 'a8', projectId: '6', projectName: '智慧楼宇-广州', sourceId: 'al-008', level: 'info', message: '定期巡检提醒', status: 'active', createdAt: new Date(Date.now() - 3600000) },
  { id: 'a9', projectId: '7', projectName: '绿色工厂-杭州', sourceId: 'al-009', level: 'warning', message: '设备维护到期', deviceId: 'dev-008', status: 'acknowledged', createdAt: new Date(Date.now() - 21600000) },
  { id: 'a10', projectId: '8', projectName: '仓储物流-武汉', sourceId: 'al-010', level: 'critical', message: '温度传感器故障', deviceId: 'dev-009', status: 'active', createdAt: new Date(Date.now() - 2700000) },
  { id: 'a11', projectId: '3', projectName: '数据中心-北京', sourceId: 'al-011', level: 'warning', message: '存储空间不足', deviceId: 'dev-010', status: 'active', createdAt: new Date(Date.now() - 6300000) },
  { id: 'a12', projectId: '10', projectName: '数据中心-西安', sourceId: 'al-012', level: 'info', message: '备份完成', status: 'resolved', createdAt: new Date(Date.now() - 172800000) },
];

// Mock Work Orders
export const mockWorkOrders: WorkOrder[] = [
  {
    id: 'wo1', projectId: '1', projectName: '智慧工厂-苏州',
    title: '更换温度传感器', description: '温度传感器dev-001读数异常，需要更换',
    status: 'in-progress', priority: 'high', assignee: '张工', dueDate: new Date(Date.now() + 86400000),
    relatedAlarms: ['a1'], createdAt: new Date(Date.now() - 3600000), updatedAt: new Date(Date.now() - 1800000),
  },
  {
    id: 'wo2', projectId: '2', projectName: '绿色园区-上海',
    title: '能耗异常排查', description: '园区能耗出现异常波动，需要排查原因',
    status: 'pending', priority: 'medium', assignee: '李工', dueDate: new Date(Date.now() + 172800000),
    relatedAlarms: ['a2'], createdAt: new Date(Date.now() - 7200000), updatedAt: new Date(Date.now() - 7200000),
  },
  {
    id: 'wo3', projectId: '3', projectName: '数据中心-北京',
    title: 'UPS电源检修', description: 'UPS电源告警，立即检修',
    status: 'in-progress', priority: 'high', assignee: '王工', dueDate: new Date(Date.now() + 3600000),
    relatedAlarms: ['a4'], createdAt: new Date(Date.now() - 1800000), updatedAt: new Date(Date.now() - 900000),
  },
  {
    id: 'wo4', projectId: '5', projectName: '能源中心-成都',
    title: '供电系统抢修', description: '供电异常，立即处理',
    status: 'in-progress', priority: 'high', assignee: '赵工', dueDate: new Date(Date.now() + 1800000),
    relatedAlarms: ['a6'], createdAt: new Date(Date.now() - 900000), updatedAt: new Date(Date.now() - 900000),
  },
  {
    id: 'wo5', projectId: '4', projectName: '智能制造-深圳',
    title: '网络优化', description: '网络延迟问题优化',
    status: 'completed', priority: 'low', assignee: '孙工', dueDate: new Date(Date.now() - 86400000),
    createdAt: new Date(Date.now() - 259200000), updatedAt: new Date(Date.now() - 86400000),
  },
  {
    id: 'wo6', projectId: '8', projectName: '仓储物流-武汉',
    title: '更换传感器', description: '温度传感器dev-009故障，需要更换',
    status: 'pending', priority: 'high', dueDate: new Date(Date.now() + 43200000),
    relatedAlarms: ['a10'], createdAt: new Date(Date.now() - 2700000), updatedAt: new Date(Date.now() - 2700000),
  },
  {
    id: 'wo7', projectId: '7', projectName: '绿色工厂-杭州',
    title: '设备维护', description: '设备dev-008定期维护',
    status: 'completed', priority: 'medium', assignee: '周工', dueDate: new Date(Date.now() - 86400000),
    relatedAlarms: ['a9'], createdAt: new Date(Date.now() - 21600000), updatedAt: new Date(Date.now() - 86400000),
  },
];

// Mock Overview Data
export const mockOverviewData: OverviewData = {
  totalProjects: 12,
  totalDevices: 3068,
  averageOnlineRate: 94.3,
  dailyEnergyUsage: 892500,
  deviceDistribution: [
    { name: '数据中心', value: 896 },
    { name: '智能制造', value: 704 },
    { name: '绿色园区', value: 400 },
    { name: '智慧工厂', value: 296 },
    { name: '能源中心', value: 448 },
    { name: '仓储物流', value: 224 },
    { name: '智慧楼宇', value: 96 },
  ],
  alarmDistribution: [
    {
      level: 'critical',
      count: 4,
      byProject: [
        { project: '智慧工厂-苏州', count: 1 },
        { project: '数据中心-北京', count: 1 },
        { project: '能源中心-成都', count: 1 },
        { project: '仓储物流-武汉', count: 1 },
      ],
    },
    {
      level: 'warning',
      count: 5,
      byProject: [
        { project: '绿色园区-上海', count: 2 },
        { project: '智慧工厂-苏州', count: 1 },
        { project: '绿色工厂-杭州', count: 1 },
        { project: '数据中心-北京', count: 1 },
      ],
    },
    {
      level: 'info',
      count: 3,
      byProject: [
        { project: '智能制造-深圳', count: 1 },
        { project: '智慧楼宇-广州', count: 1 },
        { project: '数据中心-西安', count: 1 },
      ],
    },
  ],
  anomalyProjects: mockProjects.filter(p => p.status === 'maintenance' || p.onlineRate < 90),
};

// Export getter functions with simulated delay
export const getMockOverview = async (): Promise<OverviewData> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  return mockOverviewData;
};

export const getMockProjects = async (): Promise<Project[]> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  return mockProjects;
};

export const getMockAlarms = async (): Promise<Alarm[]> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  return mockAlarms;
};

export const getMockWorkOrders = async (): Promise<WorkOrder[]> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  return mockWorkOrders;
};

// Mock API for filtering
export const getMockAlarmsByFilter = async (filters: {
  projectIds?: string[];
  levels?: string[];
  statuses?: string[];
}): Promise<Alarm[]> => {
  await new Promise(resolve => setTimeout(resolve, 200));
  let alarms = [...mockAlarms];

  if (filters.projectIds?.length) {
    alarms = alarms.filter(a => filters.projectIds!.includes(a.projectId));
  }
  if (filters.levels?.length) {
    alarms = alarms.filter(a => filters.levels!.includes(a.level));
  }
  if (filters.statuses?.length) {
    alarms = alarms.filter(a => filters.statuses!.includes(a.status));
  }

  return alarms;
};

export const getMockWorkOrdersByStatus = async (status?: string): Promise<WorkOrder[]> => {
  await new Promise(resolve => setTimeout(resolve, 200));
  if (status) {
    return mockWorkOrders.filter(wo => wo.status === status);
  }
  return mockWorkOrders;
};
