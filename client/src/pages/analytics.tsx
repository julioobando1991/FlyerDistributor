import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../components/ui/tooltip';
import { MapContainer, TileLayer, useMap, CircleMarker, Tooltip as LeafletTooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import MarkerClusterGroup from '@changey/react-leaflet-markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';

const PAGE_LABELS: Record<string, string> = {
  '/': 'Inicio',
  '/admin': 'Login Admin',
  '/admin/dashboard': 'Dashboard',
  '/admin/inquiries': 'Consultas',
  '/admin/analytics': 'Analítica',
};

function simplifySelector(selector: string) {
  if (!selector) return '';
  // Solo el primer tag y hasta 2 clases
  const match = selector.match(/^(\w+)(#[\w-]+)?((\.[\w-]+){0,2})?/);
  return match ? match[0] : selector.split('>')[0];
}

function getElementType(selector: string) {
  if (!selector) return '';
  const tag = selector.split(/[#. >]/)[0];
  switch (tag) {
    case 'button': return 'Botón';
    case 'a': return 'Enlace';
    case 'input': return 'Input';
    case 'svg': return 'Icono';
    case 'div': return 'Div';
    case 'form': return 'Formulario';
    case 'ul': return 'Lista';
    case 'li': return 'Item Lista';
    case 'h1': case 'h2': case 'h3': return 'Título';
    default: return tag.charAt(0).toUpperCase() + tag.slice(1);
  }
}

function getHeatColor(count: number, max: number) {
  if (max === 0) return '#fff';
  const percent = count / max;
  if (percent > 0.7) return '#ff3b30'; // rojo
  if (percent > 0.4) return '#ff9500'; // naranja
  if (percent > 0.15) return '#ffe082'; // amarillo claro
  return '#fff'; // blanco
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastInquiryId, setLastInquiryId] = useState<string | null>(null);
  const [hasNewInquiry, setHasNewInquiry] = useState(false);

  useEffect(() => {
    fetchAnalytics();
    // eslint-disable-next-line
  }, []);

  // Polling cada 30 segundos para nuevas consultas
  useEffect(() => {
    const interval = setInterval(async () => {
      const token = localStorage.getItem('adminToken');
      if (!token) return;
      const response = await fetch('/api/admin/inquiries', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) return;
      const data = await response.json();
      if (data.inquiries && data.inquiries.length > 0) {
        if (lastInquiryId && data.inquiries[0].id !== lastInquiryId) {
          setHasNewInquiry(true);
        }
      }
    }, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, [lastInquiryId]);

  // Guardar el último id al cargar
  useEffect(() => {
    const fetchLatest = async () => {
      const token = localStorage.getItem('adminToken');
      if (!token) return;
      const response = await fetch('/api/admin/inquiries', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) return;
      const data = await response.json();
      if (data.inquiries && data.inquiries.length > 0) {
        setLastInquiryId(data.inquiries[0].id);
        setHasNewInquiry(false);
      }
    };
    fetchLatest();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setError('No autorizado');
        setLoading(false);
        return;
      }
      const response = await fetch('/api/admin/analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Error al obtener analítica');
      const data = await response.json();
      setAnalytics(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    window.location.href = '/admin';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando analítica...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={() => window.location.href = '/admin'}>
            Volver al login
          </Button>
        </div>
      </div>
    );
  }

  // Para heatmap: obtener el máximo de clicks
  const maxClicks = analytics && analytics.clicks.length > 0 ? Math.max(...analytics.clicks.map((r: any) => r.count)) : 0;

  // Mapa de calor geográfico: puntos
  const geoPoints = analytics?.geoPoints || [];
  const hasGeo = geoPoints.length > 0;

  // Scroll: datos para gráficos
  const scrolls = analytics?.scrolls || [];

  // Dispositivo: visitas por tipo
  const deviceCounts = { mobile: 0, desktop: 0 };
  if (analytics && analytics.pageviews) {
    analytics.pageviews.forEach((pv: any) => {
      // Buscar eventos pageview con details.device
      if (pv.device === 'mobile') deviceCounts.mobile += pv.count || 1;
      else if (pv.device === 'desktop') deviceCounts.desktop += pv.count || 1;
    });
  }
  // Alternativamente, si los pageviews no tienen device, agrupar por details.device de los eventos
  if (analytics && analytics.rawEvents) {
    analytics.rawEvents.filter((e: any) => e.type === 'pageview').forEach((e: any) => {
      if (e.details?.device === 'mobile') deviceCounts.mobile++;
      else if (e.details?.device === 'desktop') deviceCounts.desktop++;
    });
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Analítica y Mapa de Calor</h1>
                <p className="text-gray-600">Estadísticas de interacción y visitas</p>
              </div>
              <div className="flex items-center space-x-4">
                <Button variant="outline" onClick={() => window.location.href = '/admin/dashboard'}>
                  Dashboard
                </Button>
                <Button variant="outline" onClick={() => window.location.href = '/admin/inquiries'}>
                  Ver Consultas
                </Button>
                {hasNewInquiry && (
                  <span className="inline-block bg-red-500 text-white text-xs rounded-full px-2 py-0.5 animate-bounce">¡Nueva!</span>
                )}
                <Button variant="outline" onClick={async () => {
                  const token = localStorage.getItem('adminToken');
                  if (!token) return alert('No autorizado');
                  const res = await fetch('/api/admin/export-analytics', {
                    headers: { 'Authorization': `Bearer ${token}` }
                  });
                  if (!res.ok) return alert('Error al exportar CSV');
                  const blob = await res.blob();
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'analytics.csv';
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  window.URL.revokeObjectURL(url);
                }}>
                  Exportar CSV
                </Button>
                <Button variant="destructive" onClick={handleLogout}>
                  Cerrar Sesión
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardHeader>
              <CardTitle>Analítica de Visitas y Comportamiento</CardTitle>
            </CardHeader>
            <CardContent>
              {!analytics ? (
                <div className="text-center text-gray-400">Cargando analítica...</div>
              ) : (
                <div className="space-y-8">
                  {/* Visitas por página */}
                  <div>
                    <h3 className="font-semibold mb-2">Visitas por Página</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={analytics.pageviews.map((p: any) => ({ ...p, page: PAGE_LABELS[p.page] || p.page }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="page" />
                        <YAxis allowDecimals={false} />
                        <RechartsTooltip />
                        <Bar dataKey="count" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Tiempo promedio en página */}
                  <div>
                    <h3 className="font-semibold mb-2">Tiempo Promedio en Página <span className="text-xs text-gray-500">(segundos)</span></h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={analytics.times.map((t: any) => ({ ...t, page: PAGE_LABELS[t.page] || t.page, avgDuration: t.avgDuration / 1000 }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="page" />
                        <YAxis allowDecimals={false} />
                        <RechartsTooltip />
                        <Bar dataKey="avgDuration" fill="#00C49F" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Profundidad de scroll promedio */}
                  <div>
                    <h3 className="font-semibold mb-2">Profundidad de Scroll Promedio</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={scrolls.map((s: any) => ({ ...s, page: PAGE_LABELS[s.page] || s.page }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="page" />
                        <YAxis allowDecimals={false} />
                        <RechartsTooltip />
                        <Bar dataKey="avgScroll" fill="#FFBB28" name="Promedio (px)" />
                        <Bar dataKey="avgScrollPercent" fill="#8884d8" name="Promedio (%)" />
                      </BarChart>
                    </ResponsiveContainer>
                    <div className="text-xs text-gray-500 mt-2">* Amarillo: promedio en píxeles, Azul: promedio en porcentaje de scroll visto.</div>
                  </div>

                  {/* Heatmap de clicks por selector */}
                  <div>
                    <h3 className="font-semibold mb-2">Mapa de Calor de Clicks (por elemento y página)</h3>
                    <div className="overflow-x-auto">
                      <table className="min-w-full border text-xs">
                        <thead>
                          <tr className="bg-gray-100">
                            <th className="border px-2 py-1">Página</th>
                            <th className="border px-2 py-1">Elemento</th>
                            <th className="border px-2 py-1">Tipo</th>
                            <th className="border px-2 py-1">Clicks</th>
                          </tr>
                        </thead>
                        <tbody>
                          {analytics.clicks.map((row: any, i: number) => (
                            <tr key={i} style={{ background: getHeatColor(row.count, maxClicks) }}>
                              <td className="border px-2 py-1">{PAGE_LABELS[row.page] || row.page}</td>
                              <td className="border px-2 py-1 font-mono truncate max-w-xs">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span>{simplifySelector(row.selector)}</span>
                                  </TooltipTrigger>
                                  <TooltipContent side="top" className="max-w-lg break-all">
                                    {row.selector}
                                  </TooltipContent>
                                </Tooltip>
                              </td>
                              <td className="border px-2 py-1">{getElementType(row.selector)}</td>
                              <td className="border px-2 py-1 text-center font-bold">{row.count}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="text-xs text-gray-500 mt-2">* Color más intenso = más clicks. Pasa el mouse para ver el selector completo.</div>
                  </div>

                  {/* Mapa de calor geográfico */}
                  <div>
                    <h3 className="font-semibold mb-2">Mapa de Calor Geográfico de Visitas</h3>
                    <div className="w-full h-[400px] rounded-lg overflow-hidden border">
                      {hasGeo ? (
                        <MapContainer center={[40.4168, -3.7038]} zoom={3} style={{ height: '100%', width: '100%' }} scrollWheelZoom={true}>
                          <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          />
                          <MarkerClusterGroup>
                            {geoPoints.map((point: any, i: number) => (
                              <CircleMarker
                                key={i}
                                center={[point.lat, point.lon]}
                                radius={10}
                                pathOptions={{ color: '#ff3b30', fillColor: '#ff9500', fillOpacity: 0.5 }}
                              >
                                <LeafletTooltip direction="top" offset={[0, -8]} opacity={1} permanent={false}>
                                  {point.city ? `${point.city}, ` : ''}{point.country || ''}
                                </LeafletTooltip>
                              </CircleMarker>
                            ))}
                          </MarkerClusterGroup>
                        </MapContainer>
                      ) : (
                        <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                          No hay datos de visitas públicas con geolocalización aún.<br />
                          Navega la web desde diferentes ubicaciones para ver el mapa.
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mt-2">* Solo se muestran visitas públicas (no admin) con geolocalización. Los puntos cercanos se agrupan automáticamente.</div>
                  </div>

                  {/* Tabla de visitas por dispositivo */}
                  <Card className="mb-8">
                    <CardHeader>
                      <CardTitle>Visitas por Dispositivo</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <table className="w-full text-sm">
                        <thead>
                          <tr>
                            <th className="text-left py-2">Dispositivo</th>
                            <th className="text-left py-2">Visitas</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="py-2">Móvil</td>
                            <td className="py-2">{deviceCounts.mobile}</td>
                          </tr>
                          <tr>
                            <td className="py-2">Escritorio</td>
                            <td className="py-2">{deviceCounts.desktop}</td>
                          </tr>
                        </tbody>
                      </table>
                    </CardContent>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </TooltipProvider>
  );
} 