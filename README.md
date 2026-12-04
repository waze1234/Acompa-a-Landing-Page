# Acompaña · Portal institucional

Portal de demostración en español, separado en archivos para facilitar su mantenimiento.

## Estructura

```text
acompaña/
├── index.html
├── README.md
└── web-institucional/
    ├── index.html
    ├── css/
    │   ├── variables.css
    │   └── web.css
    ├── js/
    │   ├── data.js
    │   ├── charts-map.js
    │   └── app.js
    └── assets/
        └── icon-acompana.svg
```

## Uso

- Abre `index.html` o publica el contenido de esta carpeta en GitHub Pages. El archivo raíz dirige al portal.
- La página no requiere compilación. Leaflet, sus mapas base de Esri y la tipografía Inter se cargan desde servicios externos, así que las funciones cartográficas requieren conexión a Internet.
- La alerta de pánico solicita permiso de ubicación al navegador. Los registros editables se guardan en el almacenamiento local del navegador; no existe un servidor ni un servicio de autenticación conectado.

## Datos y privacidad

Los registros incluidos son datos ilustrativos anonimizados y no describen casos reales. `data.js` concentra esas muestras y los umbrales configurables. En las gráficas, los grupos con menos de cinco reportes muestran una barra referencial de altura uniforme con la etiqueta «<5»; el mapa oculta esos grupos. El indicador de zonas críticas usa el umbral de 21 reportes. La comparativa es simulada.

El portal es una maqueta funcional para demostración, no un sistema listo para recibir información real sensible. El umbral se aplica a las vistas agregadas; no sustituye controles de acceso, almacenamiento seguro ni reglas de privacidad en un servidor.


https://waze1234.github.io/Acompa-a-Landing-Page/web-institucional/index.html


