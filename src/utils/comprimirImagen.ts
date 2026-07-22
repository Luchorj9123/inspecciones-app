// Comprime y redimensiona una foto antes de guardarla, para que quepa como
// texto (base64) directamente en Firestore sin necesitar Firebase Storage
// (que requiere plan de pago). Con esto cada foto queda entre ~40-120 KB,
// suficiente calidad para el informe y muy por debajo del límite de 1 MB
// por documento de Firestore.
export function comprimirImagen(file: File, maxAncho = 1000, calidad = 0.6): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const escala = Math.min(1, maxAncho / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('No se pudo procesar la imagen'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', calidad));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
