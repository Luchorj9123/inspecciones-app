import { useEffect, useRef } from 'react';
import SignaturePadLib from 'signature_pad';

interface Props {
  label: string;
  onSave: (dataUrl: string) => void;
  value?: string;
}

// Firma digital en pantalla (dedo o stylus), usada para inspector y propietario.
export function SignaturePad({ label, onSave, value }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const padRef = useRef<SignaturePadLib | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    padRef.current = new SignaturePadLib(canvasRef.current, { backgroundColor: 'rgb(255,255,255)' });
    return () => padRef.current?.off();
  }, []);

  const limpiar = () => padRef.current?.clear();
  const guardar = () => {
    if (padRef.current && !padRef.current.isEmpty()) {
      onSave(padRef.current.toDataURL('image/png'));
    }
  };

  return (
    <div className="border rounded p-2">
      <p className="text-sm font-medium mb-1">{label}</p>
      {value ? (
        <img src={value} alt={label} className="h-24 border rounded bg-white" />
      ) : (
        <canvas ref={canvasRef} width={300} height={120} className="border rounded bg-white touch-none" />
      )}
      <div className="flex gap-2 mt-1">
        <button type="button" onClick={limpiar} className="text-xs px-2 py-1 bg-gray-100 rounded">
          Limpiar
        </button>
        <button type="button" onClick={guardar} className="text-xs px-2 py-1 bg-brand-500 text-white rounded">
          Guardar firma
        </button>
      </div>
    </div>
  );
}
