# SeedCheck

Herramienta web **estática**, abierta y gratuita para validar ecuaciones de búsqueda de revisiones sistemáticas o de alcance con artículos semilla (*seeds*) en **Scopus**, **Web of Science** y **ACM Digital Library**.

Cada usuario aporta sus propias claves (**BYOK**). SeedCheck no incluye, publica ni reenvía claves a terceros.

> Estado actual: **Hito 1** — esqueleto Vite + TypeScript, i18n (es/en), despliegue a GitHub Pages y página `/diagnostics` (CORS, clave y derechos).

## Uso rápido

```bash
npm install
npm run dev      # http://localhost:5173
npm test
npm run build
```

Abre **Diagnóstico** para probar Scopus y WoS con tus claves. Las claves viven en memoria; el guardado en `localStorage` es opcional y se puede borrar.

## Proxy opcional (CORS)

La documentación pública de Clarivate **no garantiza CORS** en el navegador. Si el diagnóstico marca CORS bloqueado:

1. Despliega `proxy/cloudflare-worker.js` en tu cuenta Cloudflare, **o**
2. Ejecuta `python3 proxy/local_proxy.py` y usa `http://127.0.0.1:8787` como URL de proxy.

No hay proxy público compartido.

## Licencia y privacidad

- [MIT](./LICENSE)
- [PRIVACY.md](./PRIVACY.md)

Uso académico / no comercial previsto. Sin publicidad ni analítica de terceros.

## Atribución

Donde corresponda: *Data from Scopus / Web of Science*. Enlaces a registros Scopus según la guía de atribución de Elsevier (pendiente de verificación detallada en hitos de adaptador).
