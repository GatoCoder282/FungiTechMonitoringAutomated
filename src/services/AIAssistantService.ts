import type { IAIMessage, IAIService } from './interfaces/IAIService'

let msgCounter = 1

const RESPONSES: { keywords: string[]; response: string; category: string }[] = [
  {
    keywords: ['temperatura', 'calor', 'frio', 'frío', 'temp'],
    category: 'temperatura',
    response: `**Optimización de Temperatura** 🌡️

Para *Pleurotus ostreatus* en fructificación, el rango óptimo es 15–22°C. Temperaturas por encima de 22°C pueden acelerar la maduración pero reducir el tamaño de los cuerpos fructíferos.

**Recomendaciones:**
- Mantener ventilación nocturna para bajar temperatura en horas pico
- Asegurarse que el controlador de temperatura esté calibrado cada 2 semanas
- Para *Agaricus bisporus*, preferir el extremo inferior del rango (16–18°C) para mejor textura

¿Deseas recomendaciones específicas para alguna sala en particular?`,
  },
  {
    keywords: ['humedad', 'seco', 'agua', 'humidificador'],
    category: 'humedad',
    response: `**Gestión de Humedad Relativa** 💧

La humedad relativa es una de las variables más críticas. Para la etapa de fructificación, mantener entre 85–95% es esencial para el desarrollo uniforme de los cuerpos fructíferos.

**Recomendaciones:**
- Realizar nebulizaciones adicionales manuales si el humidificador no logra superar 88%
- Verificar que las salidas del humidificador no estén obstruidas
- Evitar humedecer directamente los sustratos: apuntar a las paredes y techo
- En incubación, el rango puede ser ligeramente menor (80–90%) para evitar exceso de condensación

El sistema está monitoreando y ajustando automáticamente cada 3 minutos.`,
  },
  {
    keywords: ['co2', 'dioxido', 'dióxido', 'ventilacion', 'ventilación', 'aire'],
    category: 'co2',
    response: `**Control de CO₂ y Ventilación** 🌬️

Niveles elevados de CO₂ producen hongos con tallos largos y sombreros pequeños — signo clásico de "etiolación". Para Pleurotus en fructificación, mantener por debajo de 1000 ppm es clave.

**Recomendaciones:**
- Los intercambios de aire (FAE) deben ocurrir al menos 4–6 veces por hora
- Si el CO₂ sube rápidamente, verificar que el extractor no tenga obstrucciones
- En incubación se tolera hasta 2000 ppm, ya que el micelio no necesita luz ni aire fresco en esa etapa
- Programar ventilaciones en horarios fijos (madrugada cuando la temperatura exterior es menor)`,
  },
  {
    keywords: ['cosecha', 'cosechar', 'recolectar', 'cuando'],
    category: 'cosecha',
    response: `**Momento Óptimo para Cosecha** 🍄

Basándome en los datos actuales del sistema:

- **Sala Fructificación A (Pleurotus)**: ~7 días para cosecha. Los primordios ya muestran desarrollo activo.
- **Sala Fructificación B (Agaricus)**: ~5 días para cosecha. Segunda ola en curso.

**Señales visuales para cosechar:**
- Los bordes del sombrero deben estar ligeramente curvados hacia adentro
- Color uniforme sin manchas amarillas
- Tamaño de 5–12 cm según la especie

**Técnica correcta:** Torcer y jalar suavemente, no cortar, para evitar dejar bases que puedan contaminar el sustrato.`,
  },
  {
    keywords: ['sustrato', 'micelio', 'contaminacion', 'contaminación', 'hongo'],
    category: 'sustrato',
    response: `**Manejo del Sustrato y Prevención de Contaminación** 🧫

La higiene del sustrato es la base de un cultivo exitoso. Los principales contaminantes a vigilar son *Trichoderma* (moho verde), *Rhizopus* (moho negro) y bacterias ácidas.

**Recomendaciones preventivas:**
- Pasteurizar el sustrato a 65–80°C por 12–18 horas antes de inocular
- Inocular en condiciones de alta sanidad (usar guantes y mascarilla)
- Si ves zonas verdes en el sustrato, aislar inmediatamente el bloque afectado
- Mantener el pH del sustrato entre 6.5–7.5

El sistema de monitoreo detecta condiciones que favorecen la contaminación (temperatura >28°C y humedad >95% simultáneamente). Recibirás alertas si esto ocurre.`,
  },
  {
    keywords: ['iluminacion', 'iluminación', 'luz', 'lux', 'barras'],
    category: 'iluminación',
    response: `**Iluminación en el Cultivo de Hongos** 💡

Los hongos no realizan fotosíntesis, pero la luz actúa como señal de dirección para el desarrollo.

**Recomendaciones:**
- **Pleurotus**: 12 horas de luz a 200–500 lux favorece sombreros bien formados
- **Agaricus**: luz indirecta y tenue es suficiente (100–200 lux)
- Las barras LED del sistema están configuradas para ciclos automáticos de 12/12 horas
- Evitar luz directa solar que puede sobrecalentar y deshidratar

Las barras de iluminación del sistema tienen consumo eficiente de 80W por sala. El PLC gestiona automáticamente los ciclos según la etapa del cultivo.`,
  },
  {
    keywords: ['plc', 'sistema', 'hardware', 'sensor', 'funcionamiento'],
    category: 'sistema',
    response: `**Estado y Funcionamiento del Sistema FungiTech** ⚙️

El sistema está operando normalmente. Resumen del hardware:

- **PLC FungiTech V2** (FT-PLC-2025-0047): Online ✅
- **HMI 7"**: Online ✅
- **Sensores activos**: 9/9 online ✅
- **Actuadores**: 9/9 funcionales ✅

**Próximas acciones de mantenimiento recomendadas:**
- Calibrar sensores SHT31 (próxima fecha: en 45 días)
- Revisar filtros de humidificadores (cada 30 días)
- Actualizar firmware PLC a v2.2.0 (disponible)

¿Necesitas más detalles sobre algún componente específico?`,
  },
  {
    keywords: ['rendimiento', 'produccion', 'producción', 'kilos', 'kg'],
    category: 'rendimiento',
    response: `**Análisis de Rendimiento del Cultivo** 📊

Basado en los últimos 6 meses del sistema:

- **Pleurotus ostreatus**: Promedio 23.9 kg/ciclo (eficiencia biológica ~30%)
- **Agaricus bisporus**: Promedio 17.5 kg/ciclo (eficiencia biológica ~29%)

**Para mejorar el rendimiento:**
- La eficiencia biológica puede subir al 35–40% con control preciso de humedad y CO₂
- Sustratos suplementados con salvado de trigo (10–15%) mejoran el rendimiento en Pleurotus
- El control automático del sistema ya ha reducido las pérdidas por contaminación en un 23% comparado con producción manual

El ciclo actual en Sala A va muy bien: 92% de score de salud sugiere una cosecha superior al promedio.`,
  },
]

