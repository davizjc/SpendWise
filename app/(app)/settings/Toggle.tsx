"use client"

import { useState } from "react"

export default function Toggle({ defaultOn = false }: { defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn)
  return (
    <button
      onClick={() => setOn((v) => !v)}
      role="switch"
      aria-checked={on}
      className="relative rounded-full transition-colors duration-200 flex-shrink-0"
      style={{ width: 44, height: 26, background: on ? "#1F4D38" : "#D8D2C4" }}
    >
      <span
        className="absolute top-[3px] rounded-full bg-white transition-all duration-200"
        style={{ width: 20, height: 20, left: on ? 21 : 3 }}
      />
    </button>
  )
}
