import { useState } from 'react'
import { Shield, HardDrive, Phone, Mail, Building2, CheckCircle2, Send, Star } from 'lucide-react'
import { useUserStore } from '@/stores/userStore'
import { Card, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { formatDate } from '@/utils/formatters'
import { cn } from '@/utils/cn'

const LICENSE_LABELS: Record<string, string> = { basic: 'Basic', pro: 'Pro', enterprise: 'Enterprise' }
const LICENSE_COLORS: Record<string, string> = { basic: 'neutral', pro: 'primary', enterprise: 'success' }

type SupportPriority = 'low' | 'medium' | 'high'

export function ProfilePage() {
  const { user, license, devices, updateUser } = useUserStore()
  const [editMode, setEditMode] = useState(false)
  const [editName, setEditName] = useState(user.name)
  const [editPhone, setEditPhone] = useState(user.phone)
  const [ticketSent, setTicketSent] = useState(false)
  const [ticketSubject, setTicketSubject] = useState('')
  const [ticketDesc, setTicketDesc] = useState('')
  const [ticketPriority, setTicketPriority] = useState<SupportPriority>('medium')

  const daysUntilExpiry = Math.ceil(
    (license.expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  )

  function saveEdit() {
    updateUser({ name: editName, phone: editPhone })
    setEditMode(false)
  }

  function submitTicket() {
    if (!ticketSubject.trim()) return
    setTicketSent(true)
    setTicketSubject('')
    setTicketDesc('')
    setTimeout(() => setTicketSent(false), 5000)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Left column */}
        <div className="space-y-4">
          {/* User card */}
          <Card>
            <div className="flex flex-col items-center text-center py-4">
              <div className="w-16 h-16 rounded-full bg-primary-600 flex items-center justify-center text-white text-xl font-bold mb-3">
                {user.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
              </div>
              {editMode ? (
                <div className="w-full space-y-2">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-primary-200 text-sm focus:outline-none focus:border-primary-400"
                  />
                  <input
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-primary-200 text-sm focus:outline-none focus:border-primary-400"
                    placeholder="Teléfono"
                  />
                  <div className="flex gap-2">
                    <button onClick={saveEdit} className="flex-1 py-1.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors">
                      Guardar
                    </button>
                    <button onClick={() => setEditMode(false)} className="flex-1 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="font-bold text-text-dark text-lg">{user.name}</h2>
                  <Badge variant="primary" className="mt-1">{user.role === 'admin' ? 'Administrador' : 'Operador'}</Badge>
                  <div className="mt-3 space-y-1.5 w-full text-left">
                    <div className="flex items-center gap-2 text-sm text-text-muted">
                      <Building2 size={13} className="text-primary-400 shrink-0" />
                      <span className="truncate">{user.company}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-text-muted">
                      <Mail size={13} className="text-primary-400 shrink-0" />
                      <span className="truncate">{user.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-text-muted">
                      <Phone size={13} className="text-primary-400 shrink-0" />
                      <span>{user.phone}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setEditMode(true)}
                    className="mt-4 w-full py-2 rounded-lg border border-primary-200 text-sm text-primary-700 font-medium hover:bg-primary-50 transition-colors"
                  >
                    Editar perfil
                  </button>
                </>
              )}
            </div>
          </Card>

          {/* License */}
          <Card>
            <CardHeader title="Licencia" icon={<Shield size={16} />} />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Plan</span>
                <Badge variant={LICENSE_COLORS[license.type] as 'primary' | 'neutral' | 'success'} size="md">
                  <Star size={11} className="mr-1 inline" />
                  {LICENSE_LABELS[license.type]}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Estado</span>
                <Badge variant={license.isActive ? 'success' : 'danger'}>
                  {license.isActive ? 'Activa' : 'Inactiva'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Vencimiento</span>
                <span className="text-sm font-medium text-text-dark">{formatDate(license.expiryDate)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Días restantes</span>
                <span className={cn('text-sm font-bold', daysUntilExpiry > 60 ? 'text-success' : daysUntilExpiry > 30 ? 'text-warning' : 'text-danger')}>
                  {daysUntilExpiry} días
                </span>
              </div>
              <div className="border-t border-gray-100 pt-3">
                <p className="text-xs text-gray-400 mb-2">Hardware serial</p>
                <p className="font-mono text-xs bg-gray-50 rounded px-2 py-1.5 text-gray-700 border border-gray-200">
                  {license.hardwareSerial}
                </p>
              </div>
              <div className="border-t border-gray-100 pt-3">
                <p className="text-xs text-gray-400 mb-2">Funcionalidades incluidas</p>
                <div className="space-y-1">
                  {license.features.map((f) => (
                    <div key={f} className="flex items-center gap-1.5 text-xs text-primary-700">
                      <CheckCircle2 size={11} className="shrink-0" />
                      {f}
                    </div>
                  ))}
                </div>
              </div>
              <button className="w-full py-2 rounded-lg bg-secondary-600 text-white text-sm font-medium hover:bg-secondary-700 transition-colors">
                Renovar licencia
              </button>
            </div>
          </Card>
        </div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-4">
          {/* Devices */}
          <Card>
            <CardHeader title="Dispositivos Registrados" icon={<HardDrive size={16} />} subtitle={`${devices.length} dispositivos · ${devices.filter((d) => d.isOnline).length} online`} />
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {devices.map((device) => (
                <div key={device.id} className="flex items-center justify-between py-2 border-b last:border-0 border-gray-100">
                  <div>
                    <p className="text-sm font-medium text-text-dark">{device.model}</p>
                    <p className="text-xs text-gray-400">{device.type} · {device.serialNumber}</p>
                    <p className="text-xs text-gray-400">Sala: {device.zoneName}</p>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <Badge variant={device.isOnline ? 'success' : 'danger'}>
                      {device.isOnline ? 'Online' : 'Offline'}
                    </Badge>
                    <p className="text-xs text-gray-400 mt-1">FW: {device.firmwareVersion}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Support */}
          <Card>
            <CardHeader title="Soporte Técnico" icon={<Phone size={16} />} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <div className="bg-primary-50 rounded-xl p-3 border border-primary-100">
                <div className="flex items-center gap-2 mb-1">
                  <Phone size={14} className="text-primary-600" />
                  <p className="text-sm font-semibold text-primary-800">FungiTech Bolivia</p>
                </div>
                <p className="text-xs text-primary-700">+591 4 450-0101</p>
                <p className="text-xs text-primary-700">soporte@fungitech.bo</p>
                <p className="text-xs text-primary-500 mt-1">Lun–Vie 8:00–18:00</p>
              </div>
              <div className="bg-secondary-50 rounded-xl p-3 border border-secondary-100">
                <div className="flex items-center gap-2 mb-1">
                  <Star size={14} className="text-secondary-600" />
                  <p className="text-sm font-semibold text-secondary-800">Soporte Pro</p>
                </div>
                <p className="text-xs text-secondary-700">Tiempo de respuesta: 4 horas</p>
                <p className="text-xs text-secondary-700">WhatsApp disponible</p>
                <p className="text-xs text-secondary-500 mt-1">Incluido en tu plan Pro</p>
              </div>
            </div>

            {ticketSent ? (
              <div className="flex items-center justify-center gap-2 py-4 bg-green-50 rounded-xl border border-green-200">
                <CheckCircle2 size={20} className="text-success" />
                <p className="text-sm font-medium text-success">Ticket enviado correctamente. Te contactaremos pronto.</p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm font-medium text-text-dark">Enviar ticket de soporte</p>
                <input
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="Asunto del problema"
                  className="w-full px-3 py-2.5 rounded-xl border border-primary-200 text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
                />
                <textarea
                  value={ticketDesc}
                  onChange={(e) => setTicketDesc(e.target.value)}
                  placeholder="Describe el problema con detalle..."
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-xl border border-primary-200 text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all resize-none"
                />
                <div className="flex gap-2 items-center">
                  <span className="text-xs text-gray-500">Prioridad:</span>
                  {(['low', 'medium', 'high'] as SupportPriority[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => setTicketPriority(p)}
                      className={cn(
                        'px-2.5 py-1 rounded-lg text-xs font-medium transition-colors',
                        ticketPriority === p
                          ? p === 'high' ? 'bg-danger text-white' : p === 'medium' ? 'bg-warning text-white' : 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      )}
                    >
                      {p === 'low' ? 'Baja' : p === 'medium' ? 'Media' : 'Alta'}
                    </button>
                  ))}
                  <button
                    onClick={submitTicket}
                    disabled={!ticketSubject.trim()}
                    className="ml-auto flex items-center gap-1.5 px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <Send size={14} />
                    Enviar
                  </button>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
