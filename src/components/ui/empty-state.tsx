import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className
}: EmptyStateProps) {
  return (
    <div className={cn(
      'flex flex-col items-center justify-center p-8 text-center',
      className
    )}>
      {Icon && (
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <Icon className="h-8 w-8 text-muted-foreground" />
        </div>
      )}
      <h3 className="text-lg font-medium text-foreground mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground mb-4 max-w-sm">{description}</p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

interface EmptyTableProps extends EmptyStateProps {
  colSpan?: number;
}

export function EmptyTable({ colSpan = 1, ...props }: EmptyTableProps) {
  return (
    <tr>
      <td colSpan={colSpan} className="p-8">
        <EmptyState {...props} />
      </td>
    </tr>
  );
}

interface EmptyListProps extends EmptyStateProps {}

export function EmptyList({ ...props }: EmptyListProps) {
  return (
    <div className="w-full">
      <EmptyState {...props} />
    </div>
  );
}

// Pre-configured empty states for common scenarios
import { Inbox, Search, AlertTriangle, ClipboardList, Building2 } from 'lucide-react';

export const EmptyStates = {
  NoData: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={Inbox}
      title="暂无数据"
      description="当前页面没有可显示的内容"
      {...props}
    />
  ),

  NoResults: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={Search}
      title="未找到结果"
      description="请尝试调整搜索条件或筛选器"
      {...props}
    />
  ),

  NoAlarms: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={AlertTriangle}
      title="暂无报警"
      description="所有系统运行正常，没有未处理的报警"
      {...props}
    />
  ),

  NoWorkOrders: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={ClipboardList}
      title="暂无工单"
      description="当前没有待处理的工单"
      {...props}
    />
  ),

  NoProjects: (props?: Partial<EmptyStateProps>) => (
    <EmptyState
      icon={Building2}
      title="暂无项目"
      description="还没有创建任何项目"
      {...props}
    />
  ),
};
