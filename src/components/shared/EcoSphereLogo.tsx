import { cn } from '@/lib/utils'

interface EcoSphereLogoProps {
  className?: string
  /** Size of the logo mark in pixels. The wordmark scales relative to it. */
  size?: number
  /** Show the "EcoSphere" wordmark next to the icon */
  showWordmark?: boolean
  /** Variant for different backgrounds */
  variant?: 'default' | 'light' | 'dark'
}

export function EcoSphereLogo({
  className,
  size = 32,
  showWordmark = true,
  variant = 'default',
}: EcoSphereLogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <EcoSphereMark size={size} variant={variant} />
      {showWordmark && (
        <span
          className="font-bold tracking-tight whitespace-nowrap"
          style={{ fontSize: size * 0.5 }}
        >
          EcoSphere
        </span>
      )}
    </div>
  )
}

export function EcoSphereMark({
  className,
  size = 32,
  variant = 'default',
}: {
  className?: string
  size?: number
  variant?: 'default' | 'light' | 'dark'
}) {
  return (
    <div
      className={cn(
        'flex-shrink-0 rounded-xl overflow-hidden',
        variant === 'light' && 'bg-white/20 backdrop-blur-sm',
        variant === 'dark' && 'bg-primary/10',
        className,
      )}
      style={{ width: size, height: size }}
    >
      <img
        src="/Gemini_Generated_Image_wsclrdwsclrdwscl.png"
        alt="EcoSphere"
        className="h-full w-full object-cover"
        style={{ borderRadius: 'inherit' }}
      />
    </div>
  )
}
