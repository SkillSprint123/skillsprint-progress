const paths = {
  check: 'M8 12l2.5 2.5L16 9m6 3a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  clock: 'M12 6v6h4m6 0a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  trend: 'm2 18 7-7 4 4 8-9m-6 0h6v6',
  book: 'M12 5c-3-2-6-2-10-1v16c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Zm0 0v16',
  arrow: 'M2 12h19m-8-8 8 8-8 8',
} as const

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d={paths[name]}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
