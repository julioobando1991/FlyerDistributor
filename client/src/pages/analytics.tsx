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
  if (percent > 0.7) return '#2563eb'; // azul fuerte
  if (percent > 0.4) return '#60a5fa'; // azul medio
  if (percent > 0.15) return '#bae6fd'; // azul claro
  return '#e0e7ef'; // gris azulado muy claro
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
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-700 mx-auto"></div>
          <p className="mt-4 text-blue-900">Cargando analítica...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-blue-900 mb-4">{error}</p>
          <Button onClick={() => window.location.href = '/admin'} className="bg-blue-700 hover:bg-blue-800 text-white">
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

  // Calcular el máximo de visitas para escalar los tamaños de los marcadores
  const maxVisits = geoPoints.length > 0 ? Math.max(...geoPoints.map((p: any) => p.visits || 1)) : 1;

  // Función para obtener el tamaño del marcador basado en las visitas
  const getMarkerSize = (visits: number) => {
    const minSize = 8;
    const maxSize = 25;
    const ratio = visits / maxVisits;
    return Math.max(minSize, Math.min(maxSize, minSize + (ratio * (maxSize - minSize))));
  };

  // Función para obtener el color del marcador basado en las visitas
  const getMarkerColor = (visits: number) => {
    const ratio = visits / maxVisits;
    if (ratio > 0.8) return '#2563eb'; // azul fuerte
    if (ratio > 0.5) return '#60a5fa'; // azul medio
    if (ratio > 0.2) return '#bae6fd'; // azul claro
    return '#e0e7ef'; // gris azulado muy claro
  };

  // Scroll: datos para gráficos
  const scrolls = analytics?.scrolls || [];

  // Dispositivo: visitas por tipo
  const deviceStats = analytics?.deviceStats || { mobile: 0, desktop: 0 };
  const deviceData = [
    { device: 'Móvil', visits: deviceStats.mobile },
    { device: 'Escritorio', visits: deviceStats.desktop }
  ];

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-blue-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-3xl font-bold text-blue-900">Analítica y Mapa de Calor</h1>
                <p className="text-blue-900">Estadísticas de interacción y visitas</p>
              </div>
              <div className="flex items-center space-x-4">
                <Button variant="outline" onClick={() => window.location.href = '/admin/dashboard'} className="border-blue-700 text-blue-700">
                  Dashboard
                </Button>
                <Button variant="outline" onClick={() => window.location.href = '/admin/inquiries'} className="border-neutral-300 text-blue-900">
                  Ver Consultas
                </Button>
                {hasNewInquiry && (
                  <span className="inline-block bg-red-600 text-white text-xs rounded-full px-2 py-0.5 animate-bounce">¡Nueva!</span>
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
                }} className="border-neutral-300 text-blue-900">
                  Exportar CSV
                </Button>
                <Button variant="destructive" onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white">
                  Cerrar Sesión
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="bg-white">
            <CardHeader className="bg-white">
              <CardTitle>Analítica de Visitas y Comportamiento</CardTitle>
            </CardHeader>
            <CardContent className="bg-white">
              {!analytics ? (
                <div className="text-center text-blue-900">Cargando analítica...</div>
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
                    <h3 className="font-semibold mb-2">Mapa de Calor Geográfico</h3>
                    <div className="relative">
                      <div className="w-full h-[400px] rounded-2xl overflow-hidden shadow">
                        <MapContainer center={[-1.8312, -78.1834]} zoom={6} style={{ height: '100%', width: '100%' }} scrollWheelZoom={true}>
                          <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors"
                          />
                          <MarkerClusterGroup>
                            {geoPoints.map((point: any, idx: number) => (
                              <CircleMarker
                                key={idx}
                                center={[point.lat, point.lon]}
                                radius={getMarkerSize(point.visits || 1)}
                                pathOptions={{ color: getMarkerColor(point.visits || 1), fillColor: getMarkerColor(point.visits || 1), fillOpacity: 0.5 }}
                              >
                                <LeafletTooltip direction="top" offset={[0, -10]} opacity={1} permanent>
                                  <div className="text-xs">
                                    <div className="font-bold">{point.city}, {point.country}</div>
                                    <div>Visitas: {point.visits}</div>
                                    <div>Última visita: {point.lastVisit}</div>
                                    <div>Páginas: {point.pages?.length || 0}</div>
                                    <div>Dispositivos: {point.devices?.mobile || 0} móvil, {point.devices?.desktop || 0} escritorio</div>
                                  </div>
                                </LeafletTooltip>
                              </CircleMarker>
                            ))}
                          </MarkerClusterGroup>
                        </MapContainer>
                      </div>
                      
                      {/* Leyenda del mapa */}
                      <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-lg text-xs">
                        <div className="font-semibold mb-2">Leyenda</div>
                        <div className="space-y-1">
                          <div className="flex items-center">
                            <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                            <span>Muchas visitas</span>
                          </div>
                          <div className="flex items-center">
                            <div className="w-3 h-3 rounded-full bg-orange-500 mr-2"></div>
                            <span>Visitas moderadas</span>
                          </div>
                          <div className="flex items-center">
                            <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
                            <span>Algunas visitas</span>
                          </div>
                          <div className="flex items-center">
                            <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                            <span>Pocas visitas</span>
                          </div>
                        </div>
                        <div className="mt-2 pt-2 border-t text-gray-500">
                          Tamaño = Cantidad de visitas
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 mt-2">* Solo se muestran visitas públicas (no admin) con geolocalización. Los puntos cercanos se agrupan automáticamente.</div>
                    
                    {/* Tabla de estadísticas geográficas */}
                    {hasGeo && (
                      <div className="mt-4">
                        <h4 className="font-semibold mb-3">Estadísticas por Ubicación</h4>
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse border border-gray-300 text-xs">
                            <thead>
                              <tr className="bg-gray-50">
                                <th className="border border-gray-300 px-2 py-1 text-left">Ubicación</th>
                                <th className="border border-gray-300 px-2 py-1 text-center">Visitas</th>
                                <th className="border border-gray-300 px-2 py-1 text-center">Páginas</th>
                                <th className="border border-gray-300 px-2 py-1 text-center">Móvil</th>
                                <th className="border border-gray-300 px-2 py-1 text-center">Escritorio</th>
                                <th className="border border-gray-300 px-2 py-1 text-center">Última Visita</th>
                              </tr>
                            </thead>
                            <tbody>
                              {geoPoints
                                .sort((a: any, b: any) => (b.visits || 0) - (a.visits || 0))
                                .map((point: any, idx: number) => (
                                  <tr key={idx} className="hover:bg-gray-50">
                                    <td className="border border-gray-300 px-2 py-1">
                                      <div className="font-medium">{point.city}</div>
                                      <div className="text-gray-500">{point.country}</div>
                                    </td>
                                    <td className="border border-gray-300 px-2 py-1 text-center font-bold">
                                      {point.visits}
                                    </td>
                                    <td className="border border-gray-300 px-2 py-1 text-center">
                                      {point.pages?.length || 0}
                                    </td>
                                    <td className="border border-gray-300 px-2 py-1 text-center">
                                      {point.devices?.mobile || 0}
                                    </td>
                                    <td className="border border-gray-300 px-2 py-1 text-center">
                                      {point.devices?.desktop || 0}
                                    </td>
                                    <td className="border border-gray-300 px-2 py-1 text-center text-xs">
                                      {point.lastVisit}
                                    </td>
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Tabla de visitas por dispositivo */}
                  <div>
                    <h3 className="font-semibold mb-2">Visitas por Dispositivo</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={deviceData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="device" />
                        <YAxis allowDecimals={false} />
                        <RechartsTooltip />
                        <Bar dataKey="visits" fill="#82ca9d" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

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
                          {deviceData.map((device, index) => (
                            <tr key={index}>
                              <td className="py-2">{device.device}</td>
                              <td className="py-2">{device.visits}</td>
                            </tr>
                          ))}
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