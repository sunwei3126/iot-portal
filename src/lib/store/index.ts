import { create } from 'zustand';

export type ProjectStatus = 'active' | 'inactive' | 'maintenance';

export interface Project {
  id: string;
  name: string;
  code: string;
  baseUrl: string;
  status: ProjectStatus;
  deviceCount: number;
  onlineRate: number;
  energyUsage: number; // kWh
  latitude?: number;
  longitude?: number;
}

export type AlarmLevel = 'critical' | 'warning' | 'info';
export type AlarmStatus = 'active' | 'acknowledged' | 'resolved';

export interface Alarm {
  id: string;
  projectId: string;
  projectName: string;
  sourceId: string;
  level: AlarmLevel;
  message: string;
  deviceId?: string;
  status: AlarmStatus;
  createdAt: Date;
}

export type WorkOrderStatus = 'pending' | 'in-progress' | 'completed' | 'closed';
export type WorkOrderPriority = 'high' | 'medium' | 'low';

export interface WorkOrder {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  description: string;
  status: WorkOrderStatus;
  priority: WorkOrderPriority;
  assignee?: string;
  dueDate?: Date;
  relatedAlarms?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface OverviewData {
  totalProjects: number;
  totalDevices: number;
  averageOnlineRate: number;
  dailyEnergyUsage: number;
  deviceDistribution: { name: string; value: number }[];
  alarmDistribution: { level: string; count: number; byProject: { project: string; count: number }[] }[];
  anomalyProjects: Project[];
}

interface AppState {
  // Current selected project
  selectedProjectId: string | null;
  setSelectedProjectId: (id: string | null) => void;

  // Mock data
  projects: Project[];
  alarms: Alarm[];
  workOrders: WorkOrder[];
  overviewData: OverviewData;

  // Actions
  refreshData: () => Promise<void>;
  navigateToProject: (project: Project) => void;
}

export const useStore = create<AppState>((set, get) => ({
  selectedProjectId: null,
  setSelectedProjectId: (id) => set({ selectedProjectId: id }),

  // Mock data - will be populated by mock data service
  projects: [],
  alarms: [],
  workOrders: [],
  overviewData: {
    totalProjects: 0,
    totalDevices: 0,
    averageOnlineRate: 0,
    dailyEnergyUsage: 0,
    deviceDistribution: [],
    alarmDistribution: [],
    anomalyProjects: [],
  },

  refreshData: async () => {
    // This will be connected to mock data service
    const { getMockOverview, getMockProjects, getMockAlarms, getMockWorkOrders } = await import('@/lib/mock');
    set({
      overviewData: await getMockOverview(),
      projects: await getMockProjects(),
      alarms: await getMockAlarms(),
      workOrders: await getMockWorkOrders(),
    });
  },

  navigateToProject: (project) => {
    // Navigate to the original platform with project parameter
    window.open(`${project.baseUrl}?project=${project.code}`, '_blank');
  },
}));
