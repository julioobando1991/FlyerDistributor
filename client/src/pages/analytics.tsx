<<<<<<< HEAD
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
=======
import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
// import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../components/ui/tooltip';
// import { MapContainer, TileLayer, useMap, CircleMarker, Tooltip as LeafletTooltip } from 'react-leaflet';
// import 'leaflet/dist/leaflet.css';
// import MarkerClusterGroup from '@changey/react-leaflet-markercluster';
// import 'leaflet.markercluster/dist/MarkerCluster.css';
// import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86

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

<<<<<<< HEAD
=======
  // Estado para filtros y paginación de la tabla de clicks
  const [clicksPage, setClicksPage] = useState(1);
  const [clicksPerPage] = useState(20);
  const [filterPage, setFilterPage] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterSelector, setFilterSelector] = useState('');

  // Opciones únicas para filtros (simplificado)
  const pageOptions = analytics ? Array.from(new Set(analytics.clicks.map((row: any) => row.page))) : [];
  const typeOptions = analytics ? Array.from(new Set(analytics.clicks.map((row: any) => getElementType(row.selector)))) : [];

  // Filtrado de clicks simplificado
  const filteredClicks = useMemo(() => {
    if (!analytics) return [];
    return analytics.clicks.filter((row: any) => {
      const matchesPage = filterPage ? row.page === filterPage : true;
      const matchesType = filterType ? getElementType(row.selector) === filterType : true;
      const matchesSelector = filterSelector ? row.selector.toLowerCase().includes(filterSelector.toLowerCase()) : true;
      return matchesPage && matchesType && matchesSelector;
    });
  }, [analytics, filterPage, filterType, filterSelector]);

  // Paginación
  const totalPages = Math.ceil(filteredClicks.length / clicksPerPage) || 1;
  const paginatedClicks = useMemo(() => {
    const start = (clicksPage - 1) * clicksPerPage;
    return filteredClicks.slice(start, start + clicksPerPage);
  }, [filteredClicks, clicksPage, clicksPerPage]);

>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86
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
          <p className="mt-4 text-black">Cargando analítica...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-black mb-4">Error</h2>
          <p className="text-black mb-4">{error}</p>
          <Button onClick={() => window.location.href = '/admin'} className="bg-blue-700 hover:bg-blue-800 text-white">
            Volver al login
          </Button>
        </div>
      </div>
    );
  }

<<<<<<< HEAD
  // Para heatmap: obtener el máximo de clicks
  const maxClicks = analytics && analytics.clicks.length > 0 ? Math.max(...analytics.clicks.map((r: any) => r.count)) : 0;
=======
  // Para heatmap: obtener el máximo de clicks (simplificado)
  const maxClicks = analytics?.clicks?.length > 0 ? Math.max(...analytics.clicks.map((r: any) => r.count)) : 0;
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86

  // Mapa de calor geográfico: puntos
  const geoPoints = analytics?.geoPoints || [];
  const hasGeo = geoPoints.length > 0;

  // Calcular el máximo de visitas para escalar los tamaños de los marcadores
