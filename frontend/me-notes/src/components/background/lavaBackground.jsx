import './lavaBackground.css'

export default function LavaBackground() {
  return (
    <div className="wave-backdrop" aria-hidden="true">
      <svg className="wave-art" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="wave-glow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a5f3fc" />
            <stop offset="0.5" stopColor="#67e8f9" />
            <stop offset="1" stopColor="#c4b5fd" />
          </linearGradient>
        </defs>
        {Array.from({ length: 19 }, (_, index) => {
          const y = 250 + index * 22
          const lift = index * 1.8
          return (
            <path
              key={index}
              className="wave-line"
              style={{ '--wave-delay': `${index * -0.22}s` }}
              d={`M -100 ${y} C 180 ${y - 150 - lift}, 340 ${y + 150 + lift}, 650 ${y} S 1120 ${y - 150 - lift}, 1540 ${y + 20}`}
            />
          )
        })}
      </svg>
    </div>
  )
}
