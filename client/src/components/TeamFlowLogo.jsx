export default function TeamFlowLogo({ className = "h-16 w-16" }) {
  return (
    <svg className={className} viewBox="0 0 220 220" role="img" aria-label="TeamFlow logo">
      <defs>
        <linearGradient id="teamflow-purple" x1="28" y1="190" x2="190" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4C1D95" />
          <stop offset="0.52" stopColor="#7C3AED" />
          <stop offset="1" stopColor="#A855F7" />
        </linearGradient>
      </defs>
      <circle cx="110" cy="110" r="102" fill="white" />
      <circle cx="110" cy="110" r="96" fill="none" stroke="url(#teamflow-purple)" strokeWidth="15" />
      <circle cx="110" cy="110" r="74" fill="white" stroke="url(#teamflow-purple)" strokeWidth="4" />
      <path
        id="logoTopArc"
        d="M48 108a62 62 0 0 1 124 0"
        fill="none"
      />
      <path
        id="logoBottomArc"
        d="M172 116a62 62 0 0 1-124 0"
        fill="none"
      />
      <text fill="white" fontSize="13" fontWeight="800" letterSpacing="1.6">
        <textPath href="#logoTopArc" startOffset="50%" textAnchor="middle">
          COLLABORATIVE PROJECT
        </textPath>
      </text>
      <text fill="white" fontSize="12" fontWeight="800" letterSpacing="1.4">
        <textPath href="#logoBottomArc" startOffset="50%" textAnchor="middle">
          FOCUSED TASK OWNERSHIP
        </textPath>
      </text>
      <path
        d="M105 55c5 25 13 36 34 42-21 6-31 19-36 48-6-29-17-42-41-48 24-6 36-17 43-42Z"
        fill="url(#teamflow-purple)"
      />
      <path
        d="M128 88l43-22-15 46-15-13-23 36h-20l28-45 2-2Z"
        fill="url(#teamflow-purple)"
        opacity="0.92"
      />
      <path d="M71 72c2 8 6 12 14 14-8 2-12 6-14 15-2-9-6-13-15-15 9-2 13-6 15-14Z" fill="#6D28D9" />
      <path d="M82 132c2 8 6 12 14 14-8 2-12 6-14 15-2-9-6-13-15-15 9-2 13-6 15-14Z" fill="#6D28D9" />
      <path d="M112 160c3 12 9 18 22 21-13 3-19 9-22 22-3-13-9-19-22-22 13-3 19-9 22-21Z" fill="#7C3AED" />
      <text x="110" y="139" textAnchor="middle" fill="#5B21B6" fontSize="25" fontWeight="900" letterSpacing="-1">
        TEAMFLOW
      </text>
      <text x="110" y="158" textAnchor="middle" fill="#5B21B6" fontSize="12" fontWeight="900" letterSpacing="1.2">
        TASK MANAGER
      </text>
    </svg>
  );
}
