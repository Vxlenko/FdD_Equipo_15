(function (R) {
  const {text, reading, rain} = R.lecturas;

  R.pages.central = {
    render: () => R.pageMarkup('central'),
    mount(root) { this.update(root); },
    update(root) {
      const s = R.state, m = s.medicion;
      text(root, 'name', s.central?.nombre || s.central?.codigo || 'Sin central registrada');
      text(root, 'date', m ? R.fechaHora(m.created_at) : 'Sin registros');
      text(root, 'temp', reading(m?.temperatura_ambiente, '°C'));
      text(root, 'humidity', reading(m?.humedad_ambiente, '%', 0));
      text(root, 'pressure', reading(m?.presion_hpa, 'hPa'));
      text(root, 'light', reading(m?.luz_adc, 'ADC', 0));
      text(root, 'altitude', reading(m?.altitud_bmp, 'm', 0));
      text(root, 'modules', s.modulos.filter(modulo => modulo.online).length + ' / ' + s.modulos.length);
      text(root, 'rain', m?.lluvia_adc == null ? rain(m?.lluvia) :
        (m.lluvia == null ? 'Sin calibrar' : rain(m.lluvia)) + ' · ' + m.lluvia_adc + ' ADC');
      text(root, 'bmpTemp', reading(m?.temperatura_bmp, '°C'));
      text(root, 'gpsAltitude', reading(m?.altitud_gps, 'm', 0));
      text(root, 'satellites', R.num(m?.satelites, 0));
    },
  };
})(window.R);
