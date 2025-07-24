import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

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
  const [tab, setTab] = useState<'flyers' | 'locales' | 'asignaciones' | 'reportes'>('flyers');
  const [flyers, setFlyers] = useState<any[]>([]);
  const [locales, setLocales] = useState<any[]>([]);
  const [asignaciones, setAsignaciones] = useState<any[]>([]);
  const [reportes, setReportes] = useState<any[]>([]);
  const [qr, setQr] = useState<string | null>(null);
  const [scanUrl, setScanUrl] = useState<string | null>(null);
  const [form, setForm] = useState<any>({ nombre: '', descripcion: '', promocion: '' });
  const [localForm, setLocalForm] = useState<any>({ nombre: '', direccion: '', contacto: '', web: '' });
  const [asignForm, setAsignForm] = useState<any>({ flyerId: '', localId: '', cantidad: 1 });
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('adminToken');

  // Filtros para reportes
  const [filtroFlyer, setFiltroFlyer] = useState('');
  const [filtroLocal, setFiltroLocal] = useState('');
  const [filtroDesde, setFiltroDesde] = useState('');
  const [filtroHasta, setFiltroHasta] = useState('');

  // Fetch data
  useEffect(() => { if (tab === 'flyers') fetchFlyers(); }, [tab]);
  useEffect(() => { if (tab === 'locales') fetchLocales(); }, [tab]);
  useEffect(() => { if (tab === 'asignaciones') { fetchFlyers(); fetchLocales(); } }, [tab]);
  useEffect(() => { if (tab === 'reportes') fetchReportes(); }, [tab]);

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

  // CRUD Flyers
  async function handleCreateFlyer(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch('/api/admin/flyers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form)
    });
    setForm({ nombre: '', descripcion: '', promocion: '' });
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
    setLocalForm({ nombre: '', direccion: '', contacto: '', web: '' });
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
        cantidad: Number(asignForm.cantidad)
      })
    });
    const data = await res.json();
    setQr(data.qr);
    setScanUrl(data.scanUrl);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-end">
        <Button onClick={() => window.location.href = '/admin/dashboard'} className="bg-blue-600 text-white">Volver a Dashboard</Button>
      </div>
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-2 pt-6">
            <TabButton active={tab === 'flyers'} onClick={() => setTab('flyers')}>Flyers</TabButton>
            <TabButton active={tab === 'locales'} onClick={() => setTab('locales')}>Locales</TabButton>
            <TabButton active={tab === 'asignaciones'} onClick={() => setTab('asignaciones')}>Asignar Flyer</TabButton>
            <TabButton active={tab === 'reportes'} onClick={() => setTab('reportes')}>Reportes</TabButton>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {tab === 'flyers' && (
          <Card className="mb-8">
            <CardHeader><CardTitle>Gestión de Flyers</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleCreateFlyer} className="flex flex-col md:flex-row gap-2 mb-4">
                <Input placeholder="Nombre" value={form.nombre} onChange={e => setForm((f: any) => ({ ...f, nombre: e.target.value }))} required />
                <Input placeholder="Descripción" value={form.descripcion} onChange={e => setForm((f: any) => ({ ...f, descripcion: e.target.value }))} />
                <Input placeholder="Promoción" value={form.promocion} onChange={e => setForm((f: any) => ({ ...f, promocion: e.target.value }))} />
                <Button type="submit" disabled={loading}>Crear</Button>
              </form>
              <table className="w-full bg-white rounded shadow">
                <thead><tr><th className="text-black">Nombre</th><th className="text-black">Descripción</th><th className="text-black">Promoción</th><th></th></tr></thead>
                <tbody>
                  {flyers.map(f => (
                    <tr key={f.id} className="border-b">
                      <td className="text-black">{f.nombre}</td>
                      <td className="text-black">{f.descripcion}</td>
                      <td className="text-black">{f.promocion}</td>
                      <td><Button variant="destructive" onClick={() => handleDeleteFlyer(f.id)} disabled={loading}>Eliminar</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
        {tab === 'locales' && (
          <Card className="mb-8">
            <CardHeader><CardTitle>Gestión de Locales</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleCreateLocal} className="flex flex-col md:flex-row gap-2 mb-4">
                <Input placeholder="Nombre" value={localForm.nombre} onChange={e => setLocalForm((f: any) => ({ ...f, nombre: e.target.value }))} required />
                <Input placeholder="Dirección" value={localForm.direccion} onChange={e => setLocalForm((f: any) => ({ ...f, direccion: e.target.value }))} />
                <Input placeholder="Contacto" value={localForm.contacto} onChange={e => setLocalForm((f: any) => ({ ...f, contacto: e.target.value }))} />
                <Input placeholder="Web o Red Social" value={localForm.web || ''} onChange={e => setLocalForm((f: any) => ({ ...f, web: e.target.value }))} />
                <Button type="submit" disabled={loading}>Crear</Button>
              </form>
              <table className="w-full bg-white rounded shadow">
                <thead><tr><th className="text-black">Nombre</th><th className="text-black">Dirección</th><th className="text-black">Contacto</th><th className="text-black">Web/Red</th><th></th></tr></thead>
                <tbody>
                  {locales.map(l => (
                    <tr key={l.id} className="border-b">
                      <td className="text-black">{l.nombre}</td>
                      <td className="text-black">{l.direccion}</td>
                      <td className="text-black">{l.contacto}</td>
                      <td className="text-black">{l.web || ''}</td>
                      <td><Button variant="destructive" onClick={() => handleDeleteLocal(l.id)} disabled={loading}>Eliminar</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
        {tab === 'asignaciones' && (
          <Card className="mb-8">
            <CardHeader><CardTitle>Asignar Flyer a Local</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleAsignar} className="flex flex-col md:flex-row gap-2 mb-4">
                <select value={asignForm.flyerId} onChange={e => setAsignForm((f: any) => ({ ...f, flyerId: e.target.value }))} required className="border rounded px-2 py-1">
                  <option value="">Selecciona Flyer</option>
                  {flyers.map((f: any) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
                </select>
                <select value={asignForm.localId} onChange={e => setAsignForm((f: any) => ({ ...f, localId: e.target.value }))} required className="border rounded px-2 py-1">
                  <option value="">Selecciona Local</option>
                  {locales.map((l: any) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
                </select>
                <Input type="number" min={1} value={asignForm.cantidad} onChange={e => setAsignForm((f: any) => ({ ...f, cantidad: e.target.value }))} required placeholder="Cantidad" />
                <Button type="submit" disabled={loading}>Asignar y Generar QR</Button>
              </form>
              {qr && (
                <div className="mt-4">
                  <p className="mb-2">QR generado para escaneo:</p>
                  <img src={qr} alt="QR" style={{ width: 180, height: 180 }} />
                  {scanUrl && <p className="mt-2 text-xs">URL: <a href={scanUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">{scanUrl}</a></p>}
                </div>
              )}
            </CardContent>
          </Card>
        )}
        {tab === 'reportes' && (
          <Card className="mb-8">
            <CardHeader><CardTitle>Reportes de Escaneos</CardTitle></CardHeader>
            <CardContent>
              <form className="flex flex-wrap gap-2 mb-4 items-end">
                <select value={filtroFlyer} onChange={e => setFiltroFlyer(e.target.value)} className="border rounded px-2 py-1">
                  <option value="">Todos los Flyers</option>
                  {flyers.map((f: any) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
                </select>
                <select value={filtroLocal} onChange={e => setFiltroLocal(e.target.value)} className="border rounded px-2 py-1">
                  <option value="">Todos los Locales</option>
                  {locales.map((l: any) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
                </select>
                <Input type="date" value={filtroDesde} onChange={e => setFiltroDesde(e.target.value)} placeholder="Desde" />
                <Input type="date" value={filtroHasta} onChange={e => setFiltroHasta(e.target.value)} placeholder="Hasta" />
                <Button type="button" onClick={fetchReportes} disabled={loading}>Filtrar</Button>
                <Button type="button" onClick={async () => {
                  const params = new URLSearchParams();
                  if (filtroFlyer) params.append('flyerId', filtroFlyer);
                  if (filtroLocal) params.append('localId', filtroLocal);
                  if (filtroDesde) params.append('desde', filtroDesde);
                  if (filtroHasta) params.append('hasta', filtroHasta);
                  window.open(`/api/admin/export-analytics?${params.toString()}`, '_blank');
                }} variant="outline">Descargar Excel</Button>
              </form>
              <table className="w-full bg-white rounded shadow text-xs">
                <thead><tr><th>Flyer</th><th>Local</th><th>Cantidad</th><th>Total Escaneos</th><th>Detalles</th></tr></thead>
                <tbody>
                  {reportes.map(r => (
                    <tr key={r.flyerLocal.id} className="border-b">
                      <td>{flyers.find(f => f.id === r.flyerLocal.flyerId)?.nombre || r.flyerLocal.flyerId}</td>
                      <td>{locales.find(l => l.id === r.flyerLocal.localId)?.nombre || r.flyerLocal.localId}</td>
                      <td>{r.flyerLocal.cantidad}</td>
                      <td>{r.totalEscaneos}</td>
                      <td>
                        {r.escaneos && r.escaneos.length > 0 ? (
                          <details>
                            <summary>Ver</summary>
                            <table className="min-w-[400px] text-xs mt-2">
                              <thead><tr><th>Fecha</th><th>Código Cliente</th><th>IP</th><th>User Agent</th></tr></thead>
                              <tbody>
                                {r.escaneos.map((e: any, i: number) => (
                                  <tr key={i}>
                                    <td>{e.fecha ? new Date(e.fecha).toLocaleString() : ''}</td>
                                    <td>{e.codigoCliente || ''}</td>
                                    <td>{e.ip || ''}</td>
                                    <td>{e.userAgent ? e.userAgent.substring(0, 30) : ''}</td>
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
        )}
      </div>
    </div>
  );
} 