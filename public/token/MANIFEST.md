# MANIFEST — Arte del bicho-token · MOON OR RUG

## Línea vigente (desde 2026-12-08, por orden del founder)

**El master ÚNICO es el que el founder ya vio y aprobó:**
`~/workspace/long-tail-consumer/assets/media-generation-bicho-token-master-0-e3cf58bb-6ade-459d-b82e-1248c6f797c5.png`
— moneda-bomba dorada con la mecha encendida, manos en las caderas, de pie
sobre su alfombra persa roja, contorno lima, fondo navy canon.

Todos los estados de la app se derivan de ESE master con el pipeline de
medios (imagen de referencia en cada generación), verificados visualmente
uno a uno el 2026-12-08: mismo cuerpo-moneda, misma mecha, mismo contorno
lima, misma alfombra roja, sin texto en ninguna imagen.

| Asset en app | Origen | Estado |
|---|---|---|
| `token-master.png` | Copia exacta del master del founder | Neutro, sereno, mecha encendida — **variante JOVEN (pool < 7 días)** |
| `token-beard.png` | Derivado del master (kind:image, 2026-12-08 v3) — `assets/beards/media-generation-token-beard-stubble2-0-d3c56875-*.png` | **Variante SEMANAS (pool 7–90 días)**: barba dorada ondulada hasta las botas, mismo cuerpo/cara/mecha/alfombra. La primera generación (`...stubble-0-20b85f08...`) salió con una pelusa casi invisible y quedó RECHAZADA y archivada en `assets/beards/` sin montar; vale la segunda. |
| `token-old.png` | Derivado del master (kind:image, 2026-12-08 v3) — `assets/beards/media-generation-token-beard-old-0-89617dd5-*.png` | **Variante VETERANO (pool > 90 días)**: barba larga canosa con bigote, cae hasta la alfombra, mismo cuerpo/cara/mecha |
| `token-sweat.png` | Derivado del master (kind:image) — `assets/states/media-generation-token-sweat-0-08fbb9c1-*.png` | Sudando, preocupado, mecha corta ardiendo, tembleque (en v3 vive en la historia de fin de run; en la carta de decisión el sudor es capa CSS para no pelear con la barba) |
| `token-moon.png` | Derivado del master (kind:image) — `assets/states/media-generation-token-moon-0-1f43caed-*.png` | Eufórico, despegando sobre una vela verde gigante, alfombra enrollada bajo el brazo |
| `token-rug.png` | Derivado del master (kind:image) — `assets/states/media-generation-token-rug-0-c7f24d2a-*.png` | Cayendo, ojos en espiral, la alfombra enrollada volando lejos |

**Escala de edad (DISENO.md §3, cableada en `ageArt()` en TokenCard.tsx):**
pool < 7 días → `token-master.png` (afeitado) · 7–90 días → `token-beard.png`
(barba dorada) · > 90 días → `token-old.png` (barba canosa). Con el mazo
real del 2026-12-08 las tres variantes ocurren (21 / 12 / 5 de 38 cartas).

Formato: PNG 1600×1600, fondo navy plano (RGB, sin alfa; el fondo es el
navy de la app y la carta lo integra como retrato).

## Línea anterior (sustituida, conservada como registro)

La primera tanda (criatura-moneda CON alas, master propio generado el
mismo día) quedó sustituida por la línea del founder y archivada en
`~/workspace/long-tail-consumer/assets/states/superseded-winged/`. No se
usa en la app.
