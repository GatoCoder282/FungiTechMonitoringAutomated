import { Bell, Menu, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAlertStore } from '@/stores/alertStore'
import { useUserStore } from '@/stores/userStore'
import { useSensorStore } from '@/stores/sensorStore'
import { cn } from '@/utils/cn'

interface NavbarProps {
  onMenuToggle: () => void
  title: string
}

export function Navbar({ onMenuToggle, title }: NavbarProps) {
  const unresolvedCount = useAlertStore((s) => s.unresolvedCount)
  const user = useUserStore((s) => s.user)
  const isSimulating = useSensorStore((s) => s.isSimulating)

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-white border-b border-primary-100 px-4 py-3 shadow-sm">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="p-1.5 rounded-lg text-text-muted hover:bg-bg-light hover:text-primary-700 transition-colors md:hidden"
        >
          <Menu size={20} />
        </button>
        <h1 className="font-semibold text-text-dark text-base sm:text-lg">{title}</h1>
        {isSimulating && (
          <span className="hidden sm:flex items-center gap-1.5 text-xs text-accent-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
            <RefreshCw size={10} className="animate-spin" />
            Simulando datos
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Link
          to="/alertas"
          className="relative p-2 rounded-lg text-text-muted hover:bg-bg-light hover:text-primary-700 transition-colors"
        >
          <Bell size={20} />
          {unresolvedCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 flex items-center justify-center rounded-full bg-danger text-white text-[10px] font-bold">
              {unresolvedCount > 9 ? '9+' : unresolvedCount}
            </span>
          )}
        </Link>

        <Link
          to="/perfil"
          className="flex items-center gap-2 ml-1 px-2 py-1.5 rounded-lg hover:bg-bg-light transition-colors"
        >
          <div className={cn(
            'w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold',
            'bg-primary-600'
          )}>
            {user.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
          </div>
          <span className="hidden sm:block text-sm font-medium text-text-dark truncate max-w-[120px]">
            {user.name.split(' ')[0]}
          </span>
        </Link>
      </div>
    </header>
  )
}
