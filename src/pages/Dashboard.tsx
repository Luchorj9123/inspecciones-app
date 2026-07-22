import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { suscribirseAInspecciones } from '../utils/inspeccionesRepo';
import type { Inspeccion } from '../types';
import { PLANTILLAS_LABEL } from '../types';

export function Dashboard() {
  const { usuario, logout } = useAuth();
  const online = useOnlineStatus();
  const [inspecciones, setInspecciones] = useState<Inspeccion[]>([]);

  useEffect(() => suscribirseAInspecciones(setInspecciones), []);

  return (
    <div className="max-w-3xl mx-auto p-4">
      <header className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-lg font-bold text-brand-500">Recibe Seguro</h1>
          <p className="text-xs text-gray-500">
            {usuario?.nombre} · {usuario?.rol}{' '}
            <span className={online ? 'text-green-600' : 'text-orange-600'}>
              {online ? '● En línea' : '● Sin señal (se guarda localmente)'}
            </span>
          </p>
        </div>
        <button onClick={logout} className="text-sm text-gray-500 underline">
          Salir
        </button>
      </header>

      <Link
        to="/nueva"
        className="block w-full text-center bg-brand-500 text-white rounded-lg py-3 font-medium mb-4"
      >
        + Nueva inspección
      </Link>

      <div className="space-y-2">
        {inspecciones.map((insp) => (
          <Link
            key={insp.id}
            to={`/inspeccion/${insp.id}`}
            className="block bg-white border rounded-lg p-3 shadow-sm"
          >
            <div className="flex justify-between">
              <span className="font-medium text-sm">{insp.codigoInterno}</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  insp.estado === 'finalizada' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}
              >
                {insp.estado}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              {PLANTILLAS_LABEL[insp.plantillaId]} · {insp.ubicacion.proyecto} · {insp.cliente.nombre}
            </p>
          </Link>
        ))}
        {inspecciones.length === 0 && (
          <p className="text-center text-gray-400 text-sm py-8">Aún no hay inspecciones registradas.</p>
        )}
      </div>
    </div>
  );
}
