# Fútbol Playa Mundial El Salvador 2027

Versión 0.3.0 para Android 7 o posterior. Juego arcade independiente, sin afiliación oficial. Se juega en horizontal, sin conexión y sin permisos de red. El campo y los jugadores se generan en el dispositivo mediante WebGL. Si WebGL no está disponible, se usa la vista 2.5D en Canvas.

## Empezar

Elige dos selecciones y pulsa **Partido rápido** o **Mundial 16**. En Ajustes puedes elegir gráficos, cámara y períodos de 45 segundos, 1, 2 o 12 minutos. Si el teléfono se calienta, cambia a **Ligero 2.5D**. También puedes cambiar la vista desde Pausa.

| Acción | Pantalla | Teclado |
| --- | --- | --- |
| Mover y apuntar | Joystick | WASD o flechas |
| Pasar o seleccionar al defensor más cercano | Pase | X |
| Cargar y rematar | Mantén Tiro y suelta | Z |
| Intentar quitar el balón de pie | Tiro en defensa | Z |
| Hacer una barrida | Barrida | F |
| Elevar o lanzar un pase alto con dirección | Elevar | V |
| Rematar de chilena | Elevar sin dirección y después Chilena | C |
| Alternar defensores | Cambio | B |
| Correr | Mantén Correr | Mayús |
| Pausar o volver | II o Atrás | Esc |

**Barrida** aparece encima de Tiro y Correr. Apunta con el joystick o suéltalo para ir hacia el balón. Al pulsar se fija la dirección. Si tocas primero el balón a ras de arena, lo recuperas. Si alcanzas antes al rival, el árbitro cobra falta. Una entrada por detrás o lejos del balón puede costarte una amarilla. La acción consume 18 de energía y tarda 1,65 segundos en recargarse. El botón se pone verde al estar disponible. No se puede usar si tu equipo tiene el balón, si lo retiene el portero rival ni durante un saque.

En **Pausa → Sustituciones**, elige un jugador de campo. Entra el suplente con más energía. Los amonestados conservan su tarjeta al salir y volver. Los dorsales, tonos de piel y peinados se mantienen con cada jugador en ambas vistas. Los uniformes de colores similares se distinguen en la cancha mediante un color alternativo.

## Mundial y guardado

El sorteo forma cuatro grupos de cuatro. Se juegan tres jornadas por equipo y pasan dos de cada grupo. Siguen cuartos, semifinales y final. Los demás partidos se simulan. Una victoria da 3 puntos en tiempo reglamentario, 2 en prórroga o 1 en penaltis. Los desempates de grupo se resuelven por diferencia de goles, goles a favor y código de selección.

Hay una plaza de guardado local para el Mundial. Se guarda al empezar, cada tres segundos de simulación, al pausar, después de cada gol y período, durante la tanda y al registrar cada resultado. **Continuar Mundial** recupera el último estado disponible. Un amistoso no reemplaza el Mundial. Se pide confirmación antes de sustituir un torneo en curso.

El progreso queda en el almacenamiento del juego. Desinstalar o borrar los datos lo elimina. La versión de pruebas usa un identificador independiente y no comparte datos con otras instalaciones. Para jugar en el navegador sirve la carpeta `app/src/main/assets` desde un servidor local estable. El almacenamiento de archivos abiertos mediante file puede variar entre navegadores.

## Alcance de las reglas

Cinco jugadores por equipo, tres períodos, prórroga de un cuarto de período y tanda de cinco rondas con muerte súbita. Sin fuera de juego. Se diferencian banda, córner y saque del portero. El equipo contrario saca en el segundo período. El tercero se sortea y la prórroga alterna el saque. Para mantener la orientación de los controles, tu equipo siempre ataca hacia la derecha.

El juego simplifica el arbitraje y la posición de los saques. Cuenta cuatro segundos en las reanudaciones previstas. Una entrada temeraria puede provocar una amarilla y dos amarillas expulsan al jugador. La reducción numérica dura el equivalente a dos minutos de un período de doce. Puede terminar antes si marca el equipo en superioridad. Los cambios manuales se hacen en pausa. Las faltas, la tanda, las sustituciones y los desempates son adaptaciones arcade.

Las selecciones con ✓ corresponden a los datos de la versión original del 16/12/2026. Las marcadas con * son candidatas simuladas. Los grupos y las valoraciones son ficticios. No se usan nombres de futbolistas reales ni logos oficiales.

- [Reglamento de fútbol playa de FIFA 2025–26, publicado por Beach Soccer Worldwide](https://beachsoccer.com/laws-of-the-game)
- [Sede de El Salvador 2027](https://www.fifa.com/es/tournaments/mens/beachsoccerworldcup/articles/el-salvador-pais-anfitrion-2027)
- La malla simplificada de las cabezas se basa en MakeHuman base.obj, CC0 1.0.

## Pruebas y APK

Con Node 22 o posterior, Java 17, Gradle 8.9 y Android SDK 35, ejecuta desde la raíz del proyecto.

```sh
node --test tests/game.test.cjs
gradle assembleDebug lintDebug
```

El APK está en `app/build/outputs/apk/debug/app-debug.apk`. El flujo **Compilar APK Android** de GitHub Actions genera el artefacto **Futbol-Playa-2027-APK**. El APK de pruebas usa `com.alejandro.futbolplaya.pruebas` y la variante de producción conserva `com.alejandro.futbolplaya`. Para actualizar una instalación de pruebas hay que conservar la misma firma.

Para comprobar la experiencia móvil, prueba en horizontal a 568 × 320 o menos, mueve el joystick mientras corres y cargas el tiro, combina el joystick con Barrida, pausa durante una barrida o una chilena y vuelve al Mundial después de cerrar la aplicación. Comprueba en el teléfono la respuesta del botón Atrás, la suspensión y el rendimiento de ambas vistas.
