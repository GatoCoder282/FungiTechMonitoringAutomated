import { Droplets, Fan, Lightbulb, Power, Settings2 } from 'lucide-react'
import type { Actuator, ActuatorType } from '@/types'
import { cn } from '@/utils/cn'
import { useActuatorStore } from '@/stores/actuatorStore'

interface ActuatorControlProps {
  actuator: Actuator
}

const ICONS: Record<ActuatorType, React.ElementType> = {
  humidifier: Droplets,
  fan: Fan,
  lighting: Lightbulb,
  heater: Power,
}

const STATUS_LABELS: Record<string, string> = {
  on: 'Encendido',
  off: 'Apagado',
  auto: 'Automático',
  fault: 'Falla',
}

export function ActuatorControl({ actuator }: ActuatorControlProps) {
  const { toggleActuator, setAutoControl } = useActuatorStore()
  const Icon = ICONS[actuator.type]
  const isActive = actuator.status === 'on' || actuator.status === 'auto'
  const isFault = actuator.status === 'fault'

  return (
    <div
      className={cn(
        'flex items-center justify-between p-3 rounded-xl border transition-all',
        isActive ? 'bg-primary-50 border-primary-200' : 'bg-gray-50 border-gray-200',
        isFault && 'bg-red-50 border-red-200'
      )}
    >
      <div className="flex items-center gap-2.5">
        <div
          className={cn(
            'p-1.5 rounded-lg',
            isActive ? 'bg-primary-100 text-primary-700' : 'bg-gray-200 text-gray-400',
            isFault && 'bg-red-100 text-red-600'
          )}
        >
          <Icon size={16} />
        </div>
        <div>
          <p className="text-sm font-medium text-text-dark leading-tight">{actuator.name}</p>
          <p className="text-xs text-gray-400">
            {isActive && actuator.intensity > 0 ? `${actuator.intensity}% intensidad` : STATUS_LABELS[actuator.status]}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Auto toggle */}
        <button
          onClick={() => setAutoControl(actuator.id, !actuator.isAutoControlled)}
          className={cn(
            'p-1.5 rounded-lg text-xs transition-colors',
            actuator.isAutoControlled
              ? 'bg-secondary-100 text-secondary-700'
              : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
          )}
          title={actuator.isAutoControlled ? 'Modo automático (PLC)' : 'Modo manual'}
        >
          <Settings2 size={13} />
        </button>

        {/* On/Off toggle */}
        <button
          onClick={() => toggleActuator(actuator.id)}
          disabled={actuator.isAutoControlled || isFault}
          className={cn(
            'relative w-10 h-5.5 rounded-full transition-all',
            isActive ? 'bg-primary-500' : 'bg-gray-300',
            (actuator.isAutoControlled || isFault) && 'opacity-50 cursor-not-allowed'
          )}
          style={{ height: '22px' }}
          title={actuator.isAutoControlled ? 'Control automático activo' : 'Activar/Desactivar'}
        >
          <span
            className={cn(
              'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200',
              isActive ? 'left-5' : 'left-0.5'
            )}
          />
        </button>
      </div>
    </div>
  )
}
