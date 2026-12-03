import {
  Zap, Droplet, Flame, House, Wifi, Smartphone, Car, ShieldCheck, Trash2, Tv, Landmark, ReceiptText,
} from 'lucide-react'

export const BILL_ICONS = {
  zap: { Icon: Zap, label: 'Electricity' },
  water: { Icon: Droplet, label: 'Water' },
  gas: { Icon: Flame, label: 'Gas' },
  home: { Icon: House, label: 'Rent / home' },
  wifi: { Icon: Wifi, label: 'Internet' },
  phone: { Icon: Smartphone, label: 'Phone' },
  car: { Icon: Car, label: 'Car' },
  insurance: { Icon: ShieldCheck, label: 'Insurance' },
  waste: { Icon: Trash2, label: 'Waste' },
  tv: { Icon: Tv, label: 'TV' },
  tax: { Icon: Landmark, label: 'Tax' },
  other: { Icon: ReceiptText, label: 'Other' },
}

// Bills saved by the first version used emoji; map them to the new icons.
const LEGACY = { '⚡': 'zap', '💧': 'water', '🔥': 'gas', '🏠': 'home', '📶': 'wifi', '📱': 'phone', '🚗': 'car', '🛡️': 'insurance', '🗑️': 'waste', '📺': 'tv', '🏛️': 'tax', '🧾': 'other' }

export const iconKey = (k) => (BILL_ICONS[k] ? k : LEGACY[k] ?? 'other')

/** Decorative bill icon in a tinted tile (hidden from screen readers: the bill name is beside it). */
export function BillIcon({ icon, size = 20 }) {
  const { Icon } = BILL_ICONS[iconKey(icon)]
  return (
    <span className="row-icon" aria-hidden="true">
      <Icon size={size} strokeWidth={2} />
    </span>
  )
}
