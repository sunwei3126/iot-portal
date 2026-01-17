'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { AlertTriangle, Check, X, Filter, RefreshCw } from 'lucide-react';
import { useStore, Alarm } from '@/lib/store';

type AlarmLevel = 'critical' | 'warning' | 'info';
type AlarmStatus = 'active' | 'acknowledged' | 'resolved';

export default function AlarmsPage() {
  const { alarms, projects, refreshData } = useStore();
  const [selectedAlarms, setSelectedAlarms] = useState<Set<string>>(new Set());

  // Filter states
  const [filterLevel, setFilterLevel] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterProject, setFilterProject] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Filter alarms
  const filteredAlarms = alarms.filter((alarm) => {
    if (filterLevel !== 'all' && alarm.level !== filterLevel) return false;
    if (filterStatus !== 'all' && alarm.status !== filterStatus) return false;
    if (filterProject !== 'all' && alarm.projectId !== filterProject) return false;
    if (searchTerm && !alarm.message.toLowerCase().includes(searchTerm.toLowerCase()) && !alarm.projectName.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const getLevelBadge = (level: AlarmLevel) => {
    const variants = {
      critical: 'destructive',
      warning: 'secondary',
      info: 'outline',
    } as const;
    return <Badge variant={variants[level]}>{level === 'critical' ? '严重' : level === 'warning' ? '警告' : '提示'}</Badge>;
  };

  const getStatusBadge = (status: AlarmStatus) => {
    const styles = {
      active: 'bg-destructive/10 text-destructive border-destructive/20',
      acknowledged: 'bg-accent/10 text-accent border-accent/20',
      resolved: 'bg-primary/10 text-primary border-primary/20',
    };
    const labels = { active: '未处理', acknowledged: '已确认', resolved: '已解决' };
    return <Badge className={styles[status]}>{labels[status]}</Badge>;
  };

  const handleSelectAll = () => {
    if (selectedAlarms.size === filteredAlarms.length) {
      setSelectedAlarms(new Set());
    } else {
      setSelectedAlarms(new Set(filteredAlarms.map(a => a.id)));
    }
  };

  const handleSelect = (id: string) => {
    setSelectedAlarms(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleBatchAcknowledge = () => {
    console.log('Batch acknowledge:', Array.from(selectedAlarms));
    // Mock action
    setSelectedAlarms(new Set());
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    if (minutes > 0) return `${minutes}分钟前`;
    return '刚刚';
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <AlertTriangle className="h-8 w-8 text-destructive" />
            报警中心
          </h1>
          <p className="text-muted-foreground mt-1">集中管理跨项目报警信息</p>
        </div>
        <Button variant="outline" onClick={refreshData}>
          <RefreshCw className="h-4 w-4 mr-2" />
          刷新
        </Button>
      </div>

      {/* Filters */}
      <Card className="card-glow">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-center">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Input
                placeholder="搜索报警内容或项目..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
              <Filter className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>

            {/* Level Filter */}
            <Select value={filterLevel} onValueChange={setFilterLevel}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="级别" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部级别</SelectItem>
                <SelectItem value="critical">严重</SelectItem>
                <SelectItem value="warning">警告</SelectItem>
                <SelectItem value="info">提示</SelectItem>
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="active">未处理</SelectItem>
                <SelectItem value="acknowledged">已确认</SelectItem>
                <SelectItem value="resolved">已解决</SelectItem>
              </SelectContent>
            </Select>

            {/* Project Filter */}
            <Select value={filterProject} onValueChange={setFilterProject}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="项目" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部项目</SelectItem>
                {projects.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Batch Actions */}
            {selectedAlarms.size > 0 && (
              <div className="flex gap-2 ml-auto">
                <Button variant="outline" onClick={handleBatchAcknowledge}>
                  <Check className="h-4 w-4 mr-2" />
                  批量确认 ({selectedAlarms.size})
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Alarms Table */}
      <Card className="card-glow">
        <CardHeader>
          <CardTitle>报警列表 ({filteredAlarms.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40px]">
                  <Checkbox
                    checked={selectedAlarms.size === filteredAlarms.length && filteredAlarms.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead>时间</TableHead>
                <TableHead>项目</TableHead>
                <TableHead>设备</TableHead>
                <TableHead>级别</TableHead>
                <TableHead>报警内容</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAlarms.map((alarm) => (
                <TableRow key={alarm.id} className={alarm.status === 'active' ? 'bg-destructive/5' : ''}>
                  <TableCell>
                    <Checkbox
                      checked={selectedAlarms.has(alarm.id)}
                      onCheckedChange={() => handleSelect(alarm.id)}
                    />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatTime(alarm.createdAt)}
                  </TableCell>
                  <TableCell className="font-medium">{alarm.projectName}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{alarm.deviceId || '-'}</TableCell>
                  <TableCell>{getLevelBadge(alarm.level)}</TableCell>
                  <TableCell className="max-w-xs truncate">{alarm.message}</TableCell>
                  <TableCell>{getStatusBadge(alarm.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {alarm.status === 'active' && (
                        <>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-primary">
                            <Check className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-accent">
                        <AlertTriangle className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredAlarms.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    没有符合条件的报警
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
