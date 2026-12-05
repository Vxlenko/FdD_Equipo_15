## Patentes existentes y aportes al proyecto

Se analizaron documentos de patentes relacionados con la automatización del riego, la medición de las condiciones hídricas del suelo y la comunicación inalámbrica, con la finalidad de identificar principios tecnológicos aplicables al desarrollo de nuestro prototipo.

### 1. US8948921B2 – Sistema y método de riego inteligente (2015)

**Descripción:** Sistema de riego inteligente que utiliza información ambiental y características del terreno para generar programas de riego automáticamente. Cuenta con un sistema de control centralizado, comunicación mediante Internet y una interfaz de usuario para la gestión remota del riego. También contempla el uso de energía solar.

**Aporte al proyecto:** Proporciona una referencia para la automatización del riego según las condiciones ambientales, el procesamiento centralizado de información y el control remoto mediante una plataforma web.

### 2. US9588030B2 – Sensor diedro para evaluar la tensión, el potencial y la actividad de líquidos (2017)

**Descripción:** Sensor compuesto por dos placas dispuestas en un ángulo fijo que permite determinar la tensión y el potencial hídrico mediante la posición del menisco del líquido. Presenta aplicaciones en la evaluación de la disponibilidad de agua en suelos y plantas para la gestión del riego.

**Aporte al proyecto:** Fundamenta la importancia de evaluar las condiciones hídricas del suelo antes de activar el riego. En nuestro prototipo, este principio se aborda mediante sensores capacitivos de humedad y umbrales configurables, utilizando un método de medición diferente al patentado.

### 3. WO2009010613A1 – Sistema de riego automatizado, remoto y centralizado (2009)

**Descripción:** Sistema diseñado para gestionar el riego de parques, jardines y grandes extensiones de áreas verdes mediante un servidor central, concentradores de comunicación y dispositivos de riego conectados por radiofrecuencia. Permite incorporar sensores ambientales, controlar electroválvulas y utilizar fuentes de energía renovable.

**Aporte al proyecto:** Proporciona una referencia para la arquitectura modular y distribuida del prototipo, conformado por una central ESP32-S3 y dos nodos ESP32-C3. Asimismo, respalda el uso de comunicación inalámbrica, alimentación solar y gestión remota de múltiples zonas de riego.

### Aplicación en nuestro proyecto

Los antecedentes tecnológicos analizados permiten fundamentar el desarrollo de un sistema de riego automatizado que integra sensores de humedad y temperatura del suelo, comunicación inalámbrica, alimentación mediante energía solar y una plataforma web propia. Nuestra propuesta busca adaptar estas tecnologías mediante una arquitectura modular y de bajo costo, orientada a la gestión eficiente del agua en parques urbanos de Lima.