import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

// Cada foto se guarda como documento independiente en la subcolección
// inspecciones/{inspeccionId}/fotos/{fotoId}. Así evitamos el límite de 1MB
// del documento principal de la inspección, y seguimos sin usar Storage.
// Gracias a la caché local persistente de Firestore, esto funciona igual
// con o sin señal: se guarda local y sincroniza solo cuando hay internet.
export async function guardarFoto(inspeccionId: string, fotoId: string, dataUrl: string, nombreArchivo: string) {
  await setDoc(doc(db, 'inspecciones', inspeccionId, 'fotos', fotoId), {
    dataUrl,
    nombreArchivo,
    creadoEn: new Date().toISOString(),
  });
}

export async function obtenerFoto(inspeccionId: string, fotoId: string): Promise<string | null> {
  const snap = await getDoc(doc(db, 'inspecciones', inspeccionId, 'fotos', fotoId));
  return snap.exists() ? (snap.data().dataUrl as string) : null;
}
