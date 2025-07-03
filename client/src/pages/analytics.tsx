import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../components/ui/tooltip';
import { MapContainer, TileLayer, CircleMarker, Tooltip as LeafletTooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import ClusterGroup from 'react-leaflet-cluster';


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

// Centrado en Ecuador
const ECUADOR_CENTER: [number, number] = [-1.8312, -78.1834];
const ECUADOR_ZOOM = 6;

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastInquiryId, setLastInquiryId] = useState<string | null>(null);
  const [hasNewInquiry, setHasNewInquiry] = useState(false);

  // Estado para filtros y paginación de la tabla de clicks
  const [clicksPage, setClicksPage] = useState(1);
  const [clicksPerPage] = useState(20);
  const [filterPage, setFilterPage] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterSelector, setFilterSelector] = useState('');

  // Estados para filtros y funcionalidades del mapa
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);
  const [selectedPoint, setSelectedPoint] = useState<any>(null);
  const [showPointDetails, setShowPointDetails] = useState<boolean>(false);

  // Filtros para el mapa geográfico (legacy - mantener por compatibilidad)
  const [mapFilters, setMapFilters] = useState({
    fromDate: '',
    toDate: '',
    device: '',
    city: '',
    country: ''
  });

  // Opciones únicas para filtros (simplificado)
  const pageOptions = analytics ? Array.from(new Set(analytics.clicks.map((row: any) => row.page))) : [];
  const typeOptions = analytics ? Array.from(new Set(analytics.clicks.map((row: any) => getElementType(row.selector)))) : [];

  // Opciones únicas para filtros del mapa
  const cityOptions = analytics ? Array.from(new Set(analytics.geoPoints?.map((p: any) => p.city).filter(Boolean))) : [];
  const countryOptions = analytics ? Array.from(new Set(analytics.geoPoints?.map((p: any) => p.country).filter(Boolean))) : [];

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

  // Filtrado de puntos geográficos
  const filteredGeoPoints = useMemo(() => {
    if (!analytics?.geoPoints) return [];
    return analytics.geoPoints.filter((point: any) => {
      // Primero filtrar por coordenadas válidas
      const hasValidCoords = typeof point.lat === 'number' && 
        typeof point.lon === 'number' && 
        !isNaN(point.lat) && 
        !isNaN(point.lon);
      
      if (!hasValidCoords) return false;
      
      const matchesCity = selectedCity ? point.city === selectedCity : true;
      const matchesCountry = selectedCountry ? point.country === selectedCountry : true;
      const matchesDevice = selectedDevice ? 
        (selectedDevice === 'mobile' ? point.devices?.mobile > 0 : point.devices?.desktop > 0) : true;
      
      return matchesCity && matchesCountry && matchesDevice;
    });
  }, [analytics?.geoPoints, selectedCity, selectedCountry, selectedDevice]);

  // Paginación
  const totalPages = Math.ceil(filteredClicks.length / clicksPerPage) || 1;
  const paginatedClicks = useMemo(() => {
    const start = (clicksPage - 1) * clicksPerPage;
    return filteredClicks.slice(start, start + clicksPerPage);
  }, [filteredClicks, clicksPage, clicksPerPage]);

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

  // Para heatmap: obtener el máximo de clicks (simplificado)
  const maxClicks = analytics?.clicks?.length > 0 ? Math.max(...analytics.clicks.map((r: any) => r.count)) : 0;

  // Mapa de calor geográfico: puntos
  const geoPoints = analytics?.geoPoints || [];
  const hasGeo = geoPoints.length > 0;
  // Resumen de visitas y ciudades principales
  const totalGeoVisits = geoPoints.reduce((sum: number, p: any) => sum + (p.visits || 0), 0);
  const topCities = geoPoints
    .slice()
    .sort((a: any, b: any) => (b.visits || 0) - (a.visits || 0))
    .slice(0, 5);

  // Scroll: datos para gráficos
  const scrolls = analytics?.scrolls || [];

  // Dispositivo: visitas por tipo
  const deviceStats = analytics?.deviceStats || { mobile: 0, desktop: 0 };
  const deviceData = [
    { device: 'Móvil', visits: deviceStats.mobile },
    { device: 'Escritorio', visits: deviceStats.desktop }
  ];

  // Función para exportar datos a CSV
  const exportToCSV = () => {
    const headers = ['Ciudad', 'País', 'Latitud', 'Longitud', 'Visitas', 'Móvil', 'Escritorio', 'Última Visita'];
    const csvContent = [
      headers.join(','),
      ...filteredGeoPoints.map((point: any) => [
        `"${point.city}"`,
        `"${point.country}"`,
        point.lat,
        point.lon,
        point.visits,
        point.devices?.mobile || 0,
        point.devices?.desktop || 0,
        `"${point.lastVisit}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `analytics-geo-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
                  {/* Heatmap de clicks por selector */}
                  <div>
                    <h3 className="font-semibold mb-2 text-black">Mapa de Calor de Clicks (por elemento y página)</h3>
                    <div className="overflow-x-auto max-h-[400px] overflow-y-auto border rounded-lg">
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
                          {paginatedClicks.map((row: any, i: number) => (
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
                    <div className="text-xs text-black mt-2">* Color más intenso = más clicks. Pasa el mouse para ver el selector completo.</div>
                  </div>

                  {/* Mapa de calor geográfico */}
                  <div>
                    <h3 className="font-semibold mb-2 text-black">Mapa de Calor Geográfico</h3>
                    
                    {/* Filtros del mapa */}
                    <div className="mb-4 bg-white p-3 rounded-lg shadow-sm border">
                      <div className="flex flex-wrap gap-3 items-end">
                        <div>
                          <label className="block text-xs font-semibold mb-1 text-black">Ciudad</label>
                          <select 
                            value={selectedCity} 
                            onChange={(e) => setSelectedCity(e.target.value)}
                            className="border rounded px-2 py-1 text-sm bg-white text-black"
                          >
                            <option value="">Todas las ciudades</option>
                            {cityOptions.map((city: any) => (
                              <option key={city} value={city}>{city}</option>
                            ))}
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-xs font-semibold mb-1 text-black">País</label>
                          <select 
                            value={selectedCountry} 
                            onChange={(e) => setSelectedCountry(e.target.value)}
                            className="border rounded px-2 py-1 text-sm bg-white text-black"
                          >
                            <option value="">Todos los países</option>
                            {countryOptions.map((country: any) => (
                              <option key={country} value={country}>{country}</option>
                            ))}
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-xs font-semibold mb-1 text-black">Dispositivo</label>
                          <select 
                            value={selectedDevice} 
                            onChange={(e) => setSelectedDevice(e.target.value)}
                            className="border rounded px-2 py-1 text-sm bg-white text-black"
                          >
                            <option value="">Todos</option>
                            <option value="mobile">Solo móvil</option>
                            <option value="desktop">Solo escritorio</option>
                          </select>
                        </div>
                        
                        <button 
                          onClick={() => {
                            setSelectedCity('');
                            setSelectedCountry('');
                            setSelectedDevice('');
                          }}
                          className="bg-blue-100 text-blue-800 px-3 py-1 rounded text-sm hover:bg-blue-200 transition"
                        >
                          Limpiar filtros
                        </button>
                        
                        <button
                          onClick={() => setShowHeatmap(!showHeatmap)}
                          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                            showHeatmap 
                              ? 'bg-red-600 text-white hover:bg-red-700' 
                              : 'bg-gray-600 text-white hover:bg-gray-700'
                          }`}
                        >
                          {showHeatmap ? 'Ocultar Heatmap' : 'Mostrar Heatmap'}
                        </button>
                        
                        <button
                          onClick={exportToCSV}
                          className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 transition-colors"
                        >
                          Exportar CSV
                        </button>
                        
                        <div className="text-xs text-gray-600">
                          {filteredGeoPoints.length} de {analytics?.geoPoints?.length || 0} ubicaciones
                        </div>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <MapContainer center={ECUADOR_CENTER} zoom={ECUADOR_ZOOM} style={{ height: 400, width: '100%', borderRadius: '1rem', zIndex: 1 }} scrollWheelZoom={true}>
                        <TileLayer
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        {showHeatmap && (
                          <ClusterGroup
                            chunkedLoading
                            maxClusterRadius={40}
                            spiderfyOnMaxZoom={true}
                            showCoverageOnHover={false}
                            zoomToBoundsOnClick={true}
                          >
                            {filteredGeoPoints.map((point: any, idx: number) => {
                              const intensity = Math.min(point.visits / 50, 1); // Normalizar intensidad
                              const radius = 20; // Radio fijo para el heatmap
                              return (
                                <CircleMarker
                                  key={`heatmap-${idx}`}
                                  center={[point.lat, point.lon] as [number, number]}
                                  radius={radius}
                                  pathOptions={{ 
                                    color: 'rgba(255, 0, 0, 0.8)', 
                                    fillColor: 'rgba(255, 0, 0, 0.6)', 
                                    fillOpacity: intensity,
                                    weight: 1 
                                  }}
                                />
                              );
                            })}
                          </ClusterGroup>
                        )}
                        <ClusterGroup
                          chunkedLoading
                          maxClusterRadius={60}
                          spiderfyOnMaxZoom={true}
                          showCoverageOnHover={false}
                          zoomToBoundsOnClick={true}
                        >
                          {filteredGeoPoints
                            .map((point: any, idx: number) => {
                              // Color según visitas
                              let color = '#60a5fa';
                              if (point.visits > 30) color = '#1e40af';
                              else if (point.visits > 15) color = '#2563eb';
                              else if (point.visits > 5) color = '#60a5fa';
                              else color = '#bae6fd';
                              const radius = 6; // radio fijo pequeño
                              return (
                                <CircleMarker
                                  key={idx}
                                  center={[point.lat, point.lon] as [number, number]}
                                  radius={radius}
                                  pathOptions={{ color, fillColor: color, fillOpacity: 0.7, weight: 1 }}
                                >
                                  <LeafletTooltip 
                                    opacity={1} 
                                    permanent={false} 
                                    className="bg-white text-xs text-black rounded shadow p-1"
                                    interactive={true}
                                  >
                                    <div><b>{point.city}, {point.country}</b></div>
                                    <div>Visitas: {point.visits}</div>
                                    <div>Móvil: {point.devices?.mobile || 0} | Escritorio: {point.devices?.desktop || 0}</div>
                                    <div>Última: {point.lastVisit}</div>
                                    <button 
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setSelectedPoint(point);
                                        setShowPointDetails(true);
                                      }}
                                      onMouseDown={(e) => e.stopPropagation()}
                                      onMouseUp={(e) => e.stopPropagation()}
                                      className="mt-1 px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
                                    >
                                      Ver detalles
                                    </button>
                                  </LeafletTooltip>
                                </CircleMarker>
                              );
                            })}
                        </ClusterGroup>
                      </MapContainer>
                      {/* Leyenda del mapa */}
                      <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-lg text-xs z-50" style={{zIndex: 999}}>
                        <div className="font-semibold mb-2 text-black">Leyenda</div>
                        <div className="space-y-1">
                          <div className="flex items-center">
                            <div className="w-3 h-3 rounded-full" style={{background:'#1e40af'}}></div>
                            <span className="ml-2 text-black">Muchas visitas</span>
                          </div>
                          <div className="flex items-center">
                            <div className="w-3 h-3 rounded-full" style={{background:'#2563eb'}}></div>
                            <span className="ml-2 text-black">Visitas moderadas</span>
                          </div>
                          <div className="flex items-center">
                            <div className="w-3 h-3 rounded-full" style={{background:'#60a5fa'}}></div>
                            <span className="ml-2 text-black">Algunas visitas</span>
                          </div>
                          <div className="flex items-center">
                            <div className="w-3 h-3 rounded-full" style={{background:'#bae6fd'}}></div>
                            <span className="ml-2 text-black">Pocas visitas</span>
                          </div>
                        </div>
                        <div className="mt-2 pt-2 border-t text-black">
                          Tamaño = Cantidad de visitas
                        </div>
                        {showHeatmap && (
                          <div className="mt-2 pt-2 border-t">
                            <div className="flex items-center">
                              <div className="w-3 h-3 rounded-full" style={{background:'rgba(255, 0, 0, 0.6)'}}></div>
                              <span className="ml-2 text-black">Heatmap activo</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-black mt-2">* Solo se muestran visitas públicas (no admin) con geolocalización. Los puntos cercanos se agrupan automáticamente.</div>
                    {/* Resumen de visitas y top ciudades */}
                    <div className="mt-4 flex flex-wrap gap-4">
                      <div className="bg-blue-100 text-blue-900 rounded-lg px-4 py-2 text-sm font-semibold">Visitas geolocalizadas: {totalGeoVisits}</div>
                      <div className="bg-blue-100 text-blue-900 rounded-lg px-4 py-2 text-sm font-semibold">Ciudades principales: {topCities.map((c: any) => `${c.city} (${c.visits})`).join(', ')}</div>
                    </div>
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

      {/* Modal de detalles del punto */}
      {showPointDetails && selectedPoint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Detalles de {selectedPoint.city}</h3>
              <button
                onClick={() => setShowPointDetails(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <span className="font-medium">Ubicación:</span>
                <p>{selectedPoint.city}, {selectedPoint.country}</p>
                <p className="text-sm text-gray-600">Lat: {selectedPoint.lat.toFixed(4)}, Lon: {selectedPoint.lon.toFixed(4)}</p>
              </div>
              <div>
                <span className="font-medium">Estadísticas:</span>
                <p>Total de visitas: {selectedPoint.visits}</p>
                <p>Dispositivos móviles: {selectedPoint.devices?.mobile || 0}</p>
                <p>Dispositivos de escritorio: {selectedPoint.devices?.desktop || 0}</p>
              </div>
              <div>
                <span className="font-medium">Última visita:</span>
                <p>{selectedPoint.lastVisit}</p>
              </div>
              <div>
                <span className="font-medium">Páginas más visitadas:</span>
                <ul className="text-sm text-gray-600">
                  {selectedPoint.pages?.slice(0, 5).map((page: any, idx: number) => (
                    <li key={idx}>• {page.name}: {page.visits} visitas</li>
                  )) || <li>No hay datos de páginas</li>}
                </ul>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowPointDetails(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </TooltipProvider>
  );
} 