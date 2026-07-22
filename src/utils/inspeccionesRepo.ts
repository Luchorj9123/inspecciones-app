import { doc, setDoc, getDoc, collection, query, orderBy, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import type { Inspeccion } from '../types';

const COL = 'inspecciones';

// Gracias a la caché local persistente de Firestore (ver firebase.ts), estas
// funciones funcionan igual con o sin señal: si no hay internet, escriben en
// IndexedDB local y Firestore sincroniza solo cuando vuelve la conexión.
export async function guardarInspeccion(insp: Inspeccion) {
  const ref = doc(db, COL, insp.id);
  await setDoc(ref, { ...insp, actualizadoEn: new Date().toISOString() }, { merge: true });
}

export async function obtenerInspeccion(id: string): Promise<Inspeccion | null> {
  const snap = await getDoc(doc(db, COL, id));
  return snap.exists() ? (snap.data() as Inspeccion) : null;
}

export function suscribirseAInspecciones(cb: (lista: Inspeccion[]) => void) {
  const q = query(collection(db, COL), orderBy('creadoEn', 'desc'));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as Inspeccion)));
}

export async function contarInspeccionesDelDia(prefijoFecha: string): Promise<number> {
  // prefijoFecha ej: RS-20260721 -> cuenta cuántos códigos ya empiezan así,
  // para asignar el consecutivo siguiente.
  const snap = await getDocs(collection(db, COL));
  return snap.docs.filter((d) => (d.id as string).startsWith(prefijoFecha)).length;
}
