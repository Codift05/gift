type IconProps = { size?: number; className?: string }

export function HeartIcon({ size = 14, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  )
}

export function PlayIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <path d="M7 4.5v15a1 1 0 0 0 1.52.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5z" />
    </svg>
  )
}

export function PauseIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <rect x="6" y="4" width="4.5" height="16" rx="1.5" />
      <rect x="13.5" y="4" width="4.5" height="16" rx="1.5" />
    </svg>
  )
}

export function PrevIcon({ size = 16, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <rect x="5" y="5" width="3" height="14" rx="1" />
      <path d="M18.5 5.4v13.2a.8.8 0 0 1-1.26.65L9.4 12.65a.8.8 0 0 1 0-1.3l7.84-6.6a.8.8 0 0 1 1.26.65z" />
    </svg>
  )
}

export function NextIcon({ size = 16, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <rect x="16" y="5" width="3" height="14" rx="1" />
      <path d="M5.5 5.4v13.2a.8.8 0 0 0 1.26.65l7.84-6.6a.8.8 0 0 0 0-1.3L6.76 4.75a.8.8 0 0 0-1.26.65z" />
    </svg>
  )
}

export function ReplayIcon({ size = 14, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  )
}

export function VolumeOnIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.8 5.5a9.5 9.5 0 0 1 0 13" />
    </svg>
  )
}

export function VolumeOffIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor" />
      <path d="M16 9l5 6" />
      <path d="M21 9l-5 6" />
    </svg>
  )
}

export function MusicNoteIcon({ size = 14, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <path d="M9 18a3 3 0 1 1-2-2.83V6.5a1 1 0 0 1 .76-.97l10-2.5A1 1 0 0 1 19 4v11.17A3 3 0 1 1 17 14V6.28l-8 2V18z" />
    </svg>
  )
}

export function ChevronUpIcon({ size = 14, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <path d="M12 6l8 11H4L12 6z" />
    </svg>
  )
}

export function ChevronDownIcon({ size = 14, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <path d="M12 18L4 7h16l-8 11z" />
    </svg>
  )
}

export function StopSquareIcon({ size = 10, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <rect x="1" y="1" width="10" height="10" rx="2" />
    </svg>
  )
}
