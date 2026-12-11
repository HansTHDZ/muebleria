# Casa Forma · sitio de portafolio

Demostración estática de una tienda de mobiliario, creada para presentar una experiencia de inicio, catálogo, ficha técnica y visualización de modelos 3D.

**Casa Forma es una marca ficticia para este proyecto de portafolio.** Los productos, precios y especificaciones son ilustrativos.

## Qué incluye

- Página de inicio y colección con búsqueda, categorías y ordenamiento.
- Fichas con galería de imágenes y datos técnicos de muestra.
- Dos modelos GLB que se pueden girar y acercar desde la ficha.
- Favoritos y carrito de demostración guardados en el navegador.
- Diseño adaptable a móvil y escritorio.

No incluye cuentas, gestión interna, almacenamiento en servidor, pagos ni pedidos reales. El carrito y los favoritos no se envían a ningún servidor.

## Abrir localmente

Abre una terminal en esta carpeta y ejecuta:

```powershell
py -m http.server 8000
```

Después visita `http://localhost:8000`. También puedes usar Live Server desde Visual Studio Code. Conviene servir los archivos por HTTP local para que el visor 3D funcione correctamente.

## Publicar en GitHub Pages

1. Crea un repositorio nuevo en GitHub.
2. Sube todos los archivos de esta carpeta directamente a la raíz del repositorio. Las imágenes y modelos 3D están al mismo nivel que `index.html`.
3. En **Settings → Pages**, selecciona **Deploy from a branch**, elige `main` y la carpeta `/ (root)`.
4. Guarda y espera a que GitHub muestre la dirección publicada en esa sección.

Las fotografías y los archivos GLB se sirven desde este repositorio. El visor 3D (`model-viewer`) y las fuentes tipográficas se cargan desde CDN, por lo que requieren conexión a internet.

## Datos de demostración

La colección está definida en `products.js`. Para cambiar nombres, precios ilustrativos, descripciones, imágenes o modelos, edita los datos y nombres de archivos ahí. El comportamiento de búsqueda, favoritos, carrito y fichas está en `app.js`; los estilos adaptables están en `styles.css`.
