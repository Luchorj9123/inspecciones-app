import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuid } from 'uuid';
import { useAuth } from '../context/AuthContext';
import { crearEspaciosDesdeTemplate } from '../data/templates';
import { PLANTILLAS_LABEL } from '../types';
import type { Inspeccion, PlantillaId, TipoInmueble } from '../types';
import { generarCodigoInterno } from '../utils/coding';
import { guardarInspeccion, contarInspeccionesDelDia } from '../utils/inspeccionesRepo';

const TIPOS: TipoInmueble[] = ['Apartamento', 'Casa', 'Oficina', 'Local'];

// Formulario inicial: datos del cliente, del inmueble, de quién entrega y del
// equipo de inspección. Con esto se genera automáticamente el código interno
// de codificación y se crea el checklist según la plantilla elegida.
export function NewInspection() {
  const { usuario } = useAuth();
  const nav = useNavigate();
  const [plantillaId, setPlantillaId] = useState<PlantillaId>('ACABADOS_MENOS_50');
  const [tipoInmueble, setTipoInmueble] = useState<TipoInmueble>('Apartamento');
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10));
  const [ciudad, setCiudad] = useState('');
  const [constructora, setConstructora] = useState('');
  const [proyecto, setProyecto] = useState('');
  const [direccion, setDireccion] = useState('');
  const [torre, setTorre] = useState('');
  const [aptoCasaOfic, setAptoCasaOfic] = useState('');
  const [garaje, setGaraje] = useState('');
  const [deposito, setDeposito] = useState('');
  const [clienteNombre, setClienteNombre] = useState('');
  const [clienteId, setClienteId] = useState('');
  const [clienteCorreo, setClienteCorreo] = useState('');
  const [clienteTel, setClienteTel] = useState('');
  const [entregaNombre, setEntregaNombre] = useState('');
  const [entregaId, setEntregaId] = useState('');
  const [entregaCargo, setEntregaCargo] = useState('');
  const [inspectoresApoyo, setInspectoresApoyo] = useState('');
  const [guardando, setGuardando] = useState(false);

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario) return;
    setGuardando(true);
    try {
      const prefijoFecha = `RS-${fecha.replace(/-/g, '')}`;
      const consecutivo = (await contarInspeccionesDelDia(prefijoFecha)) + 1;
      const codigoInterno = generarCodigoInterno({ fechaISO: fecha, constructora, proyecto, tipoInmueble, consecutivo });

      const nueva: Inspeccion = {
        id: codigoInterno,
        codigoInterno,
        plantillaId,
        tipoInmueble,
        fechaInspeccion: fecha,
        ubicacion: { ciudad, constructora, proyecto, direccion, torre, aptoCasaOfic, garaje, deposito },
        cliente: { nombre: clienteNombre, identificacion: clienteId, correo: clienteCorreo, telefono: clienteTel },
        personaEntrega: { nombre: entregaNombre, identificacion: entregaId, cargo: entregaCargo },
        inspectorPrincipalUid: usuario.uid,
        inspectorPrincipalNombre: usuario.nombre,
        inspectoresApoyo: inspectoresApoyo.split(',').map((s) => s.trim()).filter(Boolean),
        espacios: crearEspaciosDesdeTemplate(plantillaId),
        observacionesAdicionales: '',
        estado: 'borrador',
        creadoPor: usuario.uid,
        creadoEn: new Date().toISOString(),
        actualizadoEn: new Date().toISOString(),
        pendienteSync: true,
      };
      await guardarInspeccion(nueva);
      nav(`/inspeccion/${nueva.id}`);
    } finally {
      setGuardando(false);
    }
  };

  const input = (label: string, value: string, setter: (v: string) => void, required = true, type = 'text') => (
    <label className="block mb-3">
      <span className="text-sm text-gray-600">{label}</span>
      <input
        type={type}
        required={required}
        className="w-full border rounded p-2 mt-1"
        value={value}
        onChange={(e) => setter(e.target.value)}
      />
    </label>
  );

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-lg font-bold mb-4 text-brand-500">Nueva inspección</h1>
      <form onSubmit={crear} className="bg-white p-4 rounded-xl shadow space-y-1">
        <label className="block mb-3">
          <span className="text-sm text-gray-600">Formulario / plantilla</span>
          <select
            className="w-full border rounded p-2 mt-1"
            value={plantillaId}
            onChange={(e) => setPlantillaId(e.target.value as PlantillaId)}
          >
            {Object.entries(PLANTILLAS_LABEL).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="block mb-3">
          <span className="text-sm text-gray-600">Tipo de inmueble</span>
          <select
            className="w-full border rounded p-2 mt-1"
            value={tipoInmueble}
            onChange={(e) => setTipoInmueble(e.target.value as TipoInmueble)}
          >
            {TIPOS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>

        {input('Fecha de inspección', fecha, setFecha, true, 'date')}

        <h2 className="font-semibold text-sm text-gray-700 mt-4 mb-1">Ubicación del inmueble</h2>
        {input('Ciudad', ciudad, setCiudad)}
        {input('Constructora que entrega', constructora, setConstructora)}
        {input('Proyecto', proyecto, setProyecto)}
        {input('Dirección', direccion, setDireccion)}
        <div className="grid grid-cols-2 gap-2">
          {input('Torre', torre, setTorre, false)}
          {input('Apto/Casa/Ofic.', aptoCasaOfic, setAptoCasaOfic, false)}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {input('Garaje', garaje, setGaraje, false)}
          {input('Depósito', deposito, setDeposito, false)}
        </div>

        <h2 className="font-semibold text-sm text-gray-700 mt-4 mb-1">Cliente / propietario</h2>
        {input('Nombre del cliente', clienteNombre, setClienteNombre)}
        <div className="grid grid-cols-2 gap-2">
          {input('Identificación', clienteId, setClienteId)}
          {input('Teléfono', clienteTel, setClienteTel)}
        </div>
        {input('Correo electrónico', clienteCorreo, setClienteCorreo, false, 'email')}

        <h2 className="font-semibold text-sm text-gray-700 mt-4 mb-1">Persona que entrega</h2>
        <div className="grid grid-cols-2 gap-2">
          {input('Nombre', entregaNombre, setEntregaNombre, false)}
          {input('Identificación', entregaId, setEntregaId, false)}
        </div>
        {input('Cargo', entregaCargo, setEntregaCargo, false)}

        <h2 className="font-semibold text-sm text-gray-700 mt-4 mb-1">Equipo de inspección</h2>
        {input('Inspectores de apoyo (separados por coma)', inspectoresApoyo, setInspectoresApoyo, false)}

        <button
          disabled={guardando}
          className="w-full bg-brand-500 text-white rounded-lg py-3 font-medium mt-4"
        >
          {guardando ? 'Creando…' : 'Crear inspección y comenzar checklist'}
        </button>
      </form>
    </div>
  );
}
