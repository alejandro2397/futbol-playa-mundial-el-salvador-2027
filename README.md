# Fútbol Playa Mundial El Salvador 2027
Juego arcade independiente y no oficial. Versión 0.1.0, offline, 2D. Android 7+ (objetivo Android 15), optimizado para pantallas pequeñas en horizontal. No usa logotipos oficiales ni nombres de futbolistas reales.

## Jugar
Abre `app/src/main/assets/index.html` en un navegador compatible (horizontal). Joystick y cuatro botones. En computadora: WASD/flechas, X pase/cambio, Z tiro/recuperación, C chilena, Shift correr, Escape pausa.

## APK
Sube todos los archivos a un repositorio nuevo con la carpeta `.github/workflows`. En Actions, ejecuta **Compilar APK Android**. Descarga el artefacto `Futbol-Playa-2027-APK` y extrae el APK debug. Alternativa local: Java 17, Gradle 8.9, Android SDK 35 y `gradle assembleDebug`. No requiere secretos.

## Mecánicas y alcance
- 16 selecciones, cuatro grupos, tres partidos por equipo, ocho clasificados, cuartos, semifinal y final. Sorteo simulado, no oficial. Partidos restantes simulados.
- Cinco jugadores por equipo, IA, pases, tiros, chilenas, sprint, energía, porteros y recuperación. Sin fuera de juego. Física de arena simplificada.
- Tres períodos, reloj detenido durante reanudaciones, prórroga de un cuarto de período y tanda de cinco penaltis/muerte súbita. Duración real seleccionable de 12 minutos por período o acelerada. Puntuación de grupos 3/2/1 para victoria reglamentaria/prórroga/penaltis.
- Saques y faltas simplificados; tarjetas, sustituciones, reglas de 4 segundos y árbitro completo quedan pendientes. No es un simulador reglamentario exhaustivo.
- 7 participantes confirmados según FIFA al 16/12/2026: El Salvador, Senegal, Marruecos, Irán, Japón, Omán y Tahití. Candidatos ficticios: Brasil, Portugal, Italia, España, Suiza, Paraguay, Argentina, Estados Unidos y Guatemala. Valoraciones de habilidad inventadas para equilibrar el juego.

Fuentes: https://www.fifa.com/es/tournaments/mens/beachsoccerworldcup/articles/el-salvador-pais-anfitrion-2027 ; https://www.fifa.com/es/tournaments/mens/beachsoccerworldcup/articles/morocco-senegal-clasificacion-beach-soccer-2027 ; https://inside.fifa.com/tournaments/mens/beachsoccerworldcup/russia2021/news/brief-guide-to-beach-soccer-rules