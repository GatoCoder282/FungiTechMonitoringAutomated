import { useState, useMemo } from 'react'
import { Activity, AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import { useSensorStore } from '@/stores/sensorStore'
import { useAlertStore } from '@/stores/alertStore'
import { useActuatorStore } from '@/stores/actuatorStore'
import { useCultivationStore } from '@/stores/cultivationStore'
import { SensorCard } from '@/components/sensors/SensorCard'
import { ActuatorControl } from '@/components/sensors/ActuatorControl'
import { Card, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { HealthScore } from '@/components/common/HealthScore'
import { StatusDot } from '@/components/common/StatusDot'
import { ZONES, SPECIES_LABELS, STAGE_LABELS } from '@/data/zones'
import { computeHealthScore } from '@/utils/sensorUtils'
import { formatRelative } from '@/utils/formatters'
import type { SensorType, Alert } from '@/types'
import { cn } from '@/utils/cn'
import { Link } from 'react-router-dom'

const SENSOR_TYPES: SensorType[] = ['temperature', 'humidity', 'co2', 'illumination']

export function DashboardPage() {
  const [selectedZoneId, setSelectedZoneId] = useState(ZONES[0].id)
  const readings = useSensorStore((s) => s.readings)
  const getZoneActuators = useActuatorStore((s) => s.getZoneActuators)
  const allAlerts = useAlertStore((s) => s.alerts)
  const activeAlerts = useMemo(() => allAlerts.filter((a) => !a.isResolved), [allAlerts])
  const cultivations = useCultivationStore((s) => s.cultivations)

  const zoneReadings = readings.get(selectedZoneId)
  const actuators = getZoneActuators(selectedZoneId)
  const cultivation = cultivations.find((c) => c.zoneId === selectedZoneId)
  const zone = ZONES.find((z) => z.id === selectedZoneId)

  const healthScore = zoneReadings
    ? computeHealthScore(SENSOR_TYPES.map((t) => zoneReadings[t].status))
    : 100

  const systemHealthScore = ZONES.reduce((acc, z) => {
    const r = readings.get(z.id)
    if (!r) return acc
    return acc + computeHealthScore(SENSOR_TYPES.map((t) => r[t].status))
  }, 0) / ZONES.length

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* System-level KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card padding="sm">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary-100 text-primary-700">
              <Activity size={16} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Salud del Sistema</p>
              <p className="font-bold text-lg text-primary-700">{Math.round(systemHealthScore)}/100</p>
            </div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-accent-500/10 text-accent-600">
              <CheckCircle2 size={16} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Salas Activas</p>
              <p className="font-bold text-lg text-text-dark">{ZONES.filter((z) => z.isActive).length}/3</p>
            </div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-2">
            <div className={cn('p-1.5 rounded-lg', activeAlerts.length > 0 ? 'bg-red-100 text-danger' : 'bg-green-100 text-success')}>
              <AlertTriangle size={16} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Alertas activas</p>
              <p className={cn('font-bold text-lg', activeAlerts.length > 0 ? 'text-danger' : 'text-success')}>
                {activeAlerts.length}
              </p>
            </div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-secondary-100 text-secondary-700">
              <Clock size={16} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Próxima cosecha</p>
              <p className="font-bold text-base text-secondary-700">~5 días</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Zone selector */}
      <div className="flex flex-wrap gap-2">
        {ZONES.map((z) => {
          const r = readings.get(z.id)
          const hs = r ? computeHealthScore(SENSOR_TYPES.map((t) => r[t].status)) : 100
          const statusColor = hs >= 80 ? 'optimal' : hs >= 50 ? 'warning' : 'critical'
          return (
            <button
              key={z.id}
              onClick={() => setSelectedZoneId(z.id)}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium transition-all',
                selectedZoneId === z.id
                  ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                  : 'bg-white text-text-dark border-primary-100 hover:border-primary-300'
              )}
            >
              <StatusDot status={statusColor} pulse={statusColor === 'optimal'} size="sm" />
              <span className="hidden xs:inline">{z.name}</span>
              <span className="xs:hidden">{z.name.replace('Sala de ', '').replace('Sala ', '')}</span>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Left: Sensors + Actuators */}
        <div className="lg:col-span-2 space-y-4">
          {/* Zone info */}
          {zone && cultivation && (
            <Card padding="sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-text-dark">{zone.name}</h2>
                  <p className="text-xs text-text-muted">
                    {SPECIES_LABELS[zone.species]} · {STAGE_LABELS[zone.stage]}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Progreso del ciclo</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-24 h-2 bg-gray-200 rounded-full">
                        <div
                          className="h-2 bg-primary-500 rounded-full transition-all"
                          style={{ width: `${cultivation.progressPercent}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-primary-700">{cultivation.progressPercent}%</span>
                    </div>
                  </div>
                  <HealthScore score={cultivation.healthScore} size="sm" />
                </div>
              </div>
            </Card>
          )}

          {/* Sensor grid */}
          <div>
            <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-2">Lecturas en Tiempo Real</h3>
            {zoneReadings ? (
              <div className="grid grid-cols-2 gap-3">
                {SENSOR_TYPES.map((type) => (
                  <SensorCard key={type} reading={zoneReadings[type]} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {SENSOR_TYPES.map((type) => (
                  <div key={type} className="rounded-xl border border-gray-200 bg-gray-50 p-4 animate-pulse h-24" />
                ))}
              </div>
            )}
          </div>

          {/* Actuators */}
          <Card>
            <CardHeader title="Control de Actuadores" subtitle="PLC — control automático activo" />
            <div className="space-y-2">
              {actuators.map((a) => (
                <ActuatorControl key={a.id} actuator={a} />
              ))}
            </div>
          </Card>
        </div>

        {/* Right: Alerts + Health */}
        <div className="space-y-4">
          <Card>
            <CardHeader title="Salud de la Sala" />
            <div className="flex flex-col items-center py-2">
              <HealthScore score={healthScore} size="lg" />
              <p className="text-sm text-text-muted mt-3 text-center">
                {healthScore >= 80
                  ? 'Condiciones óptimas para el cultivo'
                  : healthScore >= 50
                  ? 'Algunas variables fuera de rango'
                  : 'Condiciones críticas — revisar el sistema'}
              </p>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Alertas Activas"
              action={
                <Link to="/alertas" className="text-xs text-primary-600 hover:underline">
                  Ver todas
                </Link>
              }
            />
            {activeAlerts.length === 0 ? (
              <div className="flex flex-col items-center py-4 text-center">
                <CheckCircle2 size={32} className="text-success mb-2" />
                <p className="text-sm font-medium text-success">Todo en orden</p>
                <p className="text-xs text-gray-400 mt-0.5">Sin alertas activas</p>
              </div>
            ) : (
              <div className="space-y-2">
                {activeAlerts.slice(0, 4).map((alert: Alert) => (
                  <div
                    key={alert.id}
                    className={cn(
                      'flex items-start gap-2 p-2.5 rounded-lg border text-sm',
                      alert.severity === 'critical'
                        ? 'bg-red-50 border-red-200'
                        : alert.severity === 'warning'
                        ? 'bg-yellow-50 border-yellow-200'
                        : 'bg-blue-50 border-blue-200'
                    )}
                  >
                    <AlertTriangle
                      size={14}
                      className={cn(
                        'mt-0.5 shrink-0',
                        alert.severity === 'critical'
                          ? 'text-danger'
                          : alert.severity === 'warning'
                          ? 'text-warning'
                          : 'text-info'
                      )}
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-xs text-text-dark leading-tight truncate">{alert.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{formatRelative(alert.createdAt)}</p>
                      {alert.requiresPhysicalIntervention && (
                        <Badge variant="danger" className="mt-1">Requiere intervención</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card padding="sm">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Cosecha Estimada</p>
            {ZONES.map((z) => {
              const cult = cultivations.find((c) => c.zoneId === z.id)
              if (!cult) return null
              const daysLeft = Math.ceil(
                (cult.expectedHarvestDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
              )
              return (
                <div key={z.id} className="flex items-center justify-between py-1.5 border-b last:border-0 border-gray-100">
                  <div>
                    <p className="text-xs font-medium text-text-dark">{z.name.replace('Sala de ', '')}</p>
                    <p className="text-xs text-gray-400">{SPECIES_LABELS[z.species]}</p>
                  </div>
                  <Badge variant={daysLeft <= 7 ? 'warning' : 'primary'}>
                    {daysLeft > 0 ? `${daysLeft} días` : 'Lista'}
                  </Badge>
                </div>
              )
            })}
          </Card>
        </div>
      </div>
    </div>
  )
}
