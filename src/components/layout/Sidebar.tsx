import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  BarChart3,
  Sprout,
  Bell,
  BotMessageSquare,
  User,
  ChevronLeft,
  ChevronRight,
  Wifi,
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { useAlertStore } from '@/stores/alertStore'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Monitoreo', exact: true },
  { to: '/analytics', icon: BarChart3, label: 'Analíticas', exact: false },
  { to: '/cultivos', icon: Sprout, label: 'Cultivos', exact: false },
  { to: '/alertas', icon: Bell, label: 'Alertas', exact: false },
  { to: '/asistente', icon: BotMessageSquare, label: 'Asistente IA', exact: false },
  { to: '/perfil', icon: User, label: 'Mi Perfil', exact: false },
]

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const unresolvedCount = useAlertStore((s) => s.unresolvedCount)

  return (
    <aside
      className={cn(
        'flex flex-col bg-fungi-900 text-white transition-all duration-300 ease-in-out shrink-0 h-screen sticky top-0',
        collapsed ? 'w-16' : 'w-56'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center gap-3 px-4 py-4 border-b border-fungi-700', collapsed && 'justify-center px-2')}>
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary-500 shrink-0">
          <span className="text-white font-bold text-sm">FT</span>
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-sm leading-tight text-white">FungiTech</p>
            <p className="text-xs text-primary-300 leading-tight">Monitoreo</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, icon: Icon, label, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative',
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-primary-200 hover:bg-fungi-700 hover:text-white',
                collapsed && 'justify-center px-2'
              )
            }
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span>{label}</span>}
            {label === 'Alertas' && unresolvedCount > 0 && (
              <span
                className={cn(
                  'flex items-center justify-center rounded-full bg-danger text-white text-xs font-bold',
                  collapsed ? 'absolute -top-1 -right-1 w-4 h-4 text-[10px]' : 'ml-auto w-5 h-5'
                )}
              >
                {unresolvedCount > 9 ? '9+' : unresolvedCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Status + toggle */}
      <div className="border-t border-fungi-700 p-2">
        {!collapsed && (
          <div className="flex items-center gap-2 px-3 py-2 mb-1">
            <Wifi size={12} className="text-accent-500" />
            <span className="text-xs text-primary-300">Sistema conectado</span>
          </div>
        )}
        <button
          onClick={onToggle}
          className="flex items-center justify-center w-full py-2 rounded-lg text-primary-300 hover:bg-fungi-700 hover:text-white transition-colors"
          title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </aside>
  )
}
