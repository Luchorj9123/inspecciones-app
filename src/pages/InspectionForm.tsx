import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { obtenerInspeccion, guardarInspeccion } from '../utils/inspeccionesRepo';
import { ChecklistSection } from '../components/ChecklistSection';
import { SignaturePad } from '../components/SignaturePad';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { EspacioChecklist, Inspeccion } from '../types';

// Autoguardado: cada vez que el usuario diligencia un campo, se guarda de
// inmediato (localmente si no hay señal, y sincroniza solo cuando la haya).
// Así "se puede guardar el archivo conforme avanza" sin perder nada.
export function InspectionForm() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const online = useOnlineStatus();
  const [insp, setInsp] = useState<Inspeccion | null>(null);
  const [guardadoEn, setGuardadoEn] = useState<string>('');

  useEffect(() => {
    if (id) obtenerInspeccion(id).then(setInsp);
  }, [id]);

  const guardar = useCallback(async (actualizado: Inspeccion) => {
    setInsp(actualizado);
    await guardarInspeccion(actualizado);
    setGuardadoEn(new Date().toLocaleTimeString());
  }, []);

  const actualizarEspacio = (espacio: EspacioChecklist) => {
    if (!insp) return;
    guardar({ ...insp, espacios: insp.espacios.map((e) => (e.id === espacio.id ? espacio : e)), estado: 'en_progreso' });
  };

  const finalizar = () => {
    if (!insp) return;
    guardar({ ...insp, estado: 'finalizada' });
    nav(`/inspeccion/${insp.id}`);
  };

  if (!insp) return <div className="p-8 text-center text-gray-500">Cargando inspección…</div>;

  return (
    <div className="max-w-3xl mx-auto p-4 pb-24">
      <div className="flex justify-between items-center mb-3 sticky top-0 bg-gray-50/95 backdrop-blur py-2 z-10">
        <div>
          <Link to="/" className="text-xs text-gray-500">
            ← Volver
          </Link>
          <h1 className="text-base font-bold text-brand-500">{insp.codigoInterno}</h1>
        </div>
        <div className="text-right text-xs text-gray-500">
          <div className={online ? 'text-green-600' : 'text-orange-600'}>{online ? '● En línea' : '● Sin señal'}</div>
          {guardadoEn && <div>Guardado {guardadoEn}</div>}
        </div>
      </div>

      {insp.espacios.map((espacio) => (
        <ChecklistSection key={espacio.id} inspeccionId={insp.id} espacio={espacio} onChange={actualizarEspacio} />
      ))}

      <div className="bg-white border rounded-lg p-4 mb-3">
        <p className="text-sm font-medium mb-1">Observaciones adicionales</p>
        <textarea
          className="w-full border rounded p-2 text-sm"
          rows={4}
          value={insp.observacionesAdicionales}
          onChange={(e) => guardar({ ...insp, observacionesAdicionales: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <SignaturePad
          label="Firma del inspector"
          value={insp.firmaInspectorDataUrl}
          onSave={(dataUrl) => guardar({ ...insp, firmaInspectorDataUrl: dataUrl })}
        />
        <SignaturePad
          label="Firma del propietario"
          value={insp.firmaClienteDataUrl}
          onSave={(dataUrl) => guardar({ ...insp, firmaClienteDataUrl: dataUrl })}
        />
      </div>

      <button onClick={finalizar} className="w-full bg-green-600 text-white rounded-lg py-3 font-medium">
        Finalizar inspección
      </button>
    </div>
  );
}
