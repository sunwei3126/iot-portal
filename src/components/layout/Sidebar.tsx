'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, AlertTriangle, ClipboardList, Building2, Settings, LogOut, ChevronLeft, ChevronRight, RefreshCw, Activity, X, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStore } from '@/lib/store';
import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

const navItems = [
  { href: '/overview', label: '全局概览', icon: LayoutDashboard, count: null },
  { href: '/alarms', label: '报警中心', icon: AlertTriangle, countKey: 'activeAlarms' },
  { href: '/workorders', label: '工单调度', icon: ClipboardList, countKey: 'pendingWorkOrders' },
  { href: '/projects', label: '项目管理', icon: Building2, count: null },
];

export function Sidebar({ onWidthChange }: { onWidthChange: (width: number) => void }) {
  const pathname = usePathname();
  const { refreshData, alarms, workOrders } = useStore();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) {
        onWidthChange(0);
      } else if (isCollapsed) {
        onWidthChange(80);
      } else {
        onWidthChange(256);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isCollapsed, onWidthChange]);

  const activeAlarmsCount = alarms.filter(a => a.status === 'active').length;
  const pendingWorkOrdersCount = workOrders.filter(w => w.status === 'pending').length;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshData();
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const SidebarContent = () => (
    <>
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b border-border px-4">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="relative">
              <Activity className="h-6 w-6 text-primary" />
              <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-accent animate-pulse" />
            </div>
            <h1 className="text-lg font-bold text-primary">IoT 门户</h1>
          </div>
        )}
        {isCollapsed && !isMobile && (
          <div className="mx-auto relative">
            <Activity className="h-6 w-6 text-primary" />
            <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-accent animate-pulse" />
          </div>
        )}
        {!isMobile && (
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={cn(
              'p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-all',
              isCollapsed && 'mx-auto'
            )}
            aria-label={isCollapsed ? '展开侧边栏' : '收起侧边栏'}
          >
            {isCollapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </button>
        )}
        {isMobile && (
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className={cn('p-2 space-y-1', isCollapsed && !isMobile ? 'px-2' : 'p-4')}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          const count = item.countKey === 'activeAlarms' ? activeAlarmsCount
            : item.countKey === 'pendingWorkOrders' ? pendingWorkOrdersCount
            : 0;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => isMobile && setIsMobileMenuOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-lg transition-all duration-200 group relative',
                (isCollapsed && !isMobile) ? 'justify-center px-3 py-3' : 'px-4 py-3',
                isActive
                  ? 'bg-primary/10 text-primary border border-primary/30 shadow-sm'
                  : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground border border-transparent'
              )}
              title={(isCollapsed && !isMobile) ? item.label : undefined}
            >
              <div className={cn(
                'relative',
                isActive && 'text-primary'
              )}>
                <Icon className={cn('h-5 w-5', isActive && 'scale-110 transition-transform')} />
                {isActive && !isCollapsed && (
                  <div className="absolute inset-0 bg-primary/20 blur-md rounded-lg" />
                )}
              </div>
              {!isCollapsed && (
                <>
                  <span className="font-medium flex-1">{item.label}</span>
                  {count > 0 && (
                    <span className={cn(
                      'text-xs font-semibold px-2 py-0.5 rounded-full',
                      isActive ? 'bg-primary text-primary-foreground' : 'bg-destructive text-destructive-foreground'
                    )}>
                      {count}
                    </span>
                  )}
                </>
              )}
              {!isCollapsed && (
                <div className={cn(
                  'absolute left-0 top-1/2 -translate-y-1/2 w-1 h-0 rounded-r-full transition-all duration-200',
                  isActive ? 'h-8 bg-primary' : 'h-0'
                )} />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className={cn(
        'absolute bottom-0 left-0 right-0 border-t border-border space-y-2',
        (isCollapsed && !isMobile) ? 'p-2' : 'p-4'
      )}>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className={cn(
            'w-full flex items-center gap-3 rounded-lg transition-all duration-200 group',
            (isCollapsed && !isMobile) ? 'justify-center px-3 py-3' : 'px-4 py-3',
            'text-muted-foreground hover:bg-muted/80 hover:text-foreground disabled:opacity-50'
          )}
          title={(isCollapsed && !isMobile) ? '刷新数据' : undefined}
        >
          <RefreshCw className={cn('h-5 w-5', isRefreshing && 'animate-spin')} />
          {!isCollapsed && <span>刷新数据</span>}
        </button>
        <Link
          href="/"
          className={cn(
            'w-full flex items-center gap-3 rounded-lg transition-all duration-200 group',
            (isCollapsed && !isMobile) ? 'justify-center px-3 py-3' : 'px-4 py-3',
            'text-muted-foreground hover:bg-destructive/10 hover:text-destructive'
          )}
          title={(isCollapsed && !isMobile) ? '退出登录' : undefined}
        >
          <LogOut className="h-5 w-5" />
          {!isCollapsed && <span>退出登录</span>}
        </Link>
      </div>
    </>
  );

  // Mobile version with Sheet
  if (isMobile) {
    return (
      <>
        {/* Mobile Header */}
        <header className="lg:hidden fixed top-0 left-0 right-0 h-16 border-b border-border bg-card/80 backdrop-blur-sm z-40">
          <div className="flex h-full items-center justify-between px-4">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <button className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-all">
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <SidebarContent />
              </SheetContent>
            </Sheet>
            <div className="flex items-center gap-2">
              <Activity className="h-6 w-6 text-primary" />
              <h1 className="text-lg font-bold text-primary">IoT 门户</h1>
            </div>
            <div className="w-8" /> {/* Spacer for balance */}
          </div>
        </header>
      </>
    );
  }

  // Desktop version
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen border-r border-border bg-card transition-all duration-300 ease-in-out',
        isCollapsed ? 'w-20' : 'w-64'
      )}
    >
      <SidebarContent />
    </aside>
  );
}
