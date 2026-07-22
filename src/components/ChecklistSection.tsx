import type { EspacioChecklist } from '../types';
import { PhotoCapture } from './PhotoCapture';

interface Props {
  inspeccionId: string;
  espacio: EspacioChecklist;
  onChange: (espacio: EspacioChecklist) => void;
}

// Sección colapsable con todos los ítems de un espacio (ej. "Cocina"),
// replicando exactamente los campos del formato físico: Inspeccionado (Sí/No),
// Hallazgo (Sí/No), Observación y fotos de evidencia.
export function ChecklistSection({ inspeccionId, espacio, onChange }: Props) {
  const setAplica = (aplica: boolean) => onChange({ ...espacio, aplica });

  const setItem = (itemId: string, patch: Partial<(typeof espacio.items)[number]>) => {
    onChange({
      ...espacio,
      items: espacio.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
    });
  };

  return (
    <details className="border rounded-lg mb-3 bg-white" open>
      <summary className="cursor-pointer select-none px-4 py-3 font-semibold bg-brand-500 text-white rounded-t-lg flex justify-between items-center">
        <span>{espacio.nombre}</span>
        <label className="flex items-center gap-1 text-xs font-normal" onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={espacio.aplica} onChange={(e) => setAplica(e.target.checked)} />
          Aplica
        </label>
      </summary>
      {espacio.aplica && (
        <div className="p-4 space-y-4">
          {espacio.items.map((item) => (
            <div key={item.id} className="border-b pb-3 last:border-b-0">
              <p className="text-sm font-medium">{item.descripcion}</p>
              <div className="flex gap-4 mt-1 text-sm">
                <div>
                  <span className="text-gray-500 mr-2">Inspeccionado:</span>
                  {['Si', 'No'].map((v) => (
                    <label key={v} className="mr-2">
                      <input
                        type="radio"
                        name={`${item.id}-insp`}
                        checked={item.inspeccionado === v}
                        onChange={() => setItem(item.id, { inspeccionado: v as 'Si' | 'No' })}
                      />{' '}
                      {v}
                    </label>
                  ))}
                </div>
                <div>
                  <span className="text-gray-500 mr-2">Hallazgo:</span>
                  {['Si', 'No'].map((v) => (
                    <label key={v} className="mr-2">
                      <input
                        type="radio"
                        name={`${item.id}-hall`}
                        checked={item.hallazgo === v}
                        onChange={() => setItem(item.id, { hallazgo: v as 'Si' | 'No' })}
                      />{' '}
                      {v}
                    </label>
                  ))}
                </div>
              </div>
              <textarea
                className="w-full mt-2 border rounded p-1 text-sm"
                placeholder="Observación (opcional)"
                value={item.observacion}
                onChange={(e) => setItem(item.id, { observacion: e.target.value })}
              />
              <PhotoCapture
                inspeccionId={inspeccionId}
                itemId={item.id}
                fotos={item.fotos}
                onChange={(fotos) => setItem(item.id, { fotos })}
              />
            </div>
          ))}
        </div>
      )}
    </details>
  );
}
