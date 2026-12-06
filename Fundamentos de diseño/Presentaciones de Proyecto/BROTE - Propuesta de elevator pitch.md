# BROTE · Propuesta de elevator pitch

> Esta propuesta sirve como guía para la exposición. Los temas y tiempos son orientativos y se pueden adaptar según cómo avance la presentación.

**Equipo 15 · Fundamentos de Diseño · Universidad Peruana Cayetano Heredia**  
**Duración objetivo:** 12 minutos, incluida la demostración. **Evaluación:** presentación final de la semana 16, según el horario del grupo.

> **Gancho:** «Son las seis de la mañana y toca regar el parque. El sector que está al sol está seco, pero debajo de los árboles el suelo sigue húmedo. Si abrimos las dos líneas, ¿cuál de las dos realmente necesita agua?».

## 0:00–2:00 · Gancho y problemática

“En un parque de San Martín de Porres, el horario nos dice cuándo toca regar. Para saber si cada sector realmente lo necesita, hace falta saber cómo está el suelo. Cuando regamos una zona que todavía conserva suficiente humedad o mantenemos la bomba encendida más tiempo del necesario, aplicamos agua en exceso. Si además no sabemos cuánto se aplicó en cada sector, al encargado le cuesta detectar ese desperdicio y corregir el siguiente riego.

Ese es el problema que queremos resolver con **BROTE**. Nuestro cliente inicial es quien tiene la responsabilidad de mantener las áreas verdes y necesita decidir qué zona regar, cuándo hacerlo y cómo revisar después lo que ocurrió.

Pensemos en las dos zonas del inicio. El objetivo es que el encargado pueda ver sus condiciones por separado y actuar sobre la que necesita agua. Veamos cómo lo hacemos.”

## 2:00–4:30 · Producto, funcionamiento y especificaciones

“BROTE es un sistema modular de riego. En cada sector se instala un módulo portátil que mide la humedad y la temperatura del suelo. El módulo comunica sus lecturas por **Bluetooth de baja energía** a la central, que reúne los datos por zona y los publica por **Wi‑Fi** en la plataforma web.

Los módulos de monitoreo están diseñados para usar baterías recargables y recarga solar. Al poder situarlos cerca de la planta o del suelo que queremos observar, se reduce la necesidad de llevar un cable de datos o un tomacorriente hasta ese punto. El diseño hidráulico contempla tres zonas con una bomba de 12 V por línea y una alimentación de bombeo separada de la del monitoreo.

La ventaja práctica de la modularidad se nota al instalar y mantener el equipo. Si se redistribuye el parque, podemos reubicar el módulo de un sector. Si tenemos que intervenir una zona, podemos trabajar sobre ese módulo. Si el cliente incorpora otro sector, puede ampliar el sistema por etapas.

En pantalla el usuario puede consultar las lecturas y dar una orden manual. El modo automático toma en cuenta la humedad de la zona y el umbral configurado. Ahora veremos el recorrido de una lectura y de una orden.”

## 4:30–7:30 · Demostración del prototipo

“En la pantalla de sensores selecciono esta zona. Aquí vemos la humedad, la temperatura y la última actualización. La etiqueta de la zona permite identificar qué lectura corresponde al sector que vamos a regar.”

1. **Mostrar la medición.** Identificar el módulo físico, señalar la lectura y su unidad, y mostrar qué ocurre al cambiar de forma controlada la condición del sensor.
2. **Mostrar el mando.** En *Control de riego*, seleccionar una zona y emitir la orden de encendido. Mostrar la salida que responde y comprobar el estado de las otras zonas. Apagar al terminar.
3. **Mostrar el historial.** Buscar el evento de la prueba y señalar la zona, la hora y la duración. Si el montaje tiene un caudalímetro calibrado, mostrar el volumen registrado. Si la lectura de caudal no está disponible, mostrar la duración y el estado de la salida.
4. **Explicar el automático.** Mostrar dónde se configura el umbral y explicar en qué condiciones el sistema permitiría regar. Si el modo está habilitado y probado en el montaje, demostrarlo.

“Así el encargado puede relacionar una medición con una decisión y luego revisar qué ocurrió. Para medir cuánto reduce el desperdicio, compararemos el volumen por zona frente a un horario fijo en condiciones similares. Ahora veremos cómo se ofrecería el producto.”

## 7:30–9:45 · Cómo se vendería BROTE

“El primer cliente que proponemos es una municipalidad o una empresa encargada de mantener parques. También vemos una aplicación en campus o viveros con pocos sectores que se puedan equipar de forma gradual. El usuario que toma decisiones en campo es el encargado de riego. Quien aprueba la compra puede ser la administración del parque o el contratista responsable.

La oferta tendría dos componentes. Primero, **el producto físico**, que incluye la central y los módulos necesarios para las zonas contratadas. Segundo, **el acceso de pago a la información en la nube**, que permite consultar el historial de humedad, los eventos de riego y los registros de volumen cuando la línea cuenta con medición.

¿Cómo conseguiríamos al primer cliente? Contactaríamos al responsable de áreas verdes, mostraríamos el prototipo y le propondríamos probarlo en unos pocos sectores. Durante el piloto revisaríamos qué datos consulta para decidir el riego y qué informes usa para supervisar el mantenimiento. Esa información, junto con los costos de instalación y operación de la plataforma, nos serviría para definir cuánto cobrar por el equipo y por el acceso al historial.

Existen sistemas como Hydrawise y GrowSphere. Nuestra propuesta se centra en poder instalar, mover y mantener módulos de monitoreo por sector, combinados con control independiente de las bombas.”

## 9:45–12:00 · Avance, equipo y pedido

“El equipo ya construyó un prototipo y documentó el diseño electrónico, los planos y las piezas de Onshape, el código y la interfaz. El equipo se repartió la selección de materiales, el montaje y la soldadura, la programación, la integración hidráulica, el diseño y la documentación.

El siguiente paso es medir el desempeño en un parque. Proponemos comparar sectores de condiciones similares y registrar humedad inicial, duración y litros por riego. También mediríamos cuánto duran las baterías en las condiciones reales de instalación. Con esos datos podremos decir si el sistema usa menos agua y en qué condiciones.

**Buscamos un parque de San Martín de Porres y un responsable técnico para realizar ese piloto.** Volvamos al parque del inicio: si el suelo de la zona sombreada todavía tiene suficiente humedad, el encargado puede posponer su riego y concentrarse en el sector que sí lo necesita. Esa es la decisión que BROTE busca facilitar.”


