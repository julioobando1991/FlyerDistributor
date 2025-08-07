import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Bell } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Chart, registerables } from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';

function TabButton({ active, onClick, children }: { active: boolean, onClick: () => void, children: React.ReactNode }) {
  return (
    <button
      className={`px-4 py-2 rounded-t ${active ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-800'}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export default function AdminFlyers() {
  const [tab, setTab] = useState<'flyers' | 'locales' | 'asignaciones' | 'reportes' | 'dashboard'>('dashboard');
  const [flyers, setFlyers] = useState<any[]>([]);
  const [locales, setLocales] = useState<any[]>([]);
  const [asignaciones, setAsignaciones] = useState<any[]>([]);
  const [reportes, setReportes] = useState<any[]>([]);
  const [notificaciones, setNotificaciones] = useState<any[]>([]);
  const [qr, setQr] = useState<string | null>(null);
  const [scanUrl, setScanUrl] = useState<string | null>(null);
  const [form, setForm] = useState<any>({ nombre: '', descripcion: '', promocion: '', codigoCampana: '', metaObjetivo: '' });
  const [localForm, setLocalForm] = useState<any>({ nombre: '', direccion: '', contacto: '', web: '', latitud: '', longitud: '', radio: '' });
  const [asignForm, setAsignForm] = useState<any>({ flyerId: '', localId: '', cantidad: 1, codigoSecundario: '' });
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('adminToken');

  // Filtros para reportes
  const [filtroFlyer, setFiltroFlyer] = useState('');
  const [filtroLocal, setFiltroLocal] = useState('');
  const [filtroDesde, setFiltroDesde] = useState('');
  const [filtroHasta, setFiltroHasta] = useState('');
  const [periodoComparacion, setPeriodoComparacion] = useState('7');

  // Datos para dashboard
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [comparativaData, setComparativaData] = useState<any>(null);

  // Fetch data
  useEffect(() => { if (tab === 'flyers') fetchFlyers(); }, [tab]);
  useEffect(() => { if (tab === 'locales') fetchLocales(); }, [tab]);
  useEffect(() => { if (tab === 'asignaciones') { fetchFlyers(); fetchLocales(); } }, [tab]);
  useEffect(() => { if (tab === 'reportes') fetchReportes(); }, [tab]);
  useEffect(() => { if (tab === 'dashboard') { fetchDashboardData(); fetchNotificaciones(); } }, [tab]);

  async function fetchFlyers() {
    setLoading(true);
    const res = await fetch('/api/admin/flyers', { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    setFlyers(data.flyers || []);
    setLoading(false);
  }

  async function fetchLocales() {
    setLoading(true);
    const res = await fetch('/api/admin/locales', { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    setLocales(data.locales || []);
    setLoading(false);
  }

  async function fetchReportes() {
    setLoading(true);
    const params = new URLSearchParams();
    if (filtroFlyer) params.append('flyerId', filtroFlyer);
    if (filtroLocal) params.append('localId', filtroLocal);
    if (filtroDesde) params.append('desde', filtroDesde);
    if (filtroHasta) params.append('hasta', filtroHasta);
    const res = await fetch(`/api/admin/reportes?${params.toString()}`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    setReportes(data.reportes || []);
    setLoading(false);
  }

  async function fetchDashboardData() {
    setLoading(true);
    // Obtener datos para el dashboard
    const res = await fetch('/api/admin/dashboard', { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    setDashboardData(data);
    
    // Obtener datos comparativos
    const resComp = await fetch(`/api/admin/comparativa?periodo=${periodoComparacion}`, { headers: { Authorization: `Bearer ${token}` } });
    const dataComp = await resComp.json();
    setComparativaData(dataComp);
    
    setLoading(false);
  }

  async function fetchNotificaciones() {
    const res = await fetch('/api/admin/notificaciones', { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    setNotificaciones(data.notificaciones || []);
  }

  // CRUD Flyers
  async function handleCreateFlyer(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch('/api/admin/flyers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form)
    });
    setForm({ nombre: '', descripcion: '', promocion: '', codigoCampana: '', metaObjetivo: '' });
    fetchFlyers();
    setLoading(false);
  }

  async function handleDeleteFlyer(id: number) {
    const asignado = asignaciones.some(a => a.flyerId === id);
    if (asignado && !window.confirm('Este flyer tiene asignaciones activas. ¿Seguro que deseas eliminarlo? Se eliminarán también las asignaciones.')) return;
    setLoading(true);
    await fetch(`/api/admin/flyers/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    fetchFlyers();
    setLoading(false);
  }

  // CRUD Locales
  async function handleCreateLocal(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch('/api/admin/locales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(localForm)
    });
    setLocalForm({ nombre: '', direccion: '', contacto: '', web: '', latitud: '', longitud: '', radio: '' });
    fetchLocales();
    setLoading(false);
  }

  async function handleDeleteLocal(id: number) {
    const asignado = asignaciones.some(a => a.localId === id);
    if (asignado && !window.confirm('Este local tiene asignaciones activas. ¿Seguro que deseas eliminarlo? Se eliminarán también las asignaciones.')) return;
    setLoading(true);
    await fetch(`/api/admin/locales/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    fetchLocales();
    setLoading(false);
  }

  // Asignar flyer a local
  async function handleAsignar(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/admin/flyer-local', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        flyerId: Number(asignForm.flyerId),
        localId: Number(asignForm.localId),
        cantidad: Number(asignForm.cantidad),
        codigoSecundario: asignForm.codigoSecundario
      })
    });
    const data = await res.json();
    setQr(data.qr);
    setScanUrl(data.scanUrl);
    setLoading(false);
  }

  // Marcar notificación como leída
  async function handleMarkNotificationRead(id: number) {
    await fetch(`/api/admin/notificaciones/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchNotificaciones();
  }

  // Colores para gráficos
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <Button onClick={() => window.location.href = '/admin/dashboard'} className="bg-blue-600 text-white">Volver a Dashboard</Button>
        
        <div className="relative">
          <Button onClick={() => fetchNotificaciones()} className="bg-transparent hover:bg-blue-100 text-blue-800">
            <Bell />
            {notificaciones.filter(n => !n.leida).length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                {notificaciones.filter(n => !n.leida).length}
              </span>
            )}
          </Button>
          
          {notificaciones.length > 0 && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg z-10 max-h-96 overflow-auto">
              {notificaciones.map(n => (
                <div key={n.id} className={`p-3 border-b ${!n.leida ? 'bg-blue-50' : ''}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <Badge variant={n.tipo === 'meta_alcanzada' ? 'success' : 'default'}>{n.tipo}</Badge>
                      <p className="mt-1">{n.mensaje}</p>
                      <p className="text-xs text-gray-500">{new Date(n.fecha).toLocaleString()}</p>
                    </div>
                    {!n.leida && (
                      <Button size="sm" variant="ghost" onClick={() => handleMarkNotificationRead(n.id)}>
                        Marcar leída
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-2 pt-6">
            <TabButton active={tab === 'dashboard'} onClick={() => setTab('dashboard')}>Dashboard</TabButton>
            <TabButton active={tab === 'flyers'} onClick={() => setTab('flyers')}>Flyers</TabButton>
            <TabButton active={tab === 'locales'} onClick={() => setTab('locales')}>Locales</TabButton>
            <TabButton active={tab === 'asignaciones'} onClick={() => setTab('asignaciones')}>Asignar Flyer</TabButton>
            <TabButton active={tab === 'reportes'} onClick={() => setTab('reportes')}>Reportes</TabButton>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {tab === 'dashboard' && dashboardData && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Total Escaneos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{dashboardData.totalEscaneos}</div>
                  <div className="text-sm text-gray-500 mt-1">
                    {dashboardData.tendencia > 0 ? '+' : ''}{dashboardData.tendencia}% vs periodo anterior
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Escaneos Últimos 7 días</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{dashboardData.escaneos7Dias}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Escaneos Últimos 30 días</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{dashboardData.escaneos30Dias}</div>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tendencia de Escaneos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={dashboardData.tendenciaDiaria}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="fecha" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="cantidad" stroke="#8884d8" activeDot={{ r: 8 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Escaneos por Método de Identificación</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={dashboardData.escaneosPorMetodo}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          nameKey="name"
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        >
                          {dashboardData.escaneosPorMetodo.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Comparativa de Rendimiento</CardTitle>
                    <Select value={periodoComparacion} onValueChange={(value) => {
                      setPeriodoComparacion(value);
                      fetchDashboardData();
                    }}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Periodo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">Últimos 7 días</SelectItem>
                        <SelectItem value="30">Últimos 30 días</SelectItem>
                        <SelectItem value="90">Últimos 90 días</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent>
                  {comparativaData && (
                    <div className="h-96">
                      <Tabs defaultValue="flyers">
                        <TabsList className="mb-4">
                          <TabsTrigger value="flyers">Por Flyer</TabsTrigger>
                          <TabsTrigger value="locales">Por Local</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="flyers">
                          <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={comparativaData.porFlyer}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="nombre" />
                              <YAxis />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="actual" name="Periodo Actual" fill="#8884d8" />
                              <Bar dataKey="anterior" name="Periodo Anterior" fill="#82ca9d" />
                            </BarChart>
                          </ResponsiveContainer>
                        </TabsContent>
                        
                        <TabsContent value="locales">
                          <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={comparativaData.porLocal}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="nombre" />
                              <YAxis />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="actual" name="Periodo Actual" fill="#8884d8" />
                              <Bar dataKey="anterior" name="Periodo Anterior" fill="#82ca9d" />
                            </BarChart>
                          </ResponsiveContainer>
                        </TabsContent>
                      </Tabs>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
        
        {tab === 'flyers' && (
          <Card className="mb-8">
            <CardHeader><CardTitle>Gestión de Flyers</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleCreateFlyer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-1">Nombre</label>
                  <Input value={form.nombre} onChange={e => setForm((f: any) => ({ ...f, nombre: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Descripción</label>
                  <Input value={form.descripcion} onChange={e => setForm((f: any) => ({ ...f, descripcion: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Promoción</label>
                  <Input value={form.promocion} onChange={e => setForm((f: any) => ({ ...f, promocion: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Código de Campaña (opcional)</label>
                  <Input value={form.codigoCampana} onChange={e => setForm((f: any) => ({ ...f, codigoCampana: e.target.value }))} placeholder="Para múltiples locales" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Meta de Escaneos</label>
                  <Input type="number" value={form.metaObjetivo} onChange={e => setForm((f: any) => ({ ...f, metaObjetivo: e.target.value }))} placeholder="Para notificaciones" />
                </div>
                <div className="flex items-end">
                  <Button type="submit" disabled={loading} className="w-full">Crear Flyer</Button>
                </div>
              </form>
              
              <div className="overflow-x-auto">
                <table className="w-full bg-white rounded shadow">
                  <thead>
                    <tr>
                      <th className="text-black p-2 text-left">Nombre</th>
                      <th className="text-black p-2 text-left">Descripción</th>
                      <th className="text-black p-2 text-left">Promoción</th>
                      // In the flyer form section
                      <Input 
                        type="text" 
                        value={flyerForm.codigoCampana || ''} 
                        onChange={e => setFlyerForm((f: any) => ({ ...f, codigoCampana: e.target.value }))} 
                        placeholder="Código de Campaña (opcional)" 
                      />
                      <div className="text-xs text-gray-500 mb-2">
                        Si se especifica, este código se puede usar para escaneos sin QR específico por local
                      </div>
                      
                      // In the flyers table
                      <th>Código Campaña</th>
                      <th className="text-black p-2 text-left">Meta</th>
                      <th className="p-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {flyers.map(f => (
                      <tr key={f.id} className="border-b">
                        <td className="text-black p-2">{f.nombre}</td>
                        <td className="text-black p-2">{f.descripcion}</td>
                        <td className="text-black p-2">{f.promocion}</td>
                        <td>{f.codigoCampana || '—'}</td>
                        <td className="text-black p-2">{f.metaObjetivo || '—'}</td>
                        <td className="p-2">
                          <Button variant="destructive" onClick={() => handleDeleteFlyer(f.id)} disabled={loading} size="sm">Eliminar</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
        
        {tab === 'locales' && (
          <Card className="mb-8">
            <CardHeader><CardTitle>Gestión de Locales</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleCreateLocal} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-1">Nombre</label>
                  <Input value={localForm.nombre} onChange={e => setLocalForm((f: any) => ({ ...f, nombre: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Dirección</label>
                  <Input value={localForm.direccion} onChange={e => setLocalForm((f: any) => ({ ...f, direccion: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Contacto</label>
                  <Input value={localForm.contacto} onChange={e => setLocalForm((f: any) => ({ ...f, contacto: e.target.value }))} placeholder="URL o teléfono" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Latitud</label>
                  <Input type="number" step="any" value={localForm.latitud} onChange={
                    e => setLocalForm((f: any) => ({ ...f, latitud: e.target.value }))} 
                    // Add to local form
                    <div className="border p-4 rounded-lg mb-4">
                      <h3 className="font-semibold mb-2">Datos de Geolocalización</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <Input 
                          type="number" 
                          step="0.000001"
                          value={localForm.latitud || ''} 
                          onChange={e => setLocalForm((f: any) => ({ ...f, latitud: e.target.value }))} 
                          placeholder="Latitud" 
                        />
                        <Input 
                          type="number" 
                          step="0.000001"
                          value={localForm.longitud || ''} 
                          onChange={e => setLocalForm((f: any) => ({ ...f, longitud: e.target.value }))} 
                          placeholder="Longitud" 
                        />
                        <Input 
                          type="number" 
                          min="10"
                          max="1000"
                          value={localForm.radio || 100} 
                          onChange={e => setLocalForm((f: any) => ({ ...f, radio: e.target.value }))} 
                          placeholder="Radio (metros)" 
                        />
                      </div>
                      <div className="text-xs text-gray-500 mt-2">
                        Estos datos se usarán para identificar automáticamente el local cuando se escanee un código de campaña
                      </div>
                    </div>
                </div>
                <div className="text-xs text-gray-500 mb-2">
                  Si se especifica, este código se puede usar para escaneos sin QR específico por local
                </div>
                
                // In the flyers table
                <th>Código Campaña</th>
                <th className="text-black p-2 text-left">Meta</th>
                <th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {flyers.map(f => (
                <tr key={f.id} className="border-b">
                  <td className="text-black p-2">{f.nombre}</td>
                  <td className="text-black p-2">{f.descripcion}</td>
                  <td className="text-black p-2">{f.promocion}</td>
                  <td>{f.codigoCampana || '—'}</td>
                  <td className="text-black p-2">{f.metaObjetivo || '—'}</td>
                  <td className="p-2">
                    <Button variant="destructive" onClick={() => handleDeleteFlyer(f.id)} disabled={loading} size="sm">Eliminar</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )}

  async function handleDeleteLocal(id: number) {
    const asignado = asignaciones.some(a => a.localId === id);
    if (asignado && !window.confirm('Este local tiene asignaciones activas. ¿Seguro que deseas eliminarlo? Se eliminarán también las asignaciones.')) return;
    setLoading(true);
    await fetch(`/api/admin/locales/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    fetchLocales();
    setLoading(false);
  }

  // Asignar flyer a local
  async function handleAsignar(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/admin/flyer-local', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        flyerId: Number(asignForm.flyerId),
        localId: Number(asignForm.localId),
        cantidad: Number(asignForm.cantidad),
        codigoSecundario: asignForm.codigoSecundario
      })
    });
    const data = await res.json();
    setQr(data.qr);
    setScanUrl(data.scanUrl);
    setLoading(false);
  }

  // Marcar notificación como leída
  async function handleMarkNotificationRead(id: number) {
    await fetch(`/api/admin/notificaciones/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchNotificaciones();
  }

  // Colores para gráficos
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <Button onClick={() => window.location.href = '/admin/dashboard'} className="bg-blue-600 text-white">Volver a Dashboard</Button>
        
        <div className="relative">
          <Button onClick={() => fetchNotificaciones()} className="bg-transparent hover:bg-blue-100 text-blue-800">
            <Bell />
            {notificaciones.filter(n => !n.leida).length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                {notificaciones.filter(n => !n.leida).length}
              </span>
            )}
          </Button>
          
          {notificaciones.length > 0 && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg z-10 max-h-96 overflow-auto">
              {notificaciones.map(n => (
                <div key={n.id} className={`p-3 border-b ${!n.leida ? 'bg-blue-50' : ''}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <Badge variant={n.tipo === 'meta_alcanzada' ? 'success' : 'default'}>{n.tipo}</Badge>
                      <p className="mt-1">{n.mensaje}</p>
                      <p className="text-xs text-gray-500">{new Date(n.fecha).toLocaleString()}</p>
                    </div>
                    {!n.leida && (
                      <Button size="sm" variant="ghost" onClick={() => handleMarkNotificationRead(n.id)}>
                        Marcar leída
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-2 pt-6">
            <TabButton active={tab === 'dashboard'} onClick={() => setTab('dashboard')}>Dashboard</TabButton>
            <TabButton active={tab === 'flyers'} onClick={() => setTab('flyers')}>Flyers</TabButton>
            <TabButton active={tab === 'locales'} onClick={() => setTab('locales')}>Locales</TabButton>
            <TabButton active={tab === 'asignaciones'} onClick={() => setTab('asignaciones')}>Asignar Flyer</TabButton>
            <TabButton active={tab === 'reportes'} onClick={() => setTab('reportes')}>Reportes</TabButton>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {tab === 'dashboard' && dashboardData && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Total Escaneos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{dashboardData.totalEscaneos}</div>
                  <div className="text-sm text-gray-500 mt-1">
                    {dashboardData.tendencia > 0 ? '+' : ''}{dashboardData.tendencia}% vs periodo anterior
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Escaneos Últimos 7 días</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{dashboardData.escaneos7Dias}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Escaneos Últimos 30 días</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{dashboardData.escaneos30Dias}</div>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tendencia de Escaneos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={dashboardData.tendenciaDiaria}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="fecha" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="cantidad" stroke="#8884d8" activeDot={{ r: 8 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Escaneos por Método de Identificación</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={dashboardData.escaneosPorMetodo}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          nameKey="name"
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        >
                          {dashboardData.escaneosPorMetodo.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Comparativa de Rendimiento</CardTitle>
                    <Select value={periodoComparacion} onValueChange={(value) => {
                      setPeriodoComparacion(value);
                      fetchDashboardData();
                    }}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Periodo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">Últimos 7 días</SelectItem>
                        <SelectItem value="30">Últimos 30 días</SelectItem>
                        <SelectItem value="90">Últimos 90 días</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent>
                  {comparativaData && (
                    <div className="h-96">
                      <Tabs defaultValue="flyers">
                        <TabsList className="mb-4">
                          <TabsTrigger value="flyers">Por Flyer</TabsTrigger>
                          <TabsTrigger value="locales">Por Local</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="flyers">
                          <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={comparativaData.porFlyer}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="nombre" />
                              <YAxis />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="actual" name="Periodo Actual" fill="#8884d8" />
                              <Bar dataKey="anterior" name="Periodo Anterior" fill="#82ca9d" />
                            </BarChart>
                          </ResponsiveContainer>
                        </TabsContent>
                        
                        <TabsContent value="locales">
                          <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={comparativaData.porLocal}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="nombre" />
                              <YAxis />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="actual" name="Periodo Actual" fill="#8884d8" />
                              <Bar dataKey="anterior" name="Periodo Anterior" fill="#82ca9d" />
                            </BarChart>
                          </ResponsiveContainer>
                        </TabsContent>
                      </Tabs>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
        
        {tab === 'flyers' && (
          <Card className="mb-8">
            <CardHeader><CardTitle>Gestión de Flyers</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleCreateFlyer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-1">Nombre</label>
                  <Input value={form.nombre} onChange={e => setForm((f: any) => ({ ...f, nombre: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Descripción</label>
                  <Input value={form.descripcion} onChange={e => setForm((f: any) => ({ ...f, descripcion: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Promoción</label>
                  <Input value={form.promocion} onChange={e => setForm((f: any) => ({ ...f, promocion: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Código de Campaña (opcional)</label>
                  <Input value={form.codigoCampana} onChange={e => setForm((f: any) => ({ ...f, codigoCampana: e.target.value }))} placeholder="Para múltiples locales" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Meta de Escaneos</label>
                  <Input type="number" value={form.metaObjetivo} onChange={e => setForm((f: any) => ({ ...f, metaObjetivo: e.target.value }))} placeholder="Para notificaciones" />
                </div>
                <div className="flex items-end">
                  <Button type="submit" disabled={loading} className="w-full">Crear Flyer</Button>
                </div>
              </form>
              
              <div className="overflow-x-auto">
                <table className="w-full bg-white rounded shadow">
                  <thead>
                    <tr>
                      <th className="text-black p-2 text-left">Nombre</th>
                      <th className="text-black p-2 text-left">Descripción</th>
                      <th className="text-black p-2 text-left">Promoción</th>
                      // In the flyer form section
                      <Input 
                        type="text" 
                        value={flyerForm.codigoCampana || ''} 
                        onChange={e => setFlyerForm((f: any) => ({ ...f, codigoCampana: e.target.value }))} 
                        placeholder="Código de Campaña (opcional)" 
                      />
                      <div className="text-xs text-gray-500 mb-2">
                        Si se especifica, este código se puede usar para escaneos sin QR específico por local
                      </div>
                      
                      // In the flyers table
                      <th>Código Campaña</th>
                      <th className="text-black p-2 text-left">Meta</th>
                      <th className="p-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {flyers.map(f => (
                      <tr key={f.id} className="border-b">
                        <td className="text-black p-2">{f.nombre}</td>
                        <td className="text-black p-2">{f.descripcion}</td>
                        <td className="text-black p-2">{f.promocion}</td>
                        <td>{f.codigoCampana || '—'}</td>
                        <td className="text-black p-2">{f.metaObjetivo || '—'}</td>
                        <td className="p-2">
                          <Button variant="destructive" onClick={() => handleDeleteFlyer(f.id)} disabled={loading} size="sm">Eliminar</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
        
        {tab === 'locales' && (
          <Card className="mb-8">
            <CardHeader><CardTitle>Gestión de Locales</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleCreateLocal} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-1">Nombre</label>
                  <Input value={localForm.nombre} onChange={e => setLocalForm((f: any) => ({ ...f, nombre: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Dirección</label>
                  <Input value={localForm.direccion} onChange={e => setLocalForm((f: any) => ({ ...f, direccion: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Contacto</label>
                  <Input value={localForm.contacto} onChange={e => setLocalForm((f: any) => ({ ...f, contacto: e.target.value }))} placeholder="URL o teléfono" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Latitud</label>
                  <Input type="number" step="any" value={localForm.latitud} onChange={
                    e => setLocalForm((f: any) => ({ ...f, latitud: e.target.value }))} 
                    // Add to local form
                    <div className="border p-4 rounded-lg mb-4">
                      <h3 className="font-semibold mb-2">Datos de Geolocalización</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <Input 
                          type="number" 
                          step="0.000001"
                          value={localForm.latitud || ''} 
                          onChange={e => setLocalForm((f: any) => ({ ...f, latitud: e.target.value }))} 
                          placeholder="Latitud" 
                        />
                        <Input 
                          type="number" 
                          step="0.000001"
                          value={localForm.longitud || ''} 
                          onChange={e => setLocalForm((f: any) => ({ ...f, longitud: e.target.value }))} 
                          placeholder="Longitud" 
                        />
                        <Input 
                          type="number" 
                          min="10"
                          max="1000"
                          value={localForm.radio || 100} 
                          onChange={e => setLocalForm((f: any) => ({ ...f, radio: e.target.value }))} 
                          placeholder="Radio (metros)" 
                        />
                      </div>
                      <div className="text-xs text-gray-500 mt-2">
                        Estos datos se usarán para identificar automáticamente el local cuando se escanee un código de campaña
                      </div>
                    </div>
                </div>
                <div className="text-xs text-gray-500 mb-2">
                  Si se especifica, este código se puede usar para escaneos sin QR específico por local
                </div>
                
                // In the flyers table
                <th>Código Campaña</th>
                <th className="text-black p-2 text-left">Meta</th>
                <th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {flyers.map(f => (
                <tr key={f.id} className="border-b">
                  <td className="text-black p-2">{f.nombre}</td>
                  <td className="text-black p-2">{f.descripcion}</td>
                  <td className="text-black p-2">{f.promocion}</td>
                  <td>{f.codigoCampana || '—'}</td>
                  <td className="text-black p-2">{f.metaObjetivo || '—'}</td>
                  <td className="p-2">
                    <Button variant="destructive" onClick={() => handleDeleteFlyer(f.id)} disabled={loading} size="sm">Eliminar</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )}

  async function handleDeleteLocal(id: number) {
    const asignado = asignaciones.some(a => a.localId === id);
    if (asignado && !window.confirm('Este local tiene asignaciones activas. ¿Seguro que deseas eliminarlo? Se eliminarán también las asignaciones.')) return;
    setLoading(true);
    await fetch(`/api/admin/locales/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    fetchLocales();
    setLoading(false);
  }

  // Asignar flyer a local
  async function handleAsignar(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/admin/flyer-local', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        flyerId: Number(asignForm.flyerId),
        localId: Number(asignForm.localId),
        cantidad: Number(asignForm.cantidad),
        codigoSecundario: asignForm.codigoSecundario
      })
    });
    const data = await res.json();
    setQr(data.qr);
    setScanUrl(data.scanUrl);
    setLoading(false);
  }

  // Marcar notificación como leída
  async function handleMarkNotificationRead(id: number) {
    await fetch(`/api/admin/notificaciones/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchNotificaciones();
  }

  // Colores para gráficos
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <Button onClick={() => window.location.href = '/admin/dashboard'} className="bg-blue-600 text-white">Volver a Dashboard</Button>
        
        <div className="relative">
          <Button onClick={() => fetchNotificaciones()} className="bg-transparent hover:bg-blue-100 text-blue-800">
            <Bell />
            {notificaciones.filter(n => !n.leida).length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                {notificaciones.filter(n => !n.leida).length}
              </span>
            )}
          </Button>
          
          {notificaciones.length > 0 && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg z-10 max-h-96 overflow-auto">
              {notificaciones.map(n => (
                <div key={n.id} className={`p-3 border-b ${!n.leida ? 'bg-blue-50' : ''}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <Badge variant={n.tipo === 'meta_alcanzada' ? 'success' : 'default'}>{n.tipo}</Badge>
                      <p className="mt-1">{n.mensaje}</p>
                      <p className="text-xs text-gray-500">{new Date(n.fecha).toLocaleString()}</p>
                    </div>
                    {!n.leida && (
                      <Button size="sm" variant="ghost" onClick={() => handleMarkNotificationRead(n.id)}>
                        Marcar leída
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-2 pt-6">
            <TabButton active={tab === 'dashboard'} onClick={() => setTab('dashboard')}>Dashboard</TabButton>
            <TabButton active={tab === 'flyers'} onClick={() => setTab('flyers')}>Flyers</TabButton>
            <TabButton active={tab === 'locales'} onClick={() => setTab('locales')}>Locales</TabButton>
            <TabButton active={tab === 'asignaciones'} onClick={() => setTab('asignaciones')}>Asignar Flyer</TabButton>
            <TabButton active={tab === 'reportes'} onClick={() => setTab('reportes')}>Reportes</TabButton>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {tab === 'dashboard' && dashboardData && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Total Escaneos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{dashboardData.totalEscaneos}</div>
                  <div className="text-sm text-gray-500 mt-1">
                    {dashboardData.tendencia > 0 ? '+' : ''}{dashboardData.tendencia}% vs periodo anterior
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Escaneos Últimos 7 días</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{dashboardData.escaneos7Dias}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Escaneos Últimos 30 días</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{dashboardData.escaneos30Dias}</div>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tendencia de Escaneos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={dashboardData.tendenciaDiaria}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="fecha" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="cantidad" stroke="#8884d8" activeDot={{ r: 8 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Escaneos por Método de Identificación</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={dashboardData.escaneosPorMetodo}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          nameKey="name"
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        >
                          {dashboardData.escaneosPorMetodo.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Comparativa de Rendimiento</CardTitle>
                    <Select value={periodoComparacion} onValueChange={(value) => {
                      setPeriodoComparacion(value);
                      fetchDashboardData();
                    }}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Periodo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">Últimos 7 días</SelectItem>
                        <SelectItem value="30">Últimos 30 días</SelectItem>
                        <SelectItem value="90">Últimos 90 días</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent>
                  {comparativaData && (
                    <div className="h-96">
                      <Tabs defaultValue="flyers">
                        <TabsList className="mb-4">
                          <TabsTrigger value="flyers">Por Flyer</TabsTrigger>
                          <TabsTrigger value="locales">Por Local</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="flyers">
                          <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={comparativaData.porFlyer}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="nombre" />
                              <YAxis />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="actual" name="Periodo Actual" fill="#8884d8" />
                              <Bar dataKey="anterior" name="Periodo Anterior" fill="#82ca9d" />
                            </BarChart>
                          </ResponsiveContainer>
                        </TabsContent>
                        
                        <TabsContent value="locales">
                          <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={comparativaData.porLocal}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="nombre" />
                              <YAxis />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="actual" name="Periodo Actual" fill="#8884d8" />
                              <Bar dataKey="anterior" name="Periodo Anterior" fill="#82ca9d" />
                            </BarChart>
                          </ResponsiveContainer>
                        </TabsContent>
                      </Tabs>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
        
        {tab === 'flyers' && (
          <Card className="mb-8">
            <CardHeader><CardTitle>Gestión de Flyers</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleCreateFlyer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-1">Nombre</label>
                  <Input value={form.nombre} onChange={e => setForm((f: any) => ({ ...f, nombre: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Descripción</label>
                  <Input value={form.descripcion} onChange={e => setForm((f: any) => ({ ...f, descripcion: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Promoción</label>
                  <Input value={form.promocion} onChange={e => setForm((f: any) => ({ ...f, promocion: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Código de Campaña (opcional)</label>
                  <Input value={form.codigoCampana} onChange={e => setForm((f: any) => ({ ...f, codigoCampana: e.target.value }))} placeholder="Para múltiples locales" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Meta de Escaneos</label>
                  <Input type="number" value={form.metaObjetivo} onChange={e => setForm((f: any) => ({ ...f, metaObjetivo: e.target.value }))} placeholder="Para notificaciones" />
                </div>
                <div className="flex items-end">
                  <Button type="submit" disabled={loading} className="w-full">Crear Flyer</Button>
                </div>
              </form>
              
              <div className="overflow-x-auto">
                <table className="w-full bg-white rounded shadow">
                  <thead>
                    <tr>
                      <th className="text-black p-2 text-left">Nombre</th>
                      <th className="text-black p-2 text-left">Descripción</th>
                      <th className="text-black p-2 text-left">Promoción</th>
                      // In the flyer form section
                      <Input 
                        type="text" 
                        value={flyerForm.codigoCampana || ''} 
                        onChange={e => setFlyerForm((f: any) => ({ ...f, codigoCampana: e.target.value }))} 
                        placeholder="Código de Campaña (opcional)" 
                      />
                      <div className="text-xs text-gray-500 mb-2">
                        Si se especifica, este código se puede usar para escaneos sin QR específico por local
                      </div>
                      
                      // In the flyers table
                      <th>Código Campaña</th>
                      <th className="text-black p-2 text-left">Meta</th>
                      <th className="p-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {flyers.map(f => (
                      <tr key={f.id} className="border-b">
                        <td className="text-black p-2">{f.nombre}</td>
                        <td className="text-black p-2">{f.descripcion}</td>
                        <td className="text-black p-2">{f.promocion}</td>
                        <td>{f.codigoCampana || '—'}</td>
                        <td className="text-black p-2">{f.metaObjetivo || '—'}</td>
                        <td className="p-2">
                          <Button variant="destructive" onClick={() => handleDeleteFlyer(f.id)} disabled={loading} size="sm">Eliminar</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
        
        {tab === 'locales' && (
          <Card className="mb-8">
            <CardHeader><CardTitle>Gestión de Locales</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleCreateLocal} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-1">Nombre</label>
                  <Input value={localForm.nombre} onChange={e => setLocalForm((f: any) => ({ ...f, nombre: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Dirección</label>
                  <Input value={localForm.direccion} onChange={e => setLocalForm((f: any) => ({ ...f, direccion: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Contacto</label>
                  <Input value={localForm.contacto} onChange={e => setLocalForm((f: any) => ({ ...f, contacto: e.target.value }))} placeholder="URL o teléfono" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Latitud</label>
                  <Input type="number" step="any" value={localForm.latitud} onChange={
                    e => setLocalForm((f: any) => ({ ...f, latitud: e.target.value }))} 
                    // Add to local form
                    <div className="border p-4 rounded-lg mb-4">
                      <h3 className="font-semibold mb-2">Datos de Geolocalización</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <Input 
                          type="number" 
                          step="0.000001"
                          value={localForm.latitud || ''} 
                          onChange={e => setLocalForm((f: any) => ({ ...f, latitud: e.target.value }))} 
                          placeholder="Latitud" 
                        />
                        <Input 
                          type="number" 
                          step="0.000001"
                          value={localForm.longitud || ''} 
                          onChange={e => setLocalForm((f: any) => ({ ...f, longitud: e.target.value }))} 
                          placeholder="Longitud" 
                        />
                        <Input 
                          type="number" 
                          min="10"
                          max="1000"
                          value={localForm.radio || 100} 
                          onChange={e => setLocalForm((f: any) => ({ ...f, radio: e.target.value }))} 
                          placeholder="Radio (metros)"