const DEFAULT_RESPONSE = `**Asistente FungiTech** 🍄

Entendido. Basándome en los datos actuales del sistema, aquí hay información que podría ser útil:

- Las 3 salas de cultivo están operando dentro de parámetros normales
- El score de salud promedio del sistema es **89/100** — excelente condición
- Se esperan cosechas en los próximos 5–7 días en las salas de fructificación

Puedo ayudarte con temas como:
- **Temperatura y humedad**: rangos óptimos y ajustes
- **Control de CO₂**: ventilación y renovación de aire
- **Cosecha**: cuándo y cómo cosechar correctamente
- **Sustrato**: preparación y prevención de contaminación
- **Sistema**: estado del hardware y mantenimiento

¿Sobre qué tema deseas saber más?`

function matchResponse(message: string): { response: string; category: string } {
  const lower = message.toLowerCase()
  const match = RESPONSES.find((r) => r.keywords.some((k) => lower.includes(k)))
  return match ? { response: match.response, category: match.category } : { response: DEFAULT_RESPONSE, category: 'general' }
}

export class AIAssistantService implements IAIService {
  async sendMessage(message: string): Promise<IAIMessage> {
    const thinkingTime = 800 + Math.random() * 1200

    await new Promise((resolve) => setTimeout(resolve, thinkingTime))

    const { response, category } = matchResponse(message)

    return {
      id: `msg-${msgCounter++}`,
      role: 'assistant',
      content: response,
      timestamp: new Date(),
      category,
    }
  }

  getQuickRecommendations(): { label: string; prompt: string }[] {
    return [
      { label: '¿Cuándo cosechar?', prompt: '¿Cuándo es el momento óptimo para cosechar?' },
      { label: 'Temperatura ideal', prompt: '¿Cuál es la temperatura ideal para mi cultivo?' },
      { label: 'Control de CO₂', prompt: '¿Cómo optimizar el control de CO₂ y ventilación?' },
      { label: 'Prevenir contaminación', prompt: '¿Cómo prevenir contaminación en el sustrato?' },
      { label: 'Rendimiento', prompt: '¿Cómo puedo mejorar el rendimiento de mi cosecha?' },
      { label: 'Estado del sistema', prompt: '¿Cómo está funcionando el sistema FungiTech?' },
    ]
  }
}

export const aiAssistantService = new AIAssistantService()
