import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import type { Usuario } from '../types';

interface AuthCtx {
  firebaseUser: User | null;
  usuario: Usuario | null;
  cargando: boolean;
  login: (correo: string, clave: string) => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        // Intenta leer el perfil (rol) desde Firestore; si no existe, se crea
        // como 'inspector' por defecto (el admin puede luego ascenderlo a admin).
        const ref = doc(db, 'usuarios', fbUser.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setUsuario(snap.data() as Usuario);
        } else {
          const nuevo: Usuario = {
            uid: fbUser.uid,
            nombre: fbUser.email?.split('@')[0] ?? 'Usuario',
            correo: fbUser.email ?? '',
            rol: 'inspector',
            activo: true,
          };
          await setDoc(ref, nuevo);
          setUsuario(nuevo);
        }
      } else {
        setUsuario(null);
      }
      setCargando(false);
    });
    return () => unsub();
  }, []);

  const login = async (correo: string, clave: string) => {
    await signInWithEmailAndPassword(auth, correo, clave);
  };
  const logout = async () => signOut(auth);

  return <Ctx.Provider value={{ firebaseUser, usuario, cargando, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
