const MOITIE = (
  <>
    <path fill="var(--a)" d="M50 27 40 30 23 3 18 35 8 53l8-1-4 13 10-3 3 13 10 2 6 14 9 6z" />
    <path fill="var(--b)" d="M37 31 25 12l-3 22zM50 34l-7 5-3 13-15-9 5 8-8 0 9 8 9 4-2 11 5 12 7 5z" />
    <path fill="var(--a)" d="M50 50l-5 12-3 13 8 3z" />
    <path fill="var(--e)" d="M25 46l16 9-3 5-9-4z" />
    <path fill="var(--e)" d="M50 79l-8-3 3 7 5 3z" />
  </>
)

export const Loup = () => (
  <svg className="loup" viewBox="0 0 100 100" aria-hidden="true">
    {MOITIE}
    <g transform="matrix(-1 0 0 1 100 0)">{MOITIE}</g>
  </svg>
)

export const Filet = () => (
  <svg className="filet" viewBox="0 0 200 20" aria-hidden="true">
    <path d="M4 10h70M126 10h70M100 3l7 7-7 7-7-7zM82 10c0-7 8-7 8 0s-8 7-8 0zM118 10c0-7-8-7-8 0s8 7 8 0zM4 10l8-5M4 10l8 5M196 10l-8-5M196 10l-8 5" />
  </svg>
)
