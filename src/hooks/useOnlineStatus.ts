import { useEffect, useState } from 'react';

// Detecta si hay conexión, para mostrar el indicador "sin señal" y disparar
// la sincronización de fotos pendientes cuando vuelve la conexión.
export function useOnlineStatus() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}
