import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Bell } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [notificaciones, setNotificaciones] = useState<any[]>([]);
  const [notificacionesNoLeidas, setNotificacionesNoLeidas] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('general');
  const [comparativaData, setComparativaData] = useState<any>(null);
  const token = localStorage.getItem('adminToken');

  useEffect(() => {
    fetchStats();
    fetchNotificaciones();
  }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setStats(data.stats);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchNotificaciones() {
    try {
      const res = await fetch('/api/admin/notificaciones', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setNotificaciones(data.notificaciones || []);
      setNotificacionesNoLeidas(data.notificaciones?.filter(n => !n.leida).length || 0);
    } catch (error) {
      console.error('Error al cargar notificaciones:', error);
    }
  }

  async function marcarNotificacionLeida(id: number) {
    try {
      await fetch(`/api/admin/notificaciones/${id}/leer`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotificaciones();
    } catch (error) {
      console.error('Error al marcar notificación como leída:', error);
    }
  }

  async function fetchComparativa() {
    try {
      const res = await fetch('/api/admin/comparativa', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setComparativaData(data.comparativa);
    } catch (error) {
      console.error('Error al cargar comparativa:', error);
    }
  }

  useEffect(() => {
    if (activeTab === 'comparativa' && !comparativaData) {
      fetchComparativa();
    }
  }, [activeTab]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando estadísticas...</div>;

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dashboard Administrativo</h1>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Button variant="outline" onClick={() => setActiveTab('notificaciones')}>
              <Bell className="h-5 w-5" />
              {notificacionesNoLeidas > 0 && (
                <Badge className="absolute -top-2 -right-2 bg-red-500">{notificacionesNoLeidas}</Badge>
              )}
            </Button>
          </div>
          <Button onClick={() => window.location.href = '/admin/flyers'}>Gestionar Flyers</Button>
          <Button variant="outline" onClick={() => {
            localStorage.removeItem('adminToken');
            window.location.href = '/admin';
          }}>Cerrar Sesión</Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-8">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="flyers">Flyers</TabsTrigger>
            <TabsTrigger value="comparativa">Comparativa</TabsTrigger>
            <TabsTrigger value="notificaciones">Notificaciones</TabsTrigger>
          </TabsList>

          <TabsContent value="general">
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Total Consultas</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{stats.total}</div>
                    <p className="text-xs text-muted-foreground">Desde el inicio</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Últimos 7 días</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{stats.last7Days}</div>
                    <p className="text-xs text-muted-foreground">+{Math.round((stats.last7Days / stats.total) * 100)}% del total</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Últimos 30 días</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{stats.last30Days}</div>
                    <p className="text-xs text-muted-foreground">+{Math.round((stats.last30Days / stats.total) * 100)}% del total</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Escaneos Totales</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{stats.totalEscaneos || 0}</div>
                    <p className="text-xs text-muted-foreground">Conversión: {stats.conversionRate || 0}%</p>
                  </CardContent>
                </Card>

                <Card className="md:col-span-2">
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
                        <Legend />
                        <Line type="monotone" dataKey="count" stroke="#8884d8" name="Consultas" />
                        <Line type="monotone" dataKey="scans" stroke="#82ca9d" name="Escaneos" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="md:col-span-2">
                  <CardHeader>
                    <CardTitle>Distribución por Tipo de Negocio</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={Object.entries(stats.businessTypes).map(([name, value]) => ({ name, value }))} 
                          cx="50%" 
                          cy="50%" 
                          labelLine={false}
                          outerRadius={80} 
                          fill="#8884d8" 
                          dataKey="value"
                          nameKey="name"
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        >
                          {Object.entries(stats.businessTypes).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="flyers">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Escaneos por Flyer</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={stats?.flyerStats || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="nombre" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="escaneos" fill="#8884d8" name="Escaneos" />
                      <Bar dataKey="cantidad" fill="#82ca9d" name="Cantidad Distribuida" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Tasa de Conversión por Flyer</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={stats?.flyerStats?.map(f => ({
                      ...f,
                      conversion: f.cantidad ? Math.round((f.escaneos / f.cantidad) * 100) : 0
                    })) || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="nombre" />
                      <YAxis unit="%" />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="conversion" fill="#8884d8" name="Tasa de Conversión (%)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Escaneos por Local</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={stats?.localStats || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="nombre" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="escaneos" fill="#8884d8" name="Escaneos" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Método de Identificación</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={stats?.metodoStats || []} 
                        cx="50%" 
                        cy="50%" 
                        labelLine={false}
                        outerRadius={80} 
                        fill="#8884d8" 
                        dataKey="cantidad"
                        nameKey="metodo"
                        label={({ metodo, percent }) => `${metodo}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {(stats?.metodoStats || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="comparativa">
            {comparativaData ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Comparativa por Flyer</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={comparativaData.porFlyer}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="nombre" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="total" fill="#8884d8" name="Total Escaneos" />
                        <Bar dataKey="conversion" fill="#82ca9d" name="Conversión (%)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Comparativa por Local</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={comparativaData.porLocal}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="nombre" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="total" fill="#8884d8" name="Total Escaneos" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="md:col-span-2">
                  <CardHeader>
                    <CardTitle>Tendencia Temporal (Últimos 30 días)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <LineChart data={comparativaData.tendenciaTemporal}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="fecha" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="cantidad" stroke="#8884d8" name="Escaneos" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            ) :