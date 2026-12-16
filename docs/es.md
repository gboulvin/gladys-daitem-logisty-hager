# Daitem / Logisty (Hager)

Alarmas Daitem e-Nova y Logisty: estado de la alarma, armado y sensores, leídos desde la nube de Hager.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Daitem / Logisty (Hager)** y pulse **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

Introduzca el correo y la contraseña de su cuenta de la app Daitem / Logisty y use **Probar la conexión**. El intervalo de actualización es de 60 s por defecto (mínimo 15 s). La integración solo usa la nube: requiere conexión a internet.

## Uso

La integración crea la central (un interruptor _Alarma activa_, un indicador _Alarma disparada_, batería) y un dispositivo por sensor (apertura, movimiento, humo, batería). Abra **Descubrimiento** para añadirlos a Gladys.

## Escenas y paneles

**Disparadores**: modo de alarma cambiado (filtro por nuevo modo), alarma disparada, central sin conexión. **Acciones**: establecer el modo de alarma (desactivada, parcial, activada) y actualizar el estado. **Widget** _Estado de la alarma_: modo, alarma y conexión de la central, con botones de activar / parcial / desactivar.

## Estado

El protocolo de la nube de Hager no es público. Esta versión contiene todo el lado de Gladys (dispositivos, escenas, widget), pero las llamadas a la nube aún no están implementadas: la conexión muestra un error hasta que se añadan en `src/client.js`.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-daitem-logisty-hager/issues).
