import { useState, useMemo } from 'react'
import { Thermometer, Droplets, Wind, Sun, Wifi, WifiOff, Settings, ChevronRight } from 'lucide-react'
import { Card, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { StatusDot } from '@/components/common/StatusDot'
import { HealthScore } from '@/components/common/HealthScore'
import { useSensorStore } from '@/stores/sensorStore'
import { useActuatorStore } from '@/stores/actuatorStore'
import { useCultivationStore } from '@/stores/cultivationStore'
import { ZONES, SPECIES_LABELS, STAGE_LABELS } from '@/data/zones'
import { computeHealthScore } from '@/utils/sensorUtils'
import { formatDate } from '@/utils/formatters'
import { cn } from '@/utils/cn'
import type { SensorType, SensorStatus, Zone } from '@/types'

const SENSOR_TYPES: SensorType[] = ['temperature', 'humidity', 'co2', 'illumination']

function CyclePill({ stage }: { stage: string }) {
  const stages = ['incubation', 'fruiting', 'harvest']
  const idx = stages.indexOf(stage)
  return (
    <div className="flex items-center gap-1">
      {stages.map((s, i) => (
        <div key={s} className="flex items-center">
          <div className={cn(
            'w-2 h-2 rounded-full',
            i <= idx ? 'bg-primary-500' : 'bg-gray-300'
          )} />
          {i < stages.length - 1 && (
            <div className={cn('w-4 h-0.5', i < idx ? 'bg-primary-500' : 'bg-gray-300')} />
          )}
        </div>
      ))}
    </div>
  )
}

function ZoneCard({ zone, isSelected, onClick }: { zone: Zone; isSelected: boolean; onClick: () => void }) {
  const readings = useSensorStore((s) => s.readings.get(zone.id))
  const cultivation = useCultivationStore((s) => s.cultivations.find((c) => c.zoneId === zone.id))
  const healthScore = readings ? computeHealthScore(SENSOR_TYPES.map((t) => readings[t].status)) : 100
  const statusColor: SensorStatus = healthScore >= 80 ? 'optimal' : healthScore >= 50 ? 'warning' : 'critical'

  return (
    <Card
      className={cn('cursor-pointer transition-all', isSelected && 'border-primary-400 shadow-md ring-1 ring-primary-200')}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <StatusDot status={statusColor} pulse size="md" />
          <div>
            <h3 className="font-semibold text-text-dark text-sm">{zone.name}</h3>
            <p className="text-xs text-text-muted">{SPECIES_LABELS[zone.species]}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <HealthScore score={healthScore} size="sm" showLabel={false} />
          <ChevronRight size={14} className="text-gray-300" />
        </div>
      </div>

      {/* Mini sensor bars */}
      <div className="grid grid-cols-4 gap-1.5 mb-3">
        {readings && SENSOR_TYPES.map((type) => {
          const r = readings[type]
          const statusBg: Record<SensorStatus, string> = {
            optimal: 'bg-success/20 text-green-700',
            warning: 'bg-warning/20 text-yellow-700',
            critical: 'bg-danger/20 text-red-700',
            offline: 'bg-gray-100 text-gray-400',
          }
          const icons = { temperature: Thermometer, humidity: Droplets, co2: Wind, illumination: Sun }
          const Icon = icons[type]
          return (
            <div key={type} className={cn('flex flex-col items-center py-1.5 px-1 rounded-lg', statusBg[r.status])}>
              <Icon size={12} />
              <span className="text-[10px] font-bold mt-0.5">
                {r.value.toFixed(type === 'co2' ? 0 : 1)}
              </span>
            </div>
          )
        })}
      </div>

      {cultivation && (
        <div className="flex items-center justify-between">
          <CyclePill stage={zone.stage} />
          <Badge variant={zone.stage === 'fruiting' ? 'primary' : 'neutral'} size="sm">
            {STAGE_LABELS[zone.stage]}
          </Badge>
        </div>
      )}
    </Card>
  )
}

function ZoneFloorPlan({ zone }: { zone: Zone }) {
  const readings = useSensorStore((s) => s.readings.get(zone.id))
  const getZoneActuators = useActuatorStore((s) => s.getZoneActuators)
  const actuators = useMemo(() => getZoneActuators(zone.id), [getZoneActuators, zone.id])

  const statusBorderColor: Record<SensorStatus, string> = {
    optimal: 'border-green-400',
    warning: 'border-yellow-400',
    critical: 'border-red-500',
    offline: 'border-gray-300',
  }

  const healthScore = readings ? computeHealthScore(SENSOR_TYPES.map((t) => readings[t].status)) : 100
  const overallStatus: SensorStatus = healthScore >= 80 ? 'optimal' : healthScore >= 50 ? 'warning' : 'critical'

  return (
    <div className={cn(
      'relative w-full rounded-2xl border-2 bg-gradient-to-br overflow-hidden',
      overallStatus === 'optimal' ? 'from-green-50 to-primary-50' : overallStatus === 'warning' ? 'from-yellow-50 to-orange-50' : 'from-red-50 to-orange-50',
      statusBorderColor[overallStatus]
    )} style={{ minHeight: '280px' }}>

      {/* Zone label */}
      <div className="absolute top-3 left-3 z-10">
        <div className="bg-white/80 backdrop-blur-sm rounded-lg px-3 py-1.5 shadow-sm border border-white">
          <p className="text-xs font-bold text-text-dark">{zone.name}</p>
          <p className="text-[10px] text-text-muted">{zone.areaM2} m²</p>
        </div>
      </div>

      {/* PLC Cabinet */}
      <div className="absolute bottom-3 right-3 z-10 flex flex-col items-center gap-0.5">
        <div className="w-12 h-14 bg-gray-700 rounded-lg border-2 border-gray-600 flex flex-col items-center justify-center shadow-lg">
          <div className="w-8 h-8 bg-gray-800 rounded flex items-center justify-center">
            <Settings size={14} className="text-green-400" />
          </div>
          <div className="flex gap-0.5 mt-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
          </div>
        </div>
        <span className="text-[9px] font-medium text-gray-500 bg-white/80 px-1 rounded">PLC</span>
      </div>

      {/* HMI */}
      <div className="absolute bottom-3 right-20 z-10 flex flex-col items-center gap-0.5">
        <div className="w-10 h-10 bg-gray-800 rounded-lg border-2 border-gray-600 flex items-center justify-center shadow-lg">
          <div className="w-7 h-5 bg-blue-900 rounded flex items-center justify-center">
            <div className="grid grid-cols-2 gap-0.5">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="w-1.5 h-1.5 bg-blue-400 rounded-sm" />
              ))}
            </div>
          </div>
        </div>
        <span className="text-[9px] font-medium text-gray-500 bg-white/80 px-1 rounded">HMI</span>
      </div>

      {/* Sensors cluster — top right area */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
        {readings && SENSOR_TYPES.map((type) => {
          const r = readings[type]
          const icons = { temperature: Thermometer, humidity: Droplets, co2: Wind, illumination: Sun }
          const Icon = icons[type]
          const statusStyles: Record<SensorStatus, string> = {
            optimal: 'bg-green-100 text-green-700 border-green-300',
            warning: 'bg-yellow-100 text-yellow-700 border-yellow-300',
            critical: 'bg-red-100 text-red-700 border-red-300',
            offline: 'bg-gray-100 text-gray-400 border-gray-300',
          }
          return (
            <div key={type} className={cn('flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-medium shadow-sm bg-white/90', statusStyles[r.status])}>
              <Icon size={11} />
              <span>{r.value.toFixed(type === 'co2' ? 0 : 1)}</span>
              <span className="text-[9px] text-gray-400">{r.unit}</span>
            </div>
          )
        })}
      </div>

      {/* Actuators — left side */}
      <div className="absolute bottom-14 left-3 z-10 flex flex-col gap-2">
        {actuators.map((act) => {
          const isOn = act.status === 'on' || act.status === 'auto'
          const icons: Record<string, React.ElementType> = { humidifier: Droplets, fan: Wind, lighting: Sun, heater: Thermometer }
          const Icon = icons[act.type] ?? Settings
          return (
            <div key={act.id} className={cn(
              'flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[11px] font-medium shadow-sm',
              isOn ? 'bg-primary-100 text-primary-800 border-primary-300' : 'bg-gray-100 text-gray-500 border-gray-300'
            )}>
              <Icon size={11} />
              <span className="max-w-[80px] truncate">{act.name}</span>
              <div className={cn('w-1.5 h-1.5 rounded-full ml-auto', isOn ? 'bg-primary-500' : 'bg-gray-400')} />
            </div>
          )
        })}
      </div>

      {/* Mushroom illustration in center */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex flex-col items-center gap-1 opacity-15">
          {[...Array(3)].map((_, row) => (
            <div key={row} className="flex gap-2">
              {[...Array(4 - row)].map((_, col) => (
                <div key={col} className="flex flex-col items-center">
                  <div className="w-8 h-4 bg-primary-700 rounded-t-full" />
                  <div className="w-1.5 h-5 bg-primary-600" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Connectivity indicator */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-full px-2 py-0.5">
        <Wifi size={10} className="text-primary-500" />
        <span className="text-[10px] text-primary-600 font-medium">PLC Conectado</span>
      </div>
    </div>
  )
}

export function CultivationViewPage() {
  const [selectedZoneId, setSelectedZoneId] = useState(ZONES[0].id)
  const cultivations = useCultivationStore((s) => s.cultivations)
  const selectedZone = ZONES.find((z) => z.id === selectedZoneId)!
  const cultivation = cultivations.find((c) => c.zoneId === selectedZoneId)

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Zone cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {ZONES.map((zone) => (
          <ZoneCard
            key={zone.id}
            zone={zone}
            isSelected={selectedZoneId === zone.id}
            onClick={() => setSelectedZoneId(zone.id)}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Floor plan */}
        <Card>
          <CardHeader title={`Vista de ${selectedZone.name}`} subtitle="Representación esquemática del sistema instalado" />
          <ZoneFloorPlan zone={selectedZone} />
        </Card>

        {/* Cultivation detail */}
        <div className="space-y-4">
          {cultivation && (
            <Card>
              <CardHeader title="Ciclo de Cultivo Activo" />
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-bg-light rounded-lg p-3">
                    <p className="text-xs text-gray-400">Especie</p>
                    <p className="text-sm font-bold text-primary-700 mt-0.5">{SPECIES_LABELS[cultivation.species]}</p>
                  </div>
                  <div className="bg-bg-light rounded-lg p-3">
                    <p className="text-xs text-gray-400">Etapa</p>
                    <Badge variant="primary" className="mt-0.5">{STAGE_LABELS[cultivation.stage]}</Badge>
                  </div>
                  <div className="bg-bg-light rounded-lg p-3">
                    <p className="text-xs text-gray-400">Inicio</p>
                    <p className="text-sm font-medium text-text-dark mt-0.5">{formatDate(cultivation.startDate)}</p>
                  </div>
                  <div className="bg-bg-light rounded-lg p-3">
                    <p className="text-xs text-gray-400">Cosecha estimada</p>
                    <p className="text-sm font-medium text-secondary-700 mt-0.5">{formatDate(cultivation.expectedHarvestDate)}</p>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500">Progreso del ciclo</span>
                    <span className="font-bold text-primary-700">{cultivation.progressPercent}%</span>
                  </div>
                  <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-3 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-500"
                      style={{ width: `${cultivation.progressPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                    <span>Incubación</span>
                    <span>Fructificación</span>
                    <span>Cosecha</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-bg-light rounded-lg p-3">
                    <p className="text-xs text-gray-400">Sustrato</p>
                    <p className="text-sm font-bold text-text-dark mt-0.5">{cultivation.substrateKg} kg</p>
                  </div>
                  <div className="bg-bg-light rounded-lg p-3">
                    <p className="text-xs text-gray-400">Rendimiento esperado</p>
                    <p className="text-sm font-bold text-text-dark mt-0.5">~{cultivation.expectedYieldKg} kg</p>
                  </div>
                </div>

                {cultivation.notes && (
                  <div className="bg-secondary-50 rounded-lg p-3 border border-secondary-200">
                    <p className="text-xs text-secondary-600 font-medium mb-0.5">Notas del operador</p>
                    <p className="text-xs text-text-muted">{cultivation.notes}</p>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Hardware components list */}
          <Card>
            <CardHeader title="Componentes del Sistema" subtitle="Hardware instalado en esta sala" />
            <div className="space-y-2">
              {[
                { name: 'PLC FungiTech V2', type: 'Controlador', serial: 'FT-PLC-2025-0047', online: true },
                { name: 'HMI 7"', type: 'Interfaz local', serial: 'FT-HMI-2025-0012', online: true },
                { name: 'Sensor SHT31-D', type: 'Temp + Humedad', serial: `SHT31-Z${selectedZoneId.split('-')[1]}-001`, online: true },
                { name: 'Sensor MH-Z19B', type: 'CO₂', serial: `MHZ19-Z${selectedZoneId.split('-')[1]}-001`, online: true },
                { name: 'Sensor BH1750', type: 'Iluminación', serial: `BH1750-Z${selectedZoneId.split('-')[1]}-001`, online: true },
              ].map((device) => (
                <div key={device.serial} className="flex items-center justify-between py-2 border-b last:border-0 border-gray-100">
                  <div>
                    <p className="text-sm font-medium text-text-dark">{device.name}</p>
                    <p className="text-xs text-gray-400">{device.type} · {device.serial}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {device.online ? (
                      <><Wifi size={12} className="text-success" /><span className="text-xs text-success font-medium">Online</span></>
                    ) : (
                      <><WifiOff size={12} className="text-gray-400" /><span className="text-xs text-gray-400">Offline</span></>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
