# BioTour Emprende

Esta es la app que hice para los emprendedores de turismo del Biobío. La idea es
simple: que un negocio (una cabaña, un camping, alguien que hace tours o cabalgatas)
pueda publicar sus experiencias, recibir las reservas y conversar con sus clientes
directo desde el celular, sin depender del computador.

Es la parte "emprendedor" del proyecto BioTour. Está hecha con Expo (React Native) y
se conecta a la API real del sistema. El color naranja (`#f94a27`) es el del logo.

## Qué se puede hacer

- **Panel**: de una mirada ves las ventas del mes, cuántas reservas tienes por
  gestionar, tu calificación, las experiencias activas y los mensajes nuevos.
- **Experiencias**: tus publicaciones con filtros (activas, pausadas, borradores).
  Puedes crear una nueva, editarla, pausarla o activarla, con fotos y etiquetas.
- **Reservas**: te llegan las solicitudes de los viajeros y las puedes aprobar o
  rechazar, con los datos de contacto de la persona.
- **Mensajes**: un chat para hablar con cada cliente.
- **Negocio**: el perfil de tu emprendimiento, que puedes editar, y el cierre de sesión.
- **Notificaciones push**: te avisa al teléfono cuando entra una reserva o un mensaje.

## Cómo se conecta con el servidor

La app habla con la API de BioTour. La dirección está en `app.json`
(`expo.extra.apiBaseUrl`) y apunta a producción: `https://biotourchile.cl/api/v1`.

El inicio de sesión usa tokens (JWT, access + refresh) y los guardo de forma segura
con `expo-secure-store`. La app es solo para cuentas de emprendedor: si entra una
cuenta de viajero, se rechaza con un aviso. Las cuentas nuevas se dan de alta desde
el portal web y las aprueba la administración de BioTour.

## Cómo correrla

```bash
npm install
npx expo start
```

Después se abre en el teléfono (Expo Go o un build de desarrollo) y se entra con una
cuenta de emprendedor.

Para generar el APK de Android uso EAS:

```bash
eas build --platform android --profile preview
```

## Notificaciones (Firebase)

Para que las notificaciones lleguen en Android configuré Firebase Cloud Messaging.
Los archivos `google-services.json` y `GoogleService-Info.plist` ya vienen en el
proyecto; la llave de servicio (privada) no se sube al repositorio.

## Con qué está hecha

- Expo SDK 58 + Expo Router
- React Native + TypeScript
- `expo-image`, `expo-secure-store`, `expo-notifications`, `expo-image-picker`,
  `expo-image-manipulator`
- Tipografías Oswald, Quicksand y Caveat
