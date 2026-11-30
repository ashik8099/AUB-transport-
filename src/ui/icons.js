import {
  Bus, Route, CalendarDays, Ticket, Users, Bell, Mail, House, LogOut, Globe,
  Search, X, Menu, ChevronDown, ArrowRight, ArrowUp, Check, CircleAlert, Info,
  Plus, Trash2, Pencil, Clock, CreditCard, Star, Filter, ChartColumn, Lock,
  User, Phone, MapPin, ShieldCheck, Wallet, Armchair, Sparkles
} from 'lucide'

const MAP = {
  bus: Bus,
  route: Route,
  calendar: CalendarDays,
  ticket: Ticket,
  users: Users,
  bell: Bell,
  mail: Mail,
  home: House,
  logout: LogOut,
  globe: Globe,
  search: Search,
  close: X,
  menu: Menu,
  chevron: ChevronDown,
  arrow: ArrowRight,
  up: ArrowUp,
  check: Check,
  alert: CircleAlert,
  info: Info,
  plus: Plus,
  trash: Trash2,
  edit: Pencil,
  clock: Clock,
  card: CreditCard,
  star: Star,
  filter: Filter,
  chart: ChartColumn,
  lock: Lock,
  user: User,
  phone: Phone,
  pin: MapPin,
  shield: ShieldCheck,
  wallet: Wallet,
  seat: Armchair,
  spark: Sparkles
}

export const icon = (name, size = 18, cls = '') => {
  const node = MAP[name] || Info
  const body = node.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('')
  return `<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`
}
