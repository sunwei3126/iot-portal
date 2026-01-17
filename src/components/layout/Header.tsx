'use client';

import { Bell, Activity, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useStore } from '@/lib/store';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  AlertTriangle,
  ClipboardList,
  Building2,
} from 'lucide-react';

interface Notification {
  id: string;
  type: 'alarm' | 'workorder' | 'system';
  title: string;
  message: string;
  time: string;
  read: boolean;
  priority: 'high' | 'medium' | 'low';
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'alarm',
    title: '严重报警',
    message: '智慧工厂-苏州 - 设备温度异常',
    time: '2分钟前',
    read: false,
    priority: 'high',
  },
  {
    id: '2',
    type: 'workorder',
    title: '新工单',
    message: '工单 #1234 已分配给您',
    time: '15分钟前',
    read: false,
    priority: 'medium',
  },
  {
    id: '3',
    type: 'system',
    title: '系统通知',
    message: '数据同步已完成',
    time: '1小时前',
    read: true,
    priority: 'low',
  },
];

const navItems = [
  { href: '/overview', label: '全局概览', icon: LayoutDashboard, countKey: 'activeAlarms' },
  { href: '/alarms', label: '报警中心', icon: AlertTriangle, countKey: 'pendingWorkOrders' },
  { href: '/workorders', label: '工单调度', icon: ClipboardList, countKey: null },
  { href: '/projects', label: '项目管理', icon: Building2, countKey: null },
];

export function Header({ sidebarWidth, isMobile }: { sidebarWidth: number; isMobile: boolean }) {
  const pathname = usePathname();
  const { alarms, workOrders } = useStore();
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeAlarmsCount = alarms.filter(a => a.status === 'active').length;
  const pendingWorkOrdersCount = workOrders.filter(w => w.status === 'pending').length;
  const unreadNotifications = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n =>
      n.id === id ? { ...n, read: true } : n
    ));
  };

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 border-b border-border bg-card/80 backdrop-blur-sm z-30 transition-all duration-300 ease-in-out h-16'
        )}
      >
        <div className="flex h-full items-center justify-between px-6">
          {/* Left: Logo */}
          <div className="flex items-center gap-4">
            {/* Mobile menu trigger */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <div className="flex h-16 items-center justify-between border-b border-border px-4">
                  <div className="flex items-center gap-2">
                    <Activity className="h-6 w-6 text-primary" />
                    <h1 className="text-lg font-bold text-primary">IoT 门户</h1>
                  </div>
                </div>
                <nav className="p-4 space-y-2">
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
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                          isActive
                            ? 'bg-primary/10 text-primary border border-primary/30'
                            : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                        )}
                      >
                        <Icon className={cn('h-5 w-5', isActive && 'scale-110')} />
                        <span className="font-medium">{item.label}</span>
                        {count > 0 && (
                          <Badge variant={isActive ? 'default' : 'destructive'} className="ml-auto text-xs px-1.5 py-0 h-5">
                            {count}
                          </Badge>
                        )}
                      </Link>
                    );
                  })}
                </nav>
              </SheetContent>
            </Sheet>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Activity className="h-6 w-6 text-primary" />
                <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-accent animate-pulse" />
              </div>
              <h1 className="text-lg font-bold text-primary">IoT 门户</h1>
            </div>
          </div>

          {/* Center: Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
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
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 group relative',
                    isActive
                      ? 'bg-primary/10 text-primary border border-primary/30'
                      : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                  )}
                >
                  <Icon className={cn('h-4 w-4', isActive && 'scale-110')} />
                  <span className="font-medium">{item.label}</span>
                  {count > 0 && (
                    <Badge variant={isActive ? 'default' : 'destructive'} className="text-xs px-1.5 py-0 h-5">
                      {count}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </nav>

        {/* Right: Notifications & User */}
        <div className="flex items-center gap-2 sm:gap-4">
          <DropdownMenu open={showNotifications} onOpenChange={setShowNotifications}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-xs text-destructive-foreground animate-pulse">
                    {unreadNotifications}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <div className="flex items-center justify-between p-4">
                <DropdownMenuLabel>通知</DropdownMenuLabel>
                {unreadNotifications > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 text-xs text-primary hover:text-primary/80"
                    onClick={markAllAsRead}
                  >
                    全部已读
                  </Button>
                )}
              </div>
              <DropdownMenuSeparator />
              <ScrollArea className="max-h-96">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-sm">
                    暂无通知
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={cn(
                        'flex gap-3 p-3 hover:bg-accent/50 transition-colors cursor-pointer',
                        !notification.read && 'bg-accent/30'
                      )}
                      onClick={() => markAsRead(notification.id)}
                    >
                      <div className={cn(
                        'mt-0.5 h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0',
                        notification.type === 'alarm' && 'bg-destructive/10 text-destructive',
                        notification.type === 'workorder' && 'bg-primary/10 text-primary',
                        notification.type === 'system' && 'bg-accent/10 text-accent'
                      )}>
                        {notification.type === 'alarm' && <AlertTriangle className="h-4 w-4" />}
                        {notification.type === 'workorder' && <ClipboardList className="h-4 w-4" />}
                        {notification.type === 'system' && <Activity className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={cn(
                            'text-sm font-medium',
                            !notification.read && 'text-foreground'
                          )}>
                            {notification.title}
                          </p>
                          {!notification.read && (
                            <div className="mt-0.5 h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {notification.message}
                        </p>
                        <p className="text-xs text-muted-foreground/70 mt-1">
                          {notification.time}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </ScrollArea>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    管
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium hidden sm:inline">管理员</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>我的账户</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>个人设置</DropdownMenuItem>
              <DropdownMenuItem>系统设置</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">退出登录</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
    </>
  );
}
