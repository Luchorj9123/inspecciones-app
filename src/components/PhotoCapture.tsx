import { useEffect, useRef, useState } from 'react';
import { v4 as uuid } from 'uuid';
import { comprimirImagen } from '../utils/comprimirImagen';
import { guardarFoto, obtenerFoto } from '../utils/fotosRepo';
import type { FotoRef } from '../types';

interface Props {
  inspeccionId: string;
  itemId: string;
  fotos: FotoRef[]; // solo referencias livianas (id + nombre), la imagen vive en Firestore
  onChange: (fotos: FotoRef[]) => void;
}

// Captura o selecciona fotos desde la cámara del celular/tablet. Cada foto se
// comprime y se guarda como documento aparte en Firestore (subcolección
// "fotos" de la inspección), evitando así usar Firebase Storage (plan pago).
// Funciona sin señal: Firestore guarda todo local y sincroniza solo al volver
// la conexión.
export function PhotoCapture({ inspeccionId, itemId, fotos, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});

  useEffect(() => {
    fotos.forEach((f) => {
      if (previews[f.id]) return;
      obtenerFoto(inspeccionId, f.id).then((dataUrl) => {
        if (dataUrl) setPreviews((prev) => ({ ...prev, [f.id]: dataUrl }));
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fotos]);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const nuevas: FotoRef[] = [...fotos];
    for (const file of Array.from(files)) {
      const dataUrl = await comprimirImagen(file);
      const id = uuid();
      await guardarFoto(inspeccionId, id, dataUrl, file.name);
      setPreviews((prev) => ({ ...prev, [id]: dataUrl }));
      nuevas.push({ id, nombreArchivo: file.name, dataUrl: '' });
    }
    onChange(nuevas);
  };

  const quitarFoto = (id: string) => onChange(fotos.filter((f) => f.id !== id));

  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {fotos.map((f) => (
        <div key={f.id} className="relative">
          {previews[f.id] ? (
            <img src={previews[f.id]} alt="evidencia" className="w-16 h-16 object-cover rounded border" />
          ) : (
            <div className="w-16 h-16 rounded border bg-gray-100 animate-pulse" />
          )}
          <button
            type="button"
            onClick={() => quitarFoto(f.id)}
            className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full w-4 h-4 text-[10px] leading-4"
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-16 h-16 border-2 border-dashed rounded flex items-center justify-center text-gray-400 text-xl"
      >
        +
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
