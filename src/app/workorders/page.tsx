'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ClipboardList, Plus, User, Clock, AlertCircle, MoreHorizontal } from 'lucide-react';
import { useStore, WorkOrder, WorkOrderStatus } from '@/lib/store';

type Column = 'pending' | 'in-progress' | 'completed' | 'closed';

const columnConfig: Record<Column, { title: string; color: string }> = {
  pending: { title: '待处理', color: 'border-border' },
  'in-progress': { title: '处理中', color: 'border-primary' },
  completed: { title: '待确认', color: 'border-accent' },
  closed: { title: '已完成', color: 'border-muted-foreground' },
};

export default function WorkOrdersPage() {
  const { workOrders, refreshData } = useStore();
  const [filterProject, setFilterProject] = useState<string>('all');

  const filteredWorkOrders = workOrders.filter(wo =>
    filterProject === 'all' || wo.projectId === filterProject
  );

  const getPriorityBadge = (priority: string) => {
    const styles = {
      high: 'bg-destructive/10 text-destructive border-destructive/20',
      medium: 'bg-accent/10 text-accent border-accent/20',
      low: 'bg-muted/10 text-muted-foreground border-muted-foreground/20',
    };
    const labels = { high: '高', medium: '中', low: '低' };
    return <Badge className={styles[priority as keyof typeof styles]}>{labels[priority as keyof typeof labels]}</Badge>;
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    return '刚刚';
  };

  const formatDueDate = (date?: Date) => {
    if (!date) return '-';
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(hours / 24);

    if (days < 0) return `已超期 ${Math.abs(days)} 天`;
    if (days === 0) return '今天';
    if (days <= 2) return `${days}天后`;
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <ClipboardList className="h-8 w-8 text-primary" />
            工单调度
          </h1>
          <p className="text-muted-foreground mt-1">跨项目工单统一管理与派发</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              创建工单
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>创建新工单</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-muted-foreground">工单创建表单（待实现）</p>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <Select value={filterProject} onValueChange={setFilterProject}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="筛选项目" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部项目</SelectItem>
            <SelectItem value="1">智慧工厂-苏州</SelectItem>
            <SelectItem value="2">绿色园区-上海</SelectItem>
            <SelectItem value="3">数据中心-北京</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {(Object.keys(columnConfig) as Column[]).map((column) => (
          <div key={column} className="space-y-3">
            {/* Column Header */}
            <div className={`flex items-center justify-between p-3 rounded-lg bg-muted/50 border-l-4 ${columnConfig[column].color}`}>
              <h3 className="font-semibold">{columnConfig[column].title}</h3>
              <Badge variant="secondary">
                {filteredWorkOrders.filter(wo => wo.status === column).length}
              </Badge>
            </div>

            {/* Column Cards */}
            <div className="space-y-3 min-h-[400px]">
              {filteredWorkOrders
                .filter(wo => wo.status === column)
                .sort((a, b) => {
                  // Sort by priority first, then due date
                  const priorityOrder = { high: 0, medium: 1, low: 2 };
                  if (priorityOrder[a.priority as keyof typeof priorityOrder] !== priorityOrder[b.priority as keyof typeof priorityOrder]) {
                    return priorityOrder[a.priority as keyof typeof priorityOrder] - priorityOrder[b.priority as keyof typeof priorityOrder];
                  }
                  return (a.dueDate?.getTime() || Infinity) - (b.dueDate?.getTime() || Infinity);
                })
                .map((workOrder) => (
                  <WorkOrderCard key={workOrder.id} workOrder={workOrder} />
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WorkOrderCard({ workOrder }: { workOrder: WorkOrder }) {
  const { navigateToProject } = useStore();

  const getPriorityBadge = (priority: string) => {
    const styles = {
      high: 'bg-destructive/10 text-destructive border-destructive/20',
      medium: 'bg-accent/10 text-accent border-accent/20',
      low: 'bg-muted/10 text-muted-foreground border-muted-foreground/20',
    };
    const labels = { high: '高', medium: '中', low: '低' };
    return <Badge className={styles[priority as keyof typeof styles]}>{labels[priority as keyof typeof labels]}</Badge>;
  };

  const formatDueDate = (date?: Date) => {
    if (!date) return '-';
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(hours / 24);

    if (days < 0) return `已超期 ${Math.abs(days)} 天`;
    if (days === 0) return '今天';
    if (days <= 2) return `${days}天后`;
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <Card className={`card-glow cursor-pointer hover:border-accent transition-colors ${workOrder.priority === 'high' ? 'border-l-4 border-l-destructive' : ''}`}>
      <CardContent className="p-4 space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-medium text-sm line-clamp-2">{workOrder.title}</h4>
          <Button size="icon" variant="ghost" className="h-6 w-6 flex-shrink-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>

        {/* Project and Priority */}
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="text-xs">{workOrder.projectName}</Badge>
          {getPriorityBadge(workOrder.priority)}
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2">
          {workOrder.description}
        </p>

        {/* Related Alarms */}
        {workOrder.relatedAlarms && workOrder.relatedAlarms.length > 0 && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <AlertCircle className="h-3 w-3" />
            关联 {workOrder.relatedAlarms.length} 个报警
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border">
          <div className="flex items-center gap-1">
            {workOrder.assignee ? (
              <>
                <User className="h-3 w-3" />
                {workOrder.assignee}
              </>
            ) : (
              <span>未分配</span>
            )}
          </div>
          {workOrder.dueDate && (
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDueDate(workOrder.dueDate)}
            </div>
          )}
        </div>

        {/* Enter Project Button */}
        <Button
          size="sm"
          variant="outline"
          className="w-full"
          onClick={(e) => {
            e.stopPropagation();
            // Find project and navigate
            const { projects } = useStore.getState();
            const project = projects.find(p => p.id === workOrder.projectId);
            if (project) navigateToProject(project);
          }}
        >
          进入项目
        </Button>
      </CardContent>
    </Card>
  );
}
