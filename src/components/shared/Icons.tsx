type IconProps = { className?: string; size?: number }

function icon(path: React.ReactNode, viewBox = '0 0 24 24') {
  return function Icon({ className = 'w-5 h-5', size }: IconProps) {
    const s = size ? { width: size, height: size } : {}
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={viewBox}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        style={s}
        aria-hidden="true"
      >
        {path}
      </svg>
    )
  }
}

export const HomeIcon = icon(<><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9.5z" /><path d="M9 21V12h6v9" /></>)

export const WorkoutsIcon = icon(<><path d="M6 4h1M17 4h1M6 20h1M17 20h1M7 4v2M18 4v2M7 18v2M18 18v2" /><rect x="2" y="9" width="5" height="6" rx="1" /><rect x="17" y="9" width="5" height="6" rx="1" /><path d="M7 12h10" /></>)

export const DietIcon = icon(<><path d="M12 2a7 7 0 0 1 7 7c0 4-3 6-4 9H9c-1-3-4-5-4-9a7 7 0 0 1 7-7z" /><path d="M9 18h6M10 22h4" /></>)

export const HabitsIcon = icon(<><path d="M12 2l2.09 6.26L20 9.27l-4.91 4.78 1.18 6.95L12 17.77l-6.27 3.23 1.18-6.95L2 9.27l5.91-1.01L12 2z" /></>)

export const TasksIcon = icon(<><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>)

export const WaterIcon = icon(<><path d="M12 2c0 0-7 8.5-7 13a7 7 0 0 0 14 0c0-4.5-7-13-7-13z" /></>)

export const RemindersIcon = icon(<><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>)

export const SubscriptionsIcon = icon(<><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></>)

export const BooksIcon = icon(<><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></>)

export const FlameIcon = icon(<><path d="M8.5 14.5A2.5 2.5 0 0 0 11 17h2a2.5 2.5 0 0 0 2.5-2.5c0-1.5-.5-2.5-2-4 .5 1.5-1 2-1 2s.5-3-2-5c0 2-1.5 3-1.5 4s.5 2 1.5 2c-1 0-2-1-2-3.5" /><path d="M12 22c-4 0-7-3.1-7-7C5 10 9 6 12 2c3 4 7 8 7 13 0 3.9-3 7-7 7z" /></>)

export const WaveIcon = icon(<><path d="M2 12c1.5-3 3-4.5 4.5-4.5S9 9 10.5 9s3-1.5 4.5-1.5S18 9 19.5 9 21 7.5 22 7.5" /><path d="M2 17c1.5-3 3-4.5 4.5-4.5S9 14 10.5 14s3-1.5 4.5-1.5S18 14 19.5 14 21 12.5 22 12.5" /></>)
