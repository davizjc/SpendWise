"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

const COLORS = {
  green: "#2E7D5B",
  gold: "#E9C46A",
  amber: "#C99A3A",
  clay: "#B0613A",
}

interface Props {
  value: number // 0–100
  color?: keyof typeof COLORS
  height?: number
  trackColor?: string
  className?: string
}

export default function ProgressBar({ value, color = "green", height = 7, trackColor = "rgba(28,43,34,.1)", className }: Props) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setWidth(Math.min(value, 100)))
    return () => cancelAnimationFrame(frame)
  }, [value])

  return (
    <div
      className={cn("rounded-full overflow-hidden", className)}
      style={{ height, backgroundColor: trackColor }}
    >
      <div
        className="h-full rounded-full bar-grow"
        style={{ width: `${width}%`, backgroundColor: COLORS[color] }}
      />
    </div>
  )
}
