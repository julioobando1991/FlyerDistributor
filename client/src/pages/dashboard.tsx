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
  const [lastInquiryId, setLastInquiryId] = useState<string | null>(null);
  const [hasNewInquiry, setHasNewInquiry] = useState(false);

  useEffect(() => {
    fetchStats();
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
    if (stats && stats.total > 0) {
      // Obtener el id de la consulta más reciente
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
    }
  }, [stats]);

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
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-black">Cargando estadísticas...</p>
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
          <Button onClick={() => window.location.href = '/admin'} className="bg-blue-600 hover:bg-blue-700 text-white">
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
    <div className="min-h-screen bg-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-black">Dashboard</h1>
              <p className="text-black">Panel de administración - Publicitas</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => window.location.href = '/admin/inquiries'} className="bg-blue-100 hover:bg-blue-200 text-blue-800 border-none">Ver Consultas</Button>
              <Button variant="outline" onClick={() => window.location.href = '/admin/analytics'} className="bg-blue-100 hover:bg-blue-200 text-blue-800 border-none">Ver Analítica</Button>
              <Button variant="outline" onClick={() => window.location.href = '/admin/flyers'} className="bg-blue-100 hover:bg-blue-200 text-blue-800 border-none">Gestión Flyers/Locales</Button>
              {hasNewInquiry && (
                <span className="inline-block bg-red-500 text-white text-xs rounded-full px-2 py-0.5 animate-bounce">¡Nueva!</span>
              )}
              <Button variant="outline" onClick={async () => {
                const token = localStorage.getItem('adminToken');
                if (!token) return alert('No autorizado');
                const res = await fetch('/api/admin/export-dashboard', {
                  headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!res.ok) return alert('Error al exportar CSV');
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'dashboard.csv';
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
              }} className="bg-blue-100 hover:bg-blue-200 text-blue-800 border-none">Exportar CSV</Button>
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
          <Card className="bg-white">
            <CardHeader className="bg-white">
              <CardTitle className="text-sm font-medium text-black">Total Consultas</CardTitle>
              <Badge variant="secondary">{stats.total}</Badge>
            </CardHeader>
            <CardContent className="bg-white">
              <div className="text-2xl font-bold text-black">{stats.total}</div>
              <p className="text-xs text-black">
                Consultas totales recibidas
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardHeader className="bg-white">
              <CardTitle className="text-sm font-medium text-black">Últimos 7 días</CardTitle>
              <Badge variant="secondary">{stats.last7Days}</Badge>
            </CardHeader>
            <CardContent className="bg-white">
              <div className="text-2xl font-bold text-black">{stats.last7Days}</div>
              <p className="text-xs text-black">
                Consultas en la última semana
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardHeader className="bg-white">
              <CardTitle className="text-sm font-medium text-black">Últimos 30 días</CardTitle>
              <Badge variant="secondary">{stats.last30Days}</Badge>
            </CardHeader>
            <CardContent className="bg-white">
              <div className="text-2xl font-bold text-black">{stats.last30Days}</div>
              <p className="text-xs text-black">
                Consultas en el último mes
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Tendencia diaria */}
          <Card className="bg-white">
            <CardHeader className="bg-white">
              <CardTitle className="text-black">Tendencia Diaria (Últimos 7 días)</CardTitle>
            </CardHeader>
            <CardContent className="bg-white">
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
          <Card className="bg-white">
            <CardHeader className="bg-white">
              <CardTitle className="text-black">Tipos de Negocio</CardTitle>
            </CardHeader>
            <CardContent className="bg-white">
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
        <Card className="bg-white">
          <CardHeader className="bg-white">
            <CardTitle className="text-black">Cantidad de Folletos Solicitados</CardTitle>
          </CardHeader>
          <CardContent className="bg-white">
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
      </div>
    </div>
  );
} 