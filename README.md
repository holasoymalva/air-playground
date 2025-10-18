# 🎵 Air Music Playground

Un proyecto interactivo que genera música en tiempo real mediante la detección de dedos usando la cámara del dispositivo.

## ✨ Características

- 🖐️ **Detección de manos en tiempo real** usando MediaPipe Hands
- 🎼 **Generación de música** con Web Audio API
- 🎹 **Múltiples escalas musicales** (Pentatónica, Mayor, Menor, Blues)
- 🎨 **Interfaz visual atractiva** con efectos y animaciones
- 📱 **Diseño responsivo** compatible con dispositivos móviles
- 🔊 **Control de volumen** ajustable
- 🎯 **Indicadores visuales** para cada dedo detectado

## 🚀 Cómo usar

1. **Abrir el proyecto**: Abre el archivo `index.html` en tu navegador web
2. **Permitir acceso a la cámara**: Acepta los permisos cuando el navegador los solicite
3. **Iniciar la detección**: Haz clic en "🎬 Iniciar Cámara"
4. **Tocar música**: 
   - Coloca tu mano frente a la cámara
   - Levanta diferentes dedos para tocar notas musicales
   - Cada dedo corresponde a una nota diferente
5. **Personalizar**:
   - Ajusta el volumen con el control deslizante
   - Cambia la escala musical desde el selector

## 🎼 Mapeo de dedos a notas

Cada dedo corresponde a una nota musical según la escala seleccionada:

- 👍 **Pulgar**: Primera nota de la escala
- ☝️ **Índice**: Segunda nota de la escala  
- 🖕 **Medio**: Tercera nota de la escala
- 💍 **Anular**: Cuarta nota de la escala
- 🤙 **Meñique**: Quinta nota de la escala

### Escalas disponibles:

- **Pentatónica**: C, D, E, G, A
- **Mayor**: C, D, E, F, G
- **Menor**: C, D, Eb, F, G
- **Blues**: C, Eb, F, F#, G

## 🛠️ Tecnologías utilizadas

- **HTML5**: Estructura de la aplicación
- **CSS3**: Estilos y animaciones
- **JavaScript ES6+**: Lógica de la aplicación
- **MediaPipe Hands**: Detección de manos y dedos
- **Web Audio API**: Generación de sonidos
- **Canvas API**: Visualización de la detección

## 📋 Requisitos

- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Cámara web funcional
- Conexión a internet (para cargar MediaPipe)
- Permisos de cámara habilitados

## 🎯 Características técnicas

- Detección de hasta 1 mano simultáneamente
- Frecuencia de actualización en tiempo real
- Síntesis de audio con osciladores sinusoidales
- Efectos visuales con CSS3 y Canvas
- Interfaz responsiva con CSS Grid y Flexbox

## 🔧 Personalización

Puedes personalizar el proyecto modificando:

- **Escalas musicales**: Edita el objeto `scales` en `script.js`
- **Tipos de onda**: Cambia `oscillator.type` en la función `startNote()`
- **Colores y estilos**: Modifica `styles.css`
- **Sensibilidad de detección**: Ajusta `minDetectionConfidence` y `minTrackingConfidence`

## 🎨 Efectos visuales

- Gradientes animados en el título
- Indicadores de dedos con efectos de brillo
- Animaciones de pulso para notas activas
- Efectos de desenfoque (backdrop-filter)
- Transiciones suaves en todos los elementos

## 📱 Compatibilidad

- ✅ Chrome/Chromium (Recomendado)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Dispositivos móviles (con limitaciones de rendimiento)

## 🚨 Solución de problemas

**La cámara no funciona:**
- Verifica que hayas dado permisos de cámara
- Asegúrate de usar HTTPS o localhost
- Revisa que no haya otras aplicaciones usando la cámara

**No se detectan las manos:**
- Asegúrate de tener buena iluminación
- Mantén la mano a una distancia apropiada de la cámara
- Verifica que la mano esté completamente visible

**No se escucha sonido:**
- Verifica que el volumen no esté en 0
- Asegúrate de que el navegador no esté silenciado
- Algunos navegadores requieren interacción del usuario antes de reproducir audio

## 🎵 ¡Disfruta creando música con tus manos!

Este proyecto demuestra el poder de las tecnologías web modernas para crear experiencias interactivas e inmersivas. ¡Experimenta con diferentes gestos y escalas para crear tu propia música!