<<<<<<< HEAD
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
=======
  // const maxVisits = geoPoints.length > 0 ? Math.max(...geoPoints.map((p: any) => p.visits || 1)) : 1;

  // Función para obtener el tamaño del marcador basado en las visitas
  // const getMarkerSize = (visits: number) => {
  //   const minSize = 8;
  //   const maxSize = 25;
  //   const ratio = visits / maxVisits;
  //   return Math.max(minSize, Math.min(maxSize, minSize + (ratio * (maxSize - minSize))));
  // };

  // Función para obtener el color del marcador basado en las visitas
  // const getMarkerColor = (visits: number) => {
  //   const ratio = visits / maxVisits;
  //   if (ratio > 0.8) return '#2563eb'; // azul fuerte
  //   if (ratio > 0.5) return '#60a5fa'; // azul medio
  //   if (ratio > 0.2) return '#93c5fd'; // azul claro
  //   return '#dbeafe'; // azul muy claro
  // };
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86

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
                <h1 className="text-3xl font-bold text-black">Analítica y Mapa de Calor</h1>
                <p className="text-black">Estadísticas de interacción y visitas</p>
              </div>
              <div className="flex items-center space-x-4">
                <Button variant="outline" onClick={() => window.location.href = '/admin/dashboard'} className="bg-blue-100 hover:bg-blue-200 text-blue-800 border-none">
                  Dashboard
                </Button>
                <Button variant="outline" onClick={() => window.location.href = '/admin/inquiries'} className="bg-blue-100 hover:bg-blue-200 text-blue-800 border-none">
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
                }} className="bg-blue-100 hover:bg-blue-200 text-blue-800 border-none">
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
              <CardTitle className="text-black">Analítica de Visitas y Comportamiento</CardTitle>
            </CardHeader>
            <CardContent className="bg-white">
              {!analytics ? (
                <div className="text-center text-black">Cargando analítica...</div>
              ) : (
                <div className="space-y-8">
<<<<<<< HEAD
                  {/* Visitas por página */}
                  <div>
=======
                  {/* Visitas por página - Temporalmente deshabilitado */}
                  {/* <div>
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86
                    <h3 className="font-semibold mb-2 text-black">Visitas por Página</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={analytics.pageviews.map((p: any) => ({ ...p, page: PAGE_LABELS[p.page] || p.page }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="page" />
                        <YAxis allowDecimals={false} />
<<<<<<< HEAD
                        <RechartsTooltip />
                        <Bar dataKey="count" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Tiempo promedio en página */}
                  <div>
=======
                        <Bar dataKey="count" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div> */}

                  {/* Tiempo promedio en página - Temporalmente deshabilitado */}
                  {/* <div>
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86
                    <h3 className="font-semibold mb-2 text-black">Tiempo Promedio en Página <span className="text-xs text-black">(segundos)</span></h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={analytics.times.map((t: any) => ({ ...t, page: PAGE_LABELS[t.page] || t.page, avgDuration: t.avgDuration / 1000 }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="page" />
                        <YAxis allowDecimals={false} />
<<<<<<< HEAD
                        <RechartsTooltip />
                        <Bar dataKey="avgDuration" fill="#00C49F" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Profundidad de scroll promedio */}
                  <div>
=======
                        <Bar dataKey="avgDuration" fill="#00C49F" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div> */}

                  {/* Profundidad de scroll promedio - Temporalmente deshabilitado */}
                  {/* <div>
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86
                    <h3 className="font-semibold mb-2 text-black">Profundidad de Scroll Promedio</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={scrolls.map((s: any) => ({ ...s, page: PAGE_LABELS[s.page] || s.page }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="page" />
                        <YAxis allowDecimals={false} />
<<<<<<< HEAD
                        <RechartsTooltip />
=======
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86
                        <Bar dataKey="avgScroll" fill="#FFBB28" name="Promedio (px)" />
                        <Bar dataKey="avgScrollPercent" fill="#8884d8" name="Promedio (%)" />
                      </BarChart>
                    </ResponsiveContainer>
                    <div className="text-xs text-black mt-2">* Amarillo: promedio en píxeles, Azul: promedio en porcentaje de scroll visto.</div>
<<<<<<< HEAD
                  </div>
=======
                  </div> */}
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86

                  {/* Heatmap de clicks por selector */}
                  <div>
                    <h3 className="font-semibold mb-2 text-black">Mapa de Calor de Clicks (por elemento y página)</h3>
<<<<<<< HEAD
                    <div className="overflow-x-auto">
=======
                    <div className="overflow-x-auto max-h-[400px] overflow-y-auto border rounded-lg">
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86
                      <table className="min-w-full border text-xs">
                        <thead>
                          <tr className="bg-blue-50">
                            <th className="border px-2 py-1 text-left text-black">Página</th>
                            <th className="border px-2 py-1 text-left text-black">Elemento</th>
                            <th className="border px-2 py-1 text-left text-black">Tipo</th>
                            <th className="border px-2 py-1 text-center text-black">Clicks</th>
                          </tr>
                        </thead>
                        <tbody>
