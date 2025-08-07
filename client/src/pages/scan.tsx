import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

interface ScanData {
  promocion: string;
  local?: string;
  flyer: string;
  descuento: string;
  urlLocal?: string;
  codigoCliente: string;
  requiereConfirmacion: boolean;
  scanId?: number;
  locales?: Array<{id: number, nombre: string}>;
}

export default function ScanPage() {
  const { codigo } = useParams<{ codigo: string }>();
  const [data, setData] = useState<ScanData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [selectedLocalId, setSelectedLocalId] = useState<string>('');
  const [confirmingLocal, setConfirmingLocal] = useState(false);
  const [geoPermission, setGeoPermission] = useState<'granted' | 'denied' | 'pending'>('pending');

  useEffect(() => {
    async function requestGeolocation() {
      if (navigator.geolocation) {
        try {
          setGeoPermission('pending');
          navigator.geolocation.getCurrentPosition(
            position => {
              setGeoPermission('granted');
              fetchScan(position.coords.latitude, position.coords.longitude, position.coords.accuracy);
            },
            error => {
              console.error("Error obteniendo geolocalización:", error);
              setGeoPermission('denied');
              fetchScan();
            }
          );
        } catch (err) {
          console.error("Error solicitando geolocalización:", err);
          setGeoPermission('denied');
          fetchScan();
        }
      } else {
        console.log("Geolocalización no soportada");
        setGeoPermission('denied');
        fetchScan();
      }
    }

    async function fetchScan(lat?: number, lng?: number, accuracy?: number) {
      setLoading(true);
      setError(null);
      try {
        const payload: any = {};
        if (lat !== undefined && lng !== undefined) {
          payload.lat = lat;
          payload.lng = lng;
          payload.accuracy = accuracy;
        }

        const res = await fetch(`/api/scan/${codigo}`, { 
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error('Código no válido o expirado');
        const result = await res.json();
        
        if (!result.success) {
          throw new Error(result.message || 'Error al procesar el QR');
        }
        
        setData(result);
      } catch (err: any) {
        setError(err.message || 'Error al procesar el QR');
      } finally {
        setLoading(false);
      }
    }

    if (codigo) {
      requestGeolocation();
    }
  }, [codigo]);

  const handleCopy = () => {
    if (data) {
      navigator.clipboard.writeText(data.codigoCliente);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleConfirmLocal = async () => {
    if (!data || !selectedLocalId) return;
    
    setConfirmingLocal(true);
    try {
      const res = await fetch(`/api/scan/${codigo}/confirmar-local`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          scanId: data.scanId,
          localId: selectedLocalId
        })
      });

      if (!res.ok) throw new Error('Error al confirmar local');
      const result = await res.json();
      
      if (!result.success) {
        throw new Error(result.message || 'Error al confirmar local');
      }
      
      // Actualizar datos con el local confirmado
      setData(prev => prev ? {
        ...prev,
        local: result.local,
        urlLocal: result.urlLocal,
        requiereConfirmacion: false
      } : null);
    } catch (err: any) {
      setError(err.message || 'Error al confirmar local');
    } finally {
      setConfirmingLocal(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando promoción...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-600">{error}</div>;
  if (!data) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-main">
      <Card className="max-w-lg w-full mx-4">
        <CardHeader>
          <CardTitle className="text-2xl text-center text-black">¡Felicidades! 🎉</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center mb-6">
            <div className="text-4xl font-bold text-green-600 mb-2">{data.descuento} OFF</div>
            <div className="text-lg mb-2 text-black">{data.promocion}</div>
            <div className="text-md text-blue-900 mb-2">Campaña: <b>{data.flyer}</b></div>
            
            {data.requiereConfirmacion ? (
              <div className="my-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h3 className="font-semibold mb-2">Selecciona el local donde estás</h3>
                <p className="text-sm mb-3">Para completar tu promoción, indica en qué local te encuentras:</p>
                
                <Select value={selectedLocalId} onValueChange={setSelectedLocalId}>
                  <SelectTrigger className="w-full mb-2">
                    <SelectValue placeholder="Selecciona un local" />
                  </SelectTrigger>
                  <SelectContent>
                    {data.locales?.map(local => (
                      <SelectItem key={local.id} value={local.id.toString()}>{local.nombre}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Button 
                  onClick={handleConfirmLocal} 
                  disabled={!selectedLocalId || confirmingLocal}
                  className="w-full mt-2"
                >
                  {confirmingLocal ? 'Confirmando...' : 'Confirmar Local'}
                </Button>
              </div>
            ) : (
              <div className="text-md text-blue-900 mb-2">Local: <b>{data.local || 'No especificado'}</b></div>
            )}
          </div>
          
          <div className="flex flex-col items-center mb-6">
            <div className="bg-blue-100 text-blue-900 rounded-lg px-6 py-4 text-xl font-mono mb-2 select-all">
              {data.codigoCliente}
            </div>
            <Button onClick={handleCopy} className="mb-2">{copied ? '¡Copiado!' : 'Copiar código'}</Button>
            <div className="text-xs text-blue-900 mb-2">Guarda este código o haz un screenshot. Preséntalo en el local para canjear tu promoción.</div>
          </div>
          
          {data.urlLocal && !data.requiereConfirmacion && (
            <Button asChild className="w-full bg-green-600 hover:bg-green-700 text-white text-lg">
              <a href={data.urlLocal} target="_blank" rel="noopener noreferrer">Ir al sitio/red social del local</a>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}