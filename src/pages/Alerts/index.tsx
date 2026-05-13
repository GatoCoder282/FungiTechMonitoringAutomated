import { useState } from 'react'
import { CheckCircle2, Wrench, Bell, CheckCheck, FileText } from 'lucide-react'
import { useAlertStore } from '@/stores/alertStore'
import { Card } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { ZONES } from '@/data/zones'
import { formatRelative } from '@/utils/formatters'
import { cn } from '@/utils/cn'
import type { Alert } from '@/types'

type SeverityFilter = 'all' | 'critical' | 'warning' | 'info'
type StatusFilter = 'all' | 'active' | 'resolved'

const SEVERITY_LABELS = { all: 'Todas', critical: 'Críticas', warning: 'Advertencia', info: 'Informativas' }
const STATUS_LABELS = { all: 'Todas', active: 'Activas', resolved: 'Resueltas' }

function AlertItem({ alert, onResolve }: { alert: Alert; onResolve: () => void }) {
  const severityStyles: Record<string, string> = {
    critical: 'bg-red-50 border-red-200',
    warning: 'bg-yellow-50 border-yellow-200',
    info: 'bg-blue-50 border-blue-200',
  }
  const iconColors: Record<string, string> = {
    critical: 'text-danger',
    warning: 'text-warning',
    info: 'text-info',
  }

  return (
    <div className={cn('rounded-xl border p-4 transition-all', severityStyles[alert.severity], alert.isResolved && 'opacity-60')}>
      <div className="flex items-start gap-3">
        <div className={cn('mt-0.5 shrink-0', iconColors[alert.severity])}>
          {alert.requiresPhysicalIntervention ? <Wrench size={18} /> : <Bell size={18} />}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-semibold text-text-dark text-sm">{alert.title}</span>
            <Badge
              variant={alert.severity === 'critical' ? 'danger' : alert.severity === 'warning' ? 'warning' : 'info'}
            >
              {alert.severity === 'critical' ? 'Crítico' : alert.severity === 'warning' ? 'Advertencia' : 'Info'}
            </Badge>
            {alert.requiresPhysicalIntervention ? (
              <Badge variant="danger" size="sm">
                <Wrench size={10} className="mr-1 inline" />
                Intervención física
              </Badge>
            ) : (
              <Badge variant="success" size="sm">
                <CheckCheck size={10} className="mr-1 inline" />
                Auto-regulada
              </Badge>
            )}
          </div>

          <p className="text-sm text-text-muted">{alert.message}</p>

          {alert.autoAction && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-primary-700 bg-primary-50 rounded-lg px-2 py-1.5 w-fit border border-primary-200">
              <CheckCircle2 size={12} />
              <span>Acción automática: {alert.autoAction}</span>
            </div>
          )}

          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <span>{alert.zoneDisplayName}</span>
              <span>·</span>
              <span>{formatRelative(alert.createdAt)}</span>
              {alert.resolvedAt && (
                <><span>·</span><span className="text-success">Resuelto {formatRelative(alert.resolvedAt)}</span></>
              )}
            </div>
            {!alert.isResolved && (
              <button
                onClick={onResolve}
                className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-800 font-medium transition-colors"
              >
                <CheckCheck size={12} />
                Marcar resuelto
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function DailyReportCard({ alert }: { alert: Alert }) {
  return (
    <div className="rounded-xl border border-primary-200 bg-primary-50 p-4">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-primary-100 text-primary-700 shrink-0">
          <FileText size={18} />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-primary-800 text-sm">{alert.title}</span>
            <Badge variant="primary">Reporte Diario</Badge>
          </div>
          <p className="text-sm text-primary-700">{alert.message}</p>
          <p className="text-xs text-primary-500 mt-1">{formatRelative(alert.createdAt)}</p>
        </div>
      </div>
    </div>
  )
}

export function AlertsPage() {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [selectedZone, setSelectedZone] = useState('all')
  const { alerts, unresolvedCount, resolveAlert } = useAlertStore()

  const filtered = alerts.filter((a) => {
    if (severityFilter !== 'all' && a.severity !== severityFilter) return false
    if (statusFilter === 'active' && a.isResolved) return false
    if (statusFilter === 'resolved' && !a.isResolved) return false
    if (selectedZone !== 'all' && a.zoneId !== selectedZone) return false
    return true
  })

  const dailyReports = filtered.filter((a) => a.type === 'daily_report')
  const regularAlerts = filtered.filter((a) => a.type !== 'daily_report')

  const criticalCount = alerts.filter((a) => !a.isResolved && a.severity === 'critical').length
  const warningCount = alerts.filter((a) => !a.isResolved && a.severity === 'warning').length
  const physicalCount = alerts.filter((a) => !a.isResolved && a.requiresPhysicalIntervention).length

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card padding="sm">
          <p className="text-xs text-gray-400">Total activas</p>
          <p className={cn('text-2xl font-bold mt-0.5', unresolvedCount > 0 ? 'text-danger' : 'text-success')}>
            {unresolvedCount}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-gray-400">Críticas</p>
          <p className={cn('text-2xl font-bold mt-0.5', criticalCount > 0 ? 'text-danger' : 'text-gray-300')}>
            {criticalCount}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-gray-400">Advertencias</p>
          <p className={cn('text-2xl font-bold mt-0.5', warningCount > 0 ? 'text-warning' : 'text-gray-300')}>
            {warningCount}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-gray-400">Intervención física</p>
          <p className={cn('text-2xl font-bold mt-0.5', physicalCount > 0 ? 'text-danger' : 'text-success')}>
            {physicalCount}
          </p>
        </Card>
      </div>

      {/* Daily reports */}
      {dailyReports.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider">Reportes Diarios</h3>
          {dailyReports.map((r) => (
            <DailyReportCard key={r.id} alert={r} />
          ))}
        </div>
      )}

      {/* Filters */}
      <Card padding="sm">
        <div className="flex flex-wrap gap-3">
          <div className="flex flex-wrap gap-1.5">
            <span className="text-xs text-gray-400 self-center">Severidad:</span>
            {(Object.keys(SEVERITY_LABELS) as SeverityFilter[]).map((f) => (
              <button
                key={f}
                onClick={() => setSeverityFilter(f)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-medium transition-colors',
                  severityFilter === f ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {SEVERITY_LABELS[f]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="text-xs text-gray-400 self-center">Estado:</span>
            {(Object.keys(STATUS_LABELS) as StatusFilter[]).map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-medium transition-colors',
                  statusFilter === f ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {STATUS_LABELS[f]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="text-xs text-gray-400 self-center">Sala:</span>
            <button
              onClick={() => setSelectedZone('all')}
              className={cn(
                'px-2.5 py-1 rounded-lg text-xs font-medium transition-colors',
                selectedZone === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              Todas
            </button>
            {ZONES.map((z) => (
              <button
                key={z.id}
                onClick={() => setSelectedZone(z.id)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-medium transition-colors',
                  selectedZone === z.id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {z.name.replace('Sala de ', '').replace('Sala ', '')}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Alert list */}
      <div>
        <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">
          Alertas ({regularAlerts.length})
        </h3>
        {regularAlerts.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">
            <CheckCircle2 size={48} className="text-success mb-3" />
            <p className="font-semibold text-text-dark">Sin alertas en esta vista</p>
            <p className="text-sm text-text-muted mt-1">Cambia los filtros para ver más alertas</p>
          </div>
        ) : (
          <div className="space-y-2">
            {regularAlerts.map((alert) => (
              <AlertItem key={alert.id} alert={alert} onResolve={() => resolveAlert(alert.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
