import { useState, useMemo } from 'react'
import {
  AreaChart, Area, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { TrendingUp, Leaf, Clock, Activity } from 'lucide-react'
import { Card, CardHeader } from '@/components/common/Card'
import { ZONES } from '@/data/zones'
import { getHistoricalForZone, getMultiZoneHistorical, HARVEST_PERFORMANCE, ALERT_HISTORY_STATS } from '@/data/historicalData'
import { useSensorStore } from '@/stores/sensorStore'
import { computeHealthScore } from '@/utils/sensorUtils'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { SensorType } from '@/types'

type DateRange = '1d' | '7d' | '30d'
const DATE_RANGE_LABELS: Record<DateRange, string> = { '1d': 'Hoy', '7d': '7 días', '30d': '30 días' }
const DATE_RANGE_DAYS: Record<DateRange, number> = { '1d': 1, '7d': 7, '30d': 30 }

const KPI_COLORS = { primary: '#4a9447', secondary: '#8b6914', accent: '#7cb342', danger: '#c62828' }

function KPICard({ icon: Icon, title, value, sub, color = 'primary' }: {
  icon: React.ElementType; title: string; value: string; sub: string; color?: string
}) {
  const colorMap: Record<string, string> = {
    primary: 'bg-primary-100 text-primary-700',
    secondary: 'bg-secondary-100 text-secondary-700',
    accent: 'bg-accent-500/10 text-accent-600',
    success: 'bg-green-100 text-green-700',
  }
  return (
    <Card padding="md">
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-xl ${colorMap[color] ?? colorMap.primary}`}>
          <Icon size={20} />
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium">{title}</p>
          <p className="text-2xl font-bold text-text-dark leading-tight">{value}</p>
          <p className="text-xs text-text-muted mt-0.5">{sub}</p>
        </div>
      </div>
    </Card>
  )
}

function sampleData<T>(data: T[], maxPoints: number): T[] {
  if (data.length <= maxPoints) return data
  const step = Math.ceil(data.length / maxPoints)
  return data.filter((_, i) => i % step === 0)
}

export function AnalyticsPage() {
  const [dateRange, setDateRange] = useState<DateRange>('7d')
  const [selectedZone, setSelectedZone] = useState('zone-2')
  const [selectedVar, setSelectedVar] = useState<SensorType>('temperature')
  const readings = useSensorStore((s) => s.readings)
  const days = DATE_RANGE_DAYS[dateRange]

  const zoneHistorical = useMemo(() => {
    const raw = getHistoricalForZone(selectedZone, selectedVar, days)
    return sampleData(raw, 48).map((p) => ({
      time: format(new Date(p.time), 'dd/MM HH:mm', { locale: es }),
      value: p.value,
    }))
  }, [selectedZone, selectedVar, days])

  const tempMultiZone = useMemo(() => {
    const raw = getMultiZoneHistorical('temperature', Math.min(days, 7))
    return sampleData(raw, 36).map((p) => ({
      time: format(new Date(p.time), 'dd/MM HH:mm', { locale: es }),
      'Z1 Incubación': p.zone1,
      'Z2 Fruct. A': p.zone2,
      'Z3 Fruct. B': p.zone3,
    }))
  }, [days])

  const avgHealthScore = useMemo(() => {
    const scores = ZONES.map((z) => {
      const r = readings.get(z.id)
      if (!r) return 90
      return computeHealthScore(['temperature', 'humidity', 'co2', 'illumination'].map((t) => r[t as SensorType].status))
    })
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
  }, [readings])

  const SENSOR_VAR_LABELS: Record<SensorType, string> = {
    temperature: 'Temperatura (°C)',
    humidity: 'Humedad (%)',
    co2: 'CO₂ (ppm)',
    illumination: 'Iluminación (lux)',
  }

  const radarData = ZONES.map((z) => {
    const r = readings.get(z.id)
    const temp = r?.temperature.value ?? 20
    const hum = r?.humidity.value ?? 87
    const co2 = r?.co2.value ?? 800
    const lux = r?.illumination.value ?? 200
    return {
      zone: z.name.replace('Sala de ', '').replace('Sala ', ''),
      Temperatura: Math.round((temp / 30) * 100),
      Humedad: Math.round(hum),
      CO2: Math.round(100 - (co2 / 2000) * 100),
      Iluminación: Math.round((lux / 500) * 100),
    }
  })

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KPICard icon={Activity} title="Salud promedio" value={`${avgHealthScore}/100`} sub="Sistema general" color="primary" />
        <KPICard icon={Leaf} title="Ciclos completados" value="8" sub="Últimos 6 meses" color="accent" />
        <KPICard icon={TrendingUp} title="Rendimiento Pleurotus" value="23.9 kg" sub="Promedio por ciclo" color="secondary" />
        <KPICard icon={TrendingUp} title="Rendimiento Agaricus" value="17.5 kg" sub="Promedio por ciclo" color="secondary" />
        <KPICard icon={Clock} title="Próxima cosecha" value="~5 días" sub="Sala Fructificación B" color="success" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-sm text-gray-500 font-medium">Rango:</span>
        {(Object.keys(DATE_RANGE_LABELS) as DateRange[]).map((r) => (
          <button
            key={r}
            onClick={() => setDateRange(r)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              dateRange === r ? 'bg-primary-600 text-white' : 'bg-white border border-primary-100 text-text-dark hover:border-primary-300'
            }`}
          >
            {DATE_RANGE_LABELS[r]}
          </button>
        ))}
        <span className="text-sm text-gray-500 font-medium ml-2">Sala:</span>
        {ZONES.map((z) => (
          <button
            key={z.id}
            onClick={() => setSelectedZone(z.id)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              selectedZone === z.id ? 'bg-primary-600 text-white' : 'bg-white border border-primary-100 text-text-dark hover:border-primary-300'
            }`}
          >
            {z.name.replace('Sala de ', '').replace('Sala ', '')}
          </button>
        ))}
        <span className="text-sm text-gray-500 font-medium ml-2">Variable:</span>
        {(['temperature', 'humidity', 'co2', 'illumination'] as SensorType[]).map((v) => (
          <button
            key={v}
            onClick={() => setSelectedVar(v)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              selectedVar === v ? 'bg-secondary-600 text-white' : 'bg-white border border-primary-100 text-text-dark hover:border-primary-300'
            }`}
          >
            {SENSOR_VAR_LABELS[v].split(' ')[0]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Variable trend */}
        <Card>
          <CardHeader
            title={`${SENSOR_VAR_LABELS[selectedVar]} — ${ZONES.find((z) => z.id === selectedZone)?.name}`}
            subtitle={`Últimos ${DATE_RANGE_LABELS[dateRange]}`}
          />
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={zoneHistorical} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="varGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={KPI_COLORS.primary} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={KPI_COLORS.primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="time" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="value" stroke={KPI_COLORS.primary} fill="url(#varGrad)" strokeWidth={2} dot={false} name={SENSOR_VAR_LABELS[selectedVar]} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Temp multi-zone */}
        <Card>
          <CardHeader title="Temperatura — Comparación de Salas" subtitle="Todas las zonas" />
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={tempMultiZone} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4a9447" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#4a9447" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b6914" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#8b6914" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7cb342" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#7cb342" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="time" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="Z1 Incubación" stroke="#4a9447" fill="url(#g1)" strokeWidth={1.5} dot={false} />
              <Area type="monotone" dataKey="Z2 Fruct. A" stroke="#8b6914" fill="url(#g2)" strokeWidth={1.5} dot={false} />
              <Area type="monotone" dataKey="Z3 Fruct. B" stroke="#7cb342" fill="url(#g3)" strokeWidth={1.5} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Harvest performance */}
        <Card>
          <CardHeader title="Rendimiento de Cosechas" subtitle="kg por ciclo — últimos 6 meses" />
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={HARVEST_PERFORMANCE} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="pleurotus" name="Pleurotus" fill="#4a9447" radius={[4, 4, 0, 0]} />
              <Bar dataKey="agaricus" name="Agaricus" fill="#8b6914" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Alert history */}
        <Card>
          <CardHeader title="Historial de Alertas" subtitle="Auto-reguladas vs. manuales" />
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={ALERT_HISTORY_STATS} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="auto" name="Auto-reguladas" fill="#7cb342" radius={[4, 4, 0, 0]} />
              <Bar dataKey="manual" name="Requirieron intervención" fill="#c62828" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Radar */}
        <Card className="lg:col-span-2">
          <CardHeader title="Comparación de Condiciones por Sala" subtitle="Score normalizado — valores más altos = mejores condiciones" />
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData} margin={{ top: 10, right: 30, left: 30, bottom: 10 }}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="zone" tick={{ fontSize: 11 }} />
              <Radar name="Temperatura" dataKey="Temperatura" stroke="#4a9447" fill="#4a9447" fillOpacity={0.15} />
              <Radar name="Humedad" dataKey="Humedad" stroke="#8b6914" fill="#8b6914" fillOpacity={0.15} />
              <Radar name="CO₂" dataKey="CO2" stroke="#7cb342" fill="#7cb342" fillOpacity={0.15} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontSize: 12 }} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  )
}
