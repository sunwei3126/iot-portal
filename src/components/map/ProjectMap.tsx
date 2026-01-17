'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, ExternalLink } from 'lucide-react';
import type { Project } from '@/lib/store';
import { useStore } from '@/lib/store';

// Import leaflet CSS
import 'leaflet/dist/leaflet.css';

const statusColors = {
  active: '#4CAF50',
  inactive: '#9ca3af',
  maintenance: '#FF9800',
} as const;

interface ProjectMapProps {
  projects: Project[];
}

export function ProjectMap({ projects }: ProjectMapProps) {
  const { navigateToProject } = useStore();
  const [L, setL] = useState<any>(null);
  const [MapContainer, setMapContainer] = useState<any>(null);
  const [TileLayer, setTileLayer] = useState<any>(null);
  const [Marker, setMarker] = useState<any>(null);
  const [Popup, setPopup] = useState<any>(null);
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);

  // Load leaflet only on client side
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Dynamic import all components to avoid SSR
      Promise.all([
        import('react-leaflet'),
        import('leaflet'),
      ]).then(([reactLeaflet, leaflet]) => {
        const { MapContainer: MC, TileLayer: TL, Marker: MR, Popup: PP } = reactLeaflet;
        setL(leaflet.default);
        setMapContainer(() => MC);
        setTileLayer(() => TL);
        setMarker(() => MR);
        setPopup(() => PP);

        // Fix default marker icon issue with Next.js
        const iconDefault = leaflet.default.Icon.Default.prototype as any;
        delete iconDefault._getIconUrl;
        leaflet.default.Icon.Default.mergeOptions({
          iconRetinaUrl: '/marker-icon-2x.png',
          iconUrl: '/marker-icon.png',
          shadowUrl: '/marker-shadow.png',
        });
      });
    }
  }, []);

  // Create custom icons for different project statuses
  const createStatusIcon = (color: string) => {
    if (!L) return null;
    return L.divIcon({
      className: 'custom-marker',
      html: `<div style="background-color: ${color}; width: 32px; height: 32px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
  };

  // Filter projects with coordinates
  const projectsWithLocation = projects.filter(p => p.latitude !== undefined && p.longitude !== undefined);

  if (!MapContainer || !L) {
    return (
      <Card className="card-glow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            项目分布地图
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[400px] w-full rounded-lg overflow-hidden flex items-center justify-center text-muted-foreground">
            加载地图...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-glow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          项目分布地图
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-[400px] w-full rounded-lg overflow-hidden">
          {projectsWithLocation.length > 0 ? (
            <MapContainer
              center={[35.8617, 104.1954]}
              zoom={4}
              style={{ height: '100%', width: '100%' }}
              className="dark-map"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {projectsWithLocation.map((project) => (
                <Marker
                  key={project.id}
                  position={[project.latitude!, project.longitude!]}
                  icon={createStatusIcon(statusColors[project.status])}
                  eventHandlers={{
                    mouseover: () => setHoveredProject(project),
                    mouseout: () => setHoveredProject(null),
                  }}
                >
                  <Popup>
                    <div className="p-2 min-w-[220px]">
                      <div className="font-semibold mb-2">{project.name}</div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">状态:</span>
                          <Badge variant={project.status === 'active' ? 'default' : 'secondary'}>
                            {project.status === 'active' ? '运行中' : project.status === 'maintenance' ? '维护中' : '已停用'}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">设备数:</span>
                          <span className="font-medium">{project.deviceCount}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">在线率:</span>
                          <span className={project.onlineRate >= 95 ? 'text-primary' : project.onlineRate >= 80 ? 'text-accent' : 'text-destructive'}>
                            {project.onlineRate}%
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">今日能耗:</span>
                          <span className="font-medium">{(project.energyUsage / 1000).toFixed(1)} kWh</span>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full mt-3"
                        onClick={() => navigateToProject(project)}
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        进入项目
                      </Button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              暂无项目位置信息
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 p-4 border-t border-border">
          <span className="text-sm text-muted-foreground">图例:</span>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: statusColors.active }} />
              <span className="text-xs">运行中</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: statusColors.maintenance }} />
              <span className="text-xs">维护中</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: statusColors.inactive }} />
              <span className="text-xs">已停用</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