<<<<<<< HEAD
                          {analytics.clicks.map((row: any, i: number) => (
=======
                          {paginatedClicks.map((row: any, i: number) => (
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86
                            <tr key={i} style={{ background: getHeatColor(row.count, maxClicks) }}>
                              <td className="border px-2 py-1 text-black">{PAGE_LABELS[row.page] || row.page}</td>
                              <td className="border px-2 py-1 font-mono truncate max-w-xs text-black">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span>{simplifySelector(row.selector)}</span>
                                  </TooltipTrigger>
                                  <TooltipContent side="top" className="max-w-lg break-all">
                                    {row.selector}
                                  </TooltipContent>
                                </Tooltip>
                              </td>
                              <td className="border px-2 py-1 text-black">{getElementType(row.selector)}</td>
                              <td className="border px-2 py-1 text-center font-bold text-black">{row.count}</td>
                            </tr>
                          ))}
<<<<<<< HEAD
                        </tbody>
                      </table>
                    </div>
=======
                          {paginatedClicks.length === 0 && (
                            <tr><td colSpan={4} className="text-center text-black py-4">No hay resultados.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    {/* Paginación */}
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-black">Página {clicksPage} de {totalPages}</span>
                      <div className="flex gap-2">
                        <button onClick={() => setClicksPage(p => Math.max(1, p - 1))} disabled={clicksPage === 1} className="px-2 py-1 rounded bg-blue-100 text-blue-800 disabled:opacity-50">Anterior</button>
                        <button onClick={() => setClicksPage(p => Math.min(totalPages, p + 1))} disabled={clicksPage === totalPages} className="px-2 py-1 rounded bg-blue-100 text-blue-800 disabled:opacity-50">Siguiente</button>
                      </div>
                    </div>
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86
                    <div className="text-xs text-black mt-2">* Color más intenso = más clicks. Pasa el mouse para ver el selector completo.</div>
                  </div>

                  {/* Mapa de calor geográfico */}
                  <div>
                    <h3 className="font-semibold mb-2 text-black">Mapa de Calor Geográfico</h3>
                    <div className="relative">
<<<<<<< HEAD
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
                                    <div className="font-bold text-black">{point.city}, {point.country}</div>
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
=======
                      <div className="w-full h-[400px] rounded-2xl overflow-hidden shadow bg-gray-100 flex items-center justify-center">
                        <div className="text-center text-gray-500">
                          <div className="text-2xl mb-2">🗺️</div>
                          <div className="font-semibold">Mapa de Calor Geográfico</div>
                          <div className="text-sm">Temporalmente deshabilitado para optimizar el deployment</div>
                        </div>
                      </div>
                      {/* Leyenda del mapa */}
                      <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-lg text-xs z-50">
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86
                        <div className="font-semibold mb-2 text-black">Leyenda</div>
                        <div className="space-y-1">
                          <div className="flex items-center">
                            <div className="w-3 h-3 rounded-full bg-blue-900 mr-2"></div>
                            <span className="text-black">Muchas visitas</span>
                          </div>
                          <div className="flex items-center">
                            <div className="w-3 h-3 rounded-full bg-blue-700 mr-2"></div>
                            <span className="text-black">Visitas moderadas</span>
                          </div>
                          <div className="flex items-center">
                            <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                            <span className="text-black">Algunas visitas</span>
                          </div>
                          <div className="flex items-center">
                            <div className="w-3 h-3 rounded-full bg-blue-300 mr-2"></div>
                            <span className="text-black">Pocas visitas</span>
                          </div>
                        </div>
                        <div className="mt-2 pt-2 border-t text-black">
                          Tamaño = Cantidad de visitas
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-black mt-2">* Solo se muestran visitas públicas (no admin) con geolocalización. Los puntos cercanos se agrupan automáticamente.</div>
                    
                    {/* Tabla de estadísticas geográficas */}
                    {hasGeo && (
                      <div className="mt-4">
                        <h4 className="font-semibold mb-3 text-black">Estadísticas por Ubicación</h4>
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse border border-gray-300 text-xs">
                            <thead>
                              <tr className="bg-blue-50">
                                <th className="border border-gray-300 px-2 py-1 text-left text-black">Ubicación</th>
                                <th className="border border-gray-300 px-2 py-1 text-center text-black">Visitas</th>
                                <th className="border border-gray-300 px-2 py-1 text-center text-black">Páginas</th>
                                <th className="border border-gray-300 px-2 py-1 text-center text-black">Móvil</th>
                                <th className="border border-gray-300 px-2 py-1 text-center text-black">Escritorio</th>
                                <th className="border border-gray-300 px-2 py-1 text-center text-black">Última Visita</th>
                              </tr>
                            </thead>
                            <tbody>
                              {geoPoints
                                .sort((a: any, b: any) => (b.visits || 0) - (a.visits || 0))
                                .map((point: any, idx: number) => (
                                  <tr key={idx} className="hover:bg-blue-50">
                                    <td className="border border-gray-300 px-2 py-1">
                                      <div className="font-medium text-black">{point.city}</div>
                                      <div className="text-black">{point.country}</div>
                                    </td>
                                    <td className="border border-gray-300 px-2 py-1 text-center font-bold text-black">
                                      {point.visits}
                                    </td>
                                    <td className="border border-gray-300 px-2 py-1 text-center text-black">
                                      {point.pages?.length || 0}
                                    </td>
                                    <td className="border border-gray-300 px-2 py-1 text-center text-black">
                                      {point.devices?.mobile || 0}
                                    </td>
                                    <td className="border border-gray-300 px-2 py-1 text-center text-black">
                                      {point.devices?.desktop || 0}
                                    </td>
                                    <td className="border border-gray-300 px-2 py-1 text-center text-xs text-black">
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

<<<<<<< HEAD
                  {/* Tabla de visitas por dispositivo */}
                  <div>
=======
                  {/* Tabla de visitas por dispositivo - Temporalmente deshabilitado */}
                  {/* <div>
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86
                    <h3 className="font-semibold mb-2 text-black">Visitas por Dispositivo</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={deviceData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="device" />
                        <YAxis allowDecimals={false} />
<<<<<<< HEAD
                        <RechartsTooltip />
                        <Bar dataKey="visits" fill="#2563eb" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
=======
                        <Bar dataKey="visits" fill="#2563eb" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div> */}
>>>>>>> 37a36072d786ca65b09560e72c71d0553a246c86

                  <Card className="mb-8">
                    <CardHeader>
                      <CardTitle className="text-black">Visitas por Dispositivo</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <table className="w-full text-sm">
                        <thead>
                          <tr>
                            <th className="text-left py-2 text-black">Dispositivo</th>
                            <th className="text-left py-2 text-black">Visitas</th>
                          </tr>
                        </thead>
                        <tbody>
                          {deviceData.map((device, index) => (
                            <tr key={index}>
                              <td className="py-2 text-black">{device.device}</td>
                              <td className="py-2 text-black">{device.visits}</td>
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