import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface Stats {
  total: number;
  last7Days: number;
  last30Days: number;
  businessTypes: Record<string, number>;
  flyerQuantities: Record<string, number>;
  dailyTrend: Array<{ date: string; count: number }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    fetchStats();
    fetchAnalytics();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setError('No autorizado');
        setLoading(false);
        return;
      }

      const response = await fetch('/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al obtener estadísticas');
      }

      const data = await response.json();
      setStats(data.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) return;
      const response = await fetch('/api/admin/analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Error al obtener analítica');
      const data = await response.json();
      setAnalytics(data.data);
    } catch (err) {
      // No mostrar error de analítica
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
          <p className="mt-4 text-gray-600">Cargando estadísticas...</p>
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

  if (!stats) {
    return null;
  }

  // Preparar datos para gráficos
  const businessTypeData = Object.entries(stats.businessTypes).map(([type, count]) => ({
    name: type,
    value: count
  }));

  const flyerQuantityData = Object.entries(stats.flyerQuantities).map(([quantity, count]) => ({
    name: `${quantity} folletos`,
    value: count
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600">Panel de administración - FlyerDistributor</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => window.location.href = '/admin/inquiries'}>
                Ver Consultas
              </Button>
              <Button variant="destructive" onClick={handleLogout}>
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Métricas principales */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Consultas</CardTitle>
              <Badge variant="secondary">{stats.total}</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">
                Consultas totales recibidas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Últimos 7 días</CardTitle>
              <Badge variant="secondary">{stats.last7Days}</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.last7Days}</div>
              <p className="text-xs text-muted-foreground">
                Consultas en la última semana
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Últimos 30 días</CardTitle>
              <Badge variant="secondary">{stats.last30Days}</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.last30Days}</div>
              <p className="text-xs text-muted-foreground">
                Consultas en el último mes
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Tendencia diaria */}
          <Card>
            <CardHeader>
              <CardTitle>Tendencia Diaria (Últimos 7 días)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.dailyTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Tipos de negocio */}
          <Card>
            <CardHeader>
              <CardTitle>Tipos de Negocio</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={businessTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {businessTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Cantidad de folletos */}
        <Card>
          <CardHeader>
            <CardTitle>Cantidad de Folletos Solicitados</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={flyerQuantityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Sección de Analítica */}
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
                    <BarChart data={analytics.pageviews}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="page" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Tiempo promedio en página */}
                <div>
                  <h3 className="font-semibold mb-2">Tiempo Promedio en Página (segundos)</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={analytics.times.map((t: any) => ({ ...t, avgDuration: t.avgDuration / 1000 }))}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="page" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="avgDuration" fill="#00C49F" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Profundidad de scroll promedio */}
                <div>
                  <h3 className="font-semibold mb-2">Profundidad de Scroll Promedio (px)</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={analytics.scrolls}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="page" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="avgScroll" fill="#FFBB28" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Heatmap de clicks por selector */}
                <div>
                  <h3 className="font-semibold mb-2">Mapa de Calor de Clicks (por selector y página)</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full border text-xs">
                      <thead>
                        <tr className="bg-gray-100">
                          <th className="border px-2 py-1">Página</th>
                          <th className="border px-2 py-1">Selector</th>
                          <th className="border px-2 py-1">Clicks</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.clicks.map((row: any, i: number) => (
                          <tr key={i} className={row.count > 10 ? 'bg-red-100' : row.count > 5 ? 'bg-orange-100' : ''}>
                            <td className="border px-2 py-1">{row.page}</td>
                            <td className="border px-2 py-1 font-mono truncate max-w-xs" title={row.selector}>{row.selector}</td>
                            <td className="border px-2 py-1 text-center font-bold">{row.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">* Color más intenso = más clicks</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 