/* Gráficas y visualización territorial del portal Acompaña. */
window.ACOMPANA_VISUALS = (() => {
  const DATA = window.ACOMPANA_DATA;
  let map = null;
  let incidentMarkers = [];
  let onZoneSelect = () => {};
  let onSafeZoneSelect = () => {};

  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));

  function countZone(zone, filter) {
    const hours = DATA.hourlyWeights.slice(filter.a, filter.b).reduce((sum, value) => sum + value, 0);
    return Math.round(zone[3].reduce((sum, value, index) => sum + (filter.t[index] ? value : 0), 0) * hours);
  }

  function incidentIcon(L, name, count, selected) {
    const size = Math.max(68, Math.min(106, 58 + count * .8));
    const html = `<div class="map-bubble${selected ? ' selected' : ''}" style="--bubble-size:${size}px"><span class="bubble-label">${escapeHtml(name)} · ${count}</span></div>`;
    return L.divIcon({ className: 'incidentIcon', html, iconSize: [140, 110], iconAnchor: [70, 55] });
  }

  function drawMap({ filter, selectedIndex = -1 }) {
    const counts = DATA.zones.map(zone => countZone(zone, filter));
    const threshold = DATA.privacy.minimumAggregateCount;
    const visible = DATA.zones.map((_, index) => index).filter(index => counts[index] >= threshold);
    const total = counts.reduce((sum, value) => sum + value, 0);
    const enabledTypes = ['Verbal', 'Seguimiento', 'Físico'].filter((_, index) => filter.t[index]);
    document.querySelector('#cnt').textContent = `${total} reportes · ${visible.length} agrupaciones`;
    document.querySelector('#sn').textContent = `${total} reportes en la vista`;
    document.querySelector('#ss').textContent = `${enabledTypes.length === 3 ? 'Todos los tipos' : enabledTypes.join(', ') || 'Ningún tipo'} · ${filter.a === 0 && filter.b === 24 ? 'Todo el día' : `${String(filter.a).padStart(2, '0')}:00 – ${String(filter.b).padStart(2, '0')}:00`} · Septiembre 2026`;
    if (!map) return;

    incidentMarkers.forEach(marker => map.removeLayer(marker));
    incidentMarkers = [];
    visible.forEach(index => {
      const zone = DATA.zones[index];
      const count = counts[index];
      const marker = window.L.marker(DATA.zoneCoords[zone[0]], {
        icon: incidentIcon(window.L, zone[0], count, selectedIndex === index),
        title: `${zone[0]} · ${count} reportes`,
        alt: `${zone[0]} · ${count} reportes`
      }).addTo(map);
      marker.on('click', () => onZoneSelect(index));
      incidentMarkers.push(marker);
    });
  }

  function initMap(options) {
    onZoneSelect = options.onZoneSelect || onZoneSelect;
    onSafeZoneSelect = options.onSafeZoneSelect || onSafeZoneSelect;
    if (!window.L) {
      const status = document.querySelector('#mapStatus');
      status.textContent = 'No se pudo cargar el mapa interactivo. Comprueba tu conexión a Internet.';
      status.hidden = false;
      return;
    }

    if (!map) {
      map = window.L.map('mapCanvas', {
        center: DATA.mapCenter, zoom: DATA.mapZoom, minZoom: 12, maxZoom: 19,
        zoomControl: false, scrollWheelZoom: true, zoomSnap: .5, zoomDelta: .5
      });
      const status = document.querySelector('#mapStatus');
      let tileReady = false;
      const attribution = '<a href="https://www.esri.com/" target="_blank" rel="noopener">Powered by Esri</a> · Sources: Esri, TomTom, Garmin, FAO, NOAA, USGS, OpenStreetMap contributors, and the GIS User Community';
      const tiles = window.L.tileLayer('https://services.arcgisonline.com/arcgis/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        maxNativeZoom: 16, maxZoom: 19, attribution
      }).addTo(map);
      window.L.tileLayer('https://services.arcgisonline.com/arcgis/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
        maxNativeZoom: 16, maxZoom: 19, attribution
      }).addTo(map);
      tiles.on('tileload', () => { tileReady = true; status.hidden = true; });
      tiles.on('tileerror', () => {
        if (!tileReady) {
          status.textContent = 'No se pudo cargar el mapa base. Comprueba tu conexión a Internet.';
          status.hidden = false;
        }
      });
      DATA.safeZones.forEach(zone => {
        const html = `<div class="map-safe"><span>${escapeHtml(zone.name)}<small>Zona segura</small></span></div>`;
        window.L.marker(zone.coords, {
          icon: window.L.divIcon({ className: 'safeIcon', html, iconSize: [180, 64], iconAnchor: [90, 32] }),
          title: `Zona segura: ${zone.name}`, alt: `Zona segura: ${zone.name}`
        }).addTo(map).on('click', () => onSafeZoneSelect(zone));
      });
      document.querySelector('#zi').onclick = () => map.zoomIn();
      document.querySelector('#zo').onclick = () => map.zoomOut();
      document.querySelector('#zr').onclick = () => map.setView(DATA.mapCenter, DATA.mapZoom);
    }

    requestAnimationFrame(() => {
      map.invalidateSize(true);
      drawMap(options);
    });
  }

  function drawLineChart(selector, values, color, maximum, step, labels) {
    const node = document.querySelector(selector);
    const count = values.length;
    const x = index => count > 1 ? 40 + index * 280 / (count - 1) : 180;
    const y = value => 160 - value * 150 / maximum;
    let svg = '';
    Array.from({ length: maximum / step + 1 }, (_, index) => index * step).forEach(value => {
      svg += `<line x1="30" x2="335" y1="${y(value)}" y2="${y(value)}" stroke="#34364a"/><text x="22" y="${y(value) + 3}" text-anchor="end" font-size="9" fill="#9b9db3">${value}</text>`;
    });
    svg += `<polyline points="${values.map((value, index) => `${x(index)},${y(value)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`;
    values.forEach((value, index) => {
      svg += `<circle cx="${x(index)}" cy="${y(value)}" r="2.5" fill="${color}"/>${count > 14 ? '' : `<text x="${x(index)}" y="${y(value) - 8}" text-anchor="middle" font-size="9" fill="#e9e4f7">${value}</text>`}`;
    });
    labels.forEach(label => { svg += `<text x="${x(label[1])}" y="178" text-anchor="middle" font-size="9" fill="#9b9db3">${escapeHtml(label[0])}</text>`; });
    node.innerHTML = svg;
  }

  function renderBarChart(labels, values, colors, minimumCount) {
    const safeValues = values.map(value => value > 0 && value < minimumCount ? 0 : value);
    const maximum = Math.max(1, ...safeValues);
    const top = Math.ceil(maximum / 5) * 5 || 1;
    const axis = `<div class="yl"><span>${top}</span><span>${Math.ceil(top * .75)}</span><span>${Math.ceil(top * .5)}</span><span>${Math.ceil(top * .25)}</span><span>0</span></div>`;
    const bars = labels.map((label, index) => {
      const suppressed = values[index] > 0 && values[index] < minimumCount;
      // Keep sub-threshold categories visible without encoding their exact count in bar height.
      const height = suppressed ? 12 : Math.max(values[index] ? 4 : 0, values[index] / top * 100);
      const displayed = suppressed ? `&lt;${minimumCount}` : values[index];
      const accessible = suppressed ? `Menos de ${minimumCount} casos; barra referencial` : `${values[index]} casos`;
      return `<div class="bar" aria-label="${accessible}" style="height:${height}%;background:${colors[index % colors.length]}"><em>${displayed}</em><span>${escapeHtml(label)}</span></div>`;
    }).join('');
    return axis + `<div class="bars">${bars}</div>`;
  }

  return { countZone, drawMap, initMap, drawLineChart, renderBarChart };
})();
