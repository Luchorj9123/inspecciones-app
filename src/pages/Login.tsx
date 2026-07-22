import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const { login } = useAuth();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const nav = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await login(correo, clave);
      nav('/');
    } catch {
      setError('Correo o contraseña incorrectos.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <form onSubmit={submit} className="bg-white p-6 rounded-xl shadow max-w-sm w-full space-y-4">
        <h1 className="text-xl font-bold text-brand-500">Recibe Seguro</h1>
        <p className="text-sm text-gray-500">Ingresa con tu cuenta de inspector.</p>
        <input
          type="email"
          placeholder="Correo"
          className="w-full border rounded p-2"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Contraseña"
          className="w-full border rounded p-2"
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          required
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button disabled={cargando} className="w-full bg-brand-500 text-white rounded p-2 font-medium">
          {cargando ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
    </div>
  );
}
