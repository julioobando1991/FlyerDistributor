import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useNavigate } from 'react-router-dom';

// Importar Chart.js para gráficos
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement);

export default function AdminAnalytics() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [flyers, setFlyers] = useState<any[]>([]);
  const [locales, setLocales] = useState<any[]>([]);
  const [reportes, setReportes] = useState<any[]>([]);
  const [filtroFlyer, setFiltroFlyer] = useState('');
  const [filtroLocal, setFiltroLocal] = useState('');
  const [filtroDesde, setFiltroDesde] = useState('');
  const [filtroHasta, setFiltroHasta] = useState('');
  const [filtroMetodo, setFiltroMetodo] = useState('');
  const [notificationThreshold, setNotificationThreshold] = useState(50);
  
  // Datos para gráficos
  const [overviewData, setOverviewData] = useState<any>(null);
  const [flyerPerformance, setFlyerPerformance] = useState<any>(null);
  const [localPerformance, setLocalPerformance] = useState<any>(null);
  const [timeSeriesData, setTimeSeriesData] = useState<any>(null);
  const [geoData, setGeoData] = useState<any>(null);

  useEffect(() => {
    // Verificar autenticación
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }

    // Cargar datos iniciales
    fetchInitialData();
  }, [navigate]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      // Cargar flyers y locales
      const [flyersRes, localesRes] = await Promise.all([
        fetch('/api/admin/flyers', {
          headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }
        }),
        fetch('/api/admin/locales', {
          headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }
        })
      ]);

      if (!flyersRes.ok || !localesRes.ok) throw new Error('Error al cargar datos');

      const [flyersData, localesData] = await Promise.all([
        flyersRes.json(),
        localesRes.json()
      ]);

      setFlyers(flyersData.flyers || []);
      setLocales(localesData.locales || []);

      // Cargar reportes con datos por defecto (últimos 30 días)
      const defaultDesde = new Date();
      defaultDesde.setDate(defaultDesde.getDate() - 30);
      const defaultDesdeStr = defaultDesde.toISOString().split('T')[0];
      setFiltroDesde(defaultDesdeStr);
      
      await fetchReportes({
        desde: defaultDesdeStr
      });

    } catch (error) {
      console.error('Error al cargar datos iniciales:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReportes = async (filters: any = {}) => {
    setLoading(true);
    try {
      // Construir parámetros de consulta
      const params = new URLSearchParams();
      if (filters.flyerId || filtroFlyer) params.append('flyerId', filters.flyerId || filtroFlyer);
      if (filters.localId || filtroLocal) params.append('localId', filters.localId || filtroLocal);
      if (filters.desde || filtroDesde) params.append('desde', filters.desde || filtroDesde);
      if (filters.hasta || filtroHasta) params.append('hasta', filters.hasta || filtroHasta);
      if (filters.metodoIdentificacion || filtroMetodo) params.append('metodoIdentificacion', filters.metodoIdentificacion || filtroMetodo);

      // Obtener reportes
      const reportesRes = await fetch(`/api/admin/reportes?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }
      });

      if (!reportesRes.ok) throw new Error('Error al cargar reportes');

      const reportesData = await reportesRes.json();
      setReportes(reportesData.reportes || []);

      // Procesar datos para gráficos
      processDataForCharts(reportesData.reportes || []);

    } catch (error) {
      console.error('Error al cargar reportes:', error);
    } finally {
      setLoading(false);
    }
  };

  const processDataForCharts = (reportes: any[]) => {
    // 1. Datos generales
    const totalScans = reportes.reduce((sum, r) => sum + r.totalEscaneos, 0);
    const uniqueLocales = new Set(reportes.map(r => r.localId)).size;
    const uniqueFlyers = new Set(reportes.map(r => r.flyerId)).size;
    
    // Calcular métodos de identificación
    const metodos: Record<string, number> = {};
    let scansWithGeo = 0;
    
    reportes.forEach(r => {
      r.escaneos.forEach((e: any) => {
        metodos[e.metodoIdentificacion] = (metodos[e.metodoIdentificacion] || 0) + 1;
        if (e.latitud && e.longitud) scansWithGeo++;
      });
    });
    
    setOverviewData({
      totalScans,
      uniqueLocales,
      uniqueFlyers,
      metodos,
      scansWithGeo,
      scansWithGeoPercent: totalScans > 0 ? Math.round((scansWithGeo / totalScans) * 100) : 0
    });

    // 2. Rendimiento por flyer
    const flyerData: Record<string, number> = {};
    reportes.forEach(r => {
      const flyerName = flyers.find(f => f.id === r.flyerId)?.nombre || `Flyer ${r.flyerId}`;
      flyerData[flyerName] = (flyerData[flyerName] || 0) + r.totalEscaneos;
    });
    
    setFlyerPerformance({
      labels: Object.keys(flyerData),
      datasets: [{
        label: 'Escaneos por Flyer',
        data: Object.values(flyerData),
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
      }]
    });

    // 3. Rendimiento por local
    const localData: Record<string, number> = {};
    reportes.forEach(r => {
      const localName = locales.find(l => l.id === r.localId)?.nombre || `Local ${r.localId}`;
      localData[localName] = (localData[localName] || 0) + r.totalEscaneos;
    });
    
    setLocalPerformance({
      labels: Object.keys(localData),
      datasets: [{
        label: 'Escaneos por Local',
        data: Object.values(localData),
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
      }]
    });

    // 4. Serie temporal
    const timeData: Record<string, number> = {};
    reportes.forEach(r => {
      r.escaneos.forEach((e: any) => {
        const date = new Date(e.fecha).toISOString().split('T')[0];
        timeData[date] = (timeData[date] || 0) + 1;
      });
    });
    
    // Ordenar por fecha
    const sortedDates = Object.keys(timeData).sort();
    
    setTimeSeriesData({
      labels: sortedDates,
      datasets: [{
        label: 'Escaneos por Día',
        data: sortedDates.map(date => timeData[date]),
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
      }]
    });

    // 5. Datos de métodos de identificación para gráfico de pastel
    setGeoData({
      labels: Object.keys(metodos),
      datasets: [{
        label: 'Métodos de Identificación',
        data: Object.values(metodos),
        backgroundColor: [
          'rgba(255, 99, 132, 0.5)',
          'rgba(54, 162, 235, 0.5)',
          'rgba(255, 206, 86, 0.5)',
          'rgba(75, 192, 192, 0.5)',
        ],
      }]
    });
  };

  const handleExportData = () => {
    // Construir parámetros de consulta
    const params = new URLSearchParams();
    if (filtroFlyer) params.append('flyerId', filtroFlyer);
    if (filtroLocal) params.append('localId', filtroLocal);
    if (filtroDesde) params.append('desde', filtroDesde);
    if (filtroHasta) params.append('hasta', filtroHasta);
    if (filtroMetodo) params.append('metodoIdentificacion', filtroMetodo);

    // Abrir ventana para descargar
    window.open(`/api/admin/export-scans?${params.toString()}`, '_blank');
  };

  // Verificar si algún local ha superado el umbral de notificación
  const localesOverThreshold = reportes
    .filter(r => r.totalEscaneos >= notificationThreshold)
    .map(r => ({
      local: locales.find(l => l.id === r.localId)?.nombre || `Local ${r.localId}`,
      flyer: flyers.find(f => f.id === r.flyerId)?.nombre || `Flyer ${r.flyerId}`,
      escaneos: r.totalEscaneos
    }));

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Panel de Análisis</h1>
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="overview">Resumen</TabsTrigger>
          <TabsTrigger value="flyers">Flyers</TabsTrigger>
          <TabsTrigger value="locales">Locales</TabsTrigger>
          <TabsTrigger value="time">Tendencias</TabsTrigger>
          <TabsTrigger value="geo">Geolocalización</TabsTrigger>
          <TabsTrigger value="data">Datos Detallados</TabsTrigger>
        </TabsList>
        
        {/* Resumen */}
        <TabsContent value="overview">
          {overviewData && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xl">Total de Escaneos</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold">{overviewData.totalScans}</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xl">Locales Activos</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold">{overviewData.uniqueLocales}</p>
                  <p className="text-sm text-gray-500">de {locales.length} totales</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xl">Flyers Activos</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold">{overviewData.uniqueFlyers}</p>
                  <p className="text-sm text-gray-500">de {flyers.length} totales</p>
                </CardContent>
              </Card>
              
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Métodos de Identificación</CardTitle>
                </CardHeader>
                <CardContent>
                  {geoData && <Pie data={geoData} />}
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Geolocalización</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col items-center justify-center h-full">
                    <div className="text-5xl font-bold mb-2">{overviewData.scansWithGeoPercent}%</div>
                    <p className="text-center text-gray-500">de escaneos con datos de ubicación</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          
          {localesOverThreshold.length > 0 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Notificaciones de Umbral</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Umbral de notificación:</label>
                  <div className="flex gap-2">
                    <Input 
                      type="number" 
                      value={notificationThreshold} 
                      onChange={(e) => setNotificationThreshold(parseInt(e.target.value) || 0)} 
                      className="w-24"
                    />
                    <span className="self-center">escaneos</span>
                  </div>
                </div>
                
                <div className="bg-amber-50 border border-amber-200 rounded-md p-4">
                  <h3 className="font-medium text-amber-800 mb-2">Los siguientes locales han superado el umbral:</h3>
                  <ul className="list-disc pl-5 text-amber-700">
                    {localesOverThreshold.map((item, index) => (
                      <li key={index}>
                        <strong>{item.local}</strong> con flyer <strong>{item.flyer}</strong>: {item.escaneos} escaneos
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        {/* Flyers */}
        <TabsContent value="flyers">
          {flyerPerformance && (
            <Card>
              <CardHeader>
                <CardTitle>Rendimiento por Flyer</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <Bar 
                    data={flyerPerformance} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { position: 'top' as const },
                        title: { display: false }
                      }
                    }} 
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        {/* Locales */}
        <TabsContent value="locales">
          {localPerformance && (
            <Card>
              <CardHeader>
                <CardTitle>Rendimiento por Local</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <Bar 
                    data={localPerformance} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { position: 'top' as const },
                        title: { display: false }
                      }
                    }} 
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        {/* Tendencias */}
        <TabsContent value="time">
          {timeSeriesData && (
            <Card>
              <CardHeader>
                <CardTitle>Tendencia de Escaneos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <Line 
                    data={timeSeriesData} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { position: 'top' as const },
                        title: { display: false }
                      }
                    }} 
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        {/* Geolocalización */}
        <TabsContent value="geo">
          <Card>
            <CardHeader>
              <CardTitle>Análisis de Geolocalización</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center p-8 text-gray-500">
                <p>El mapa de calor de ubicaciones estará disponible próximamente.</p>
                <p className="mt-4">
                  <strong>Datos de ubicación disponibles:</strong> {overviewData?.scansWithGeo || 0} escaneos ({overviewData?.scansWithGeoPercent || 0}%)
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Datos Detallados */}
        <TabsContent value="data">
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Filtros de Datos</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="flex flex-wrap gap-2 mb-4 items-end">
                <div>
                  <label className="block text-sm font-medium mb-1">Flyer:</label>
                  <select value={filtroFlyer} onChange={e => setFiltroFlyer(e.target.value)} className="border rounded px-2 py-1">
                    <option value="">Todos los Flyers</option>
                    {flyers.map((f: any) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Local:</label>
                  <select value={filtroLocal} onChange={e => setFiltroLocal(e.target.value)} className="border rounded px-2 py-1">
                    <option value="">Todos los Locales</option>
                    {locales.map((l: any) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Desde:</label>
                  <Input type="date" value={filtroDesde} onChange={e => setFiltroDesde(e.target.value)} />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Hasta:</label>
                  <Input type="date" value={filtroHasta} onChange={e => setFiltroHasta(e.target.value)} />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Método:</label>
                  <select value={filtroMetodo} onChange={e => setFiltroMetodo(e.target.value)} className="border rounded px-2 py-1">
                    <option value="">Todos los métodos</option>
                    <option value="qr_directo">QR Directo</option>
                    <option value="geo">Geolocalización</option>
                    <option value="manual">Selección Manual</option>
                    <option value="campana">Campaña</option>
                  </select>
                </div>
                
                <div className="flex-none">
                  <Button type="button" onClick={() => fetchReportes()} disabled={loading}>Filtrar</Button>
                </div>
                
                <div className="flex-none">
                  <Button type="button" onClick={handleExportData} variant="outline" disabled={loading}>Exportar CSV</Button>
                </div>
              </form>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Datos Detallados</CardTitle>
            </CardHeader>
            <CardContent>
              <table className="w-full bg-white rounded shadow text-xs">
                <thead>
                  <tr>
                    <th>Flyer</th>
                    <th>Local</th>
                    <th>Total Escaneos</th>
                    <th>Detalles</th>
                  </tr>
                </thead>
                <tbody>
                  {reportes.map((r, idx) => (
                    <tr key={idx} className="border-b">
                      <td>{flyers.find((f: any) => f.id === r.flyerId)?.nombre || r.flyerId}</td>
                      <td>{locales.find((l: any) => l.id === r.localId)?.nombre || r.localId}</td>
                      <td>{r.totalEscaneos}</td>
                      <td>
                        {r.escaneos && r.escaneos.length > 0 ? (
                          <details>
                            <summary>Ver</summary>
                            <table className="min-w-[400px] text-xs mt-2">
                              <thead>
                                <tr>
                                  <th>Fecha</th>
                                  <th>Código Cliente</th>
                                  <th>Método</th>
                                  <th>Ubicación</th>
                                  <th>IP</th>
                                </tr>
                              </thead>
                              <tbody>
                                {r.escaneos.map((e: any, i: number) => (
                                  <tr key={i}>
                                    <td>{e.fecha ? new Date(e.fecha).toLocaleString() : ''}</td>
                                    <td>{e.clienteId || ''}</td>
                                    <td>{e.metodoIdentificacion || ''}</td>
                                    <td>
                                      {e.latitud && e.longitud ? (
                                        <a 
                                          href={`https://maps.google.com/?q=${e.latitud},${e.longitud}`} 
                                          target="_blank" 
                                          rel="noopener noreferrer"
                                          className="text-blue-600 underline"
                                        >
                                          Ver mapa
                                        </a>
                                      ) : '—'}
                                    </td>
                                    <td>{e.ip || ''}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </details>
                        ) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}