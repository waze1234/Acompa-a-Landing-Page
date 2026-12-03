/* Datos de demostración sin nombres ni identificadores personales. */
window.ACOMPANA_DATA = {
  privacy: {
    minimumAggregateCount: 5,
    criticalZoneReports: 21
  },
  zones: [['Estación Norte',381,84,[21,10,5]],['Parque Central',114,115,[11,5,2]],['Paradero Central',236,252,[9,4,2]],['Mercado',138,320,[17,7,4]],['Av. Central',398,357,[12,6,3]],['Centro',478,446,[6,2,2]]],
  zoneCoords: {'Estación Norte':[-12.0361,-77.0412],'Parque Central':[-12.0468,-77.0314],'Paradero Central':[-12.0506,-77.0393],'Mercado':[-12.0552,-77.0451],'Av. Central':[-12.0608,-77.0382],'Centro':[-12.0612,-77.0302]},
  safeZones: [{name:'Punto de apoyo vecinal',coords:[-12.0417,-77.0338],detail:'Lugar de referencia identificado como zona segura en esta vista.'},{name:'Paradero seguro',coords:[-12.0531,-77.0322],detail:'Punto señalado como zona segura en este mapa de demostración.'},{name:'Centro de orientación',coords:[-12.0587,-77.0470],detail:'Lugar de orientación identificado como zona segura en esta vista.'}],
  mapCenter: [-12.0501,-77.0391],
  mapZoom: 14,
  hourlyWeights: Array.from({length:24},(_,h)=>h>=18&&h<22?[.16,.17,.16,.12][h-18]:.39/20),
  seedRecords: [
 {id:'R-001',o:'App',f:'2026-09-30',h:'21:08',z:'Estación Norte',t:'Verbal'},
 {id:'R-002',o:'Llamada',f:'2026-09-30',h:null,z:'Paradero Central',t:'Verbal'},
 {id:'R-003',o:'Serenazgo',f:'2026-09-29',h:'20:46',z:null,t:'Seguimiento'},
 {id:'R-004',o:'App',f:'2026-09-29',h:'18:35',z:'Av. Central',t:null},
 {id:'R-005',o:'Llamada',f:null,h:null,z:'Parque Central',t:'Verbal'},
 {id:'R-006',o:'Serenazgo',f:'2026-09-28',h:'17:22',z:'Centro',t:'Físico'},
 {id:'R-007',o:'Llamada',f:'2026-09-27',h:'20:46',z:null,t:'Seguimiento'},
 {id:'R-008',o:'App',f:'2026-09-26',h:'19:05',z:'Mercado',t:'Verbal'}],
  directory: [
 {n:'Centro de Emergencia Mujer - CEM',d:'Orientación y atención especializada frente a la violencia contra las mujeres.',i:'bld',t:'tel:+5114197260',p:'(01) 419-7260',c:[['Teléfono','(01) 419-7260 (central del MIMP). Para ubicar tu CEM, llama gratis al 100'],['Atención','Gratuita · los CEM en comisarías atienden las 24 horas'],['Dirección','CEM de la comisaría principal de tu distrito (ubícalo con la Línea 100)']]},
 {n:'Línea 100',d:'Servicio de orientación telefónica sobre violencia familiar y sexual.',i:'chat',t:'tel:100',p:'100',c:[['Teléfono','100 (gratuito desde teléfono fijo o celular)'],['Atención','24 horas, todos los días · Confidencial'],['Idiomas','Castellano, quechua, aimara y awajún'],['Chat 100','chat100.warminan.gob.pe']]},
 {n:'Línea 105 PNP',d:'Canal de atención de la Policía Nacional para comunicar situaciones que requieren apoyo.',i:'doc',t:'tel:105',p:'105',c:[['Teléfono','105'],['Atención','Emergencias policiales · 24 horas'],['Dirección','Servicio telefónico sin sede; en persona, la comisaría más cercana']]},
 {n:'Fiscalía',d:'Información sobre denuncias y orientación en el ámbito del Ministerio Público.',i:'inst',t:'tel:+5116255555',p:'(01) 625-5555',c:[['Teléfono','(01) 625-5555 (central telefónica, Lima)'],['Dirección','Sede Central: Av. Abancay, cuadra 5, Lima'],['Sitio web','gob.pe/mpfn'],['Servicio','Orientación y recepción de denuncias']]}],
  seedReports: [{c:'ACC-0001',f:'2026-09-15',h:'18:30',z:'Parque Central',d:'',o:''}],
  predefinedComparisons: {'2026-09-01|2026-09-30':[8,12,10,14,9,16,11,18,13,17],'2026-10-01|2026-10-30':[7,10,8,12,9,11,7,13,10,13]}
};
