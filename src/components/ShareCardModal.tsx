import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import { X, Download, Copy, Check } from "lucide-react"
import type { PlantType, Rarity } from "@/types"
import { RARITY_COLORS, RARITY_NAMES, RARITY_GRADIENTS } from "@/types"

interface ShareCardModalProps {
  plantType: PlantType
  rarity: Rarity
  displayName: string
  onClose: () => void
}

const PLANT_COLORS: Record<PlantType, { main: string; dark: string; light: string; accent: string }> = {
  succulent: { main: "#5B8C5A", dark: "#3D6B3D", light: "#7FB069", accent: "#A8D5A2" },
  fern: { main: "#2E8B57", dark: "#1B5E3A", light: "#4CAF7D", accent: "#66BB6A" },
  flower: { main: "#4A7C59", dark: "#2D5A3A", light: "#6B9E7A", accent: "#FF6B8A" },
  herb: { main: "#6B8E4E", dark: "#4A6B33", light: "#8FB06A", accent: "#C5E1A5" },
  cactus: { main: "#2D7D46", dark: "#1B5E2E", light: "#4CAF50", accent: "#FF8A65" },
  tree: { main: "#3E7B27", dark: "#2A5C1A", light: "#5FA33E", accent: "#8BC34A" },
  vine: { main: "#4CAF50", dark: "#2E7D32", light: "#66BB6A", accent: "#A5D6A7" },
  mushroom: { main: "#8D6E63", dark: "#5D4037", light: "#A1887F", accent: "#E91E63" },
  lotus: { main: "#66BB6A", dark: "#388E3C", light: "#81C784", accent: "#F48FB1" },
  crystal: { main: "#7E57C2", dark: "#5E35B1", light: "#9575CD", accent: "#E1BEE7" },
}

function getBloomingPixels(type: PlantType) {
  const colors = PLANT_COLORS[type]
  const bloom = colors.accent
  return [
    { color: bloom, x: 1, y: 0 },
    { color: bloom, x: 3, y: 0 },
    { color: bloom, x: 5, y: 0 },
    { color: bloom, x: 0, y: 1 },
    { color: colors.light, x: 1, y: 1 },
    { color: colors.light, x: 2, y: 1 },
    { color: bloom, x: 3, y: 1 },
    { color: colors.light, x: 4, y: 1 },
    { color: colors.light, x: 5, y: 1 },
    { color: bloom, x: 6, y: 1 },
    { color: colors.light, x: 0, y: 2 },
    { color: colors.main, x: 1, y: 2 },
    { color: colors.main, x: 2, y: 2 },
    { color: colors.main, x: 3, y: 2 },
    { color: colors.main, x: 4, y: 2 },
    { color: colors.main, x: 5, y: 2 },
    { color: colors.light, x: 6, y: 2 },
    { color: bloom, x: 7, y: 2 },
    { color: colors.main, x: 1, y: 3 },
    { color: colors.main, x: 2, y: 3 },
    { color: colors.main, x: 3, y: 3 },
    { color: colors.main, x: 4, y: 3 },
    { color: colors.main, x: 5, y: 3 },
    { color: colors.main, x: 6, y: 3 },
    { color: colors.dark, x: 3, y: 4 },
    { color: colors.dark, x: 4, y: 4 },
    { color: colors.dark, x: 3, y: 5 },
    { color: colors.dark, x: 4, y: 5 },
    { color: colors.dark, x: 3, y: 6 },
    { color: colors.dark, x: 4, y: 6 },
    { color: bloom, x: 2, y: 4 },
    { color: bloom, x: 5, y: 4 },
  ]
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

export default function ShareCardModal({ plantType, rarity, displayName, onClose }: ShareCardModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [copied, setCopied] = useState(false)
  const [imageUrl, setImageUrl] = useState<string>("")

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const size = 800
    canvas.width = size
    canvas.height = size

    const gradient = ctx.createLinearGradient(0, 0, size, size)
    gradient.addColorStop(0, RARITY_GRADIENTS[rarity].start)
    gradient.addColorStop(1, RARITY_GRADIENTS[rarity].end)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)

    ctx.globalAlpha = 0.08
    ctx.fillStyle = "#FFFFFF"
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * size
      const y = Math.random() * size
      const r = Math.random() * 30 + 10
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    const cardX = 60
    const cardY = 60
    const cardW = size - 120
    const cardH = size - 120
    ctx.save()
    ctx.shadowColor = "rgba(0, 0, 0, 0.15)"
    ctx.shadowBlur = 30
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 10
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32)
    ctx.fillStyle = "#FFFBF5"
    ctx.fill()
    ctx.restore()

    const pixelStartX = cardX + cardW / 2 - 128
    const pixelStartY = cardY + 100
    const pixelSize = 32

    const pixels = getBloomingPixels(plantType)
    pixels.forEach((p) => {
      ctx.fillStyle = p.color
      ctx.fillRect(pixelStartX + p.x * pixelSize, pixelStartY + p.y * pixelSize, pixelSize, pixelSize)
    })

    const potX = cardX + cardW / 2 - 96
    const potY = pixelStartY + 8 * pixelSize + 10
    ctx.fillStyle = "#B87333"
    drawRoundedRect(ctx, potX, potY, 192, 60, 8)
    ctx.fill()
    ctx.fillStyle = "#8B5A2B"
    ctx.fillRect(potX, potY, 192, 14)
    ctx.fillStyle = "#5D3A1A"
    drawRoundedRect(ctx, potX + 12, potY + 20, 168, 30, 4)
    ctx.fill()

    ctx.textAlign = "center"
    ctx.fillStyle = "#2D3748"
    ctx.font = "bold 48px 'ZCOOL QingKe HuangYou', 'Noto Sans SC', sans-serif"
    ctx.fillText(displayName, cardX + cardW / 2, potY + 140)

    const rarityText = RARITY_NAMES[rarity]
    const rarityColor = RARITY_COLORS[rarity]
    ctx.font = "bold 28px 'ZCOOL QingKe HuangYou', 'Noto Sans SC', sans-serif"
    const textMetrics = ctx.measureText(rarityText)
    const tagPaddingX = 28
    const tagPaddingY = 12
    const tagW = textMetrics.width + tagPaddingX * 2
    const tagH = 52
    const tagX = cardX + cardW / 2 - tagW / 2
    const tagY = potY + 170

    ctx.save()
    ctx.shadowColor = "rgba(0, 0, 0, 0.1)"
    ctx.shadowBlur = 8
    drawRoundedRect(ctx, tagX, tagY, tagW, tagH, 26)
    ctx.fillStyle = rarityColor
    ctx.fill()
    ctx.restore()

    ctx.fillStyle = "#FFFFFF"
    ctx.textBaseline = "middle"
    ctx.fillText(rarityText, cardX + cardW / 2, tagY + tagH / 2)

    ctx.fillStyle = "#718096"
    ctx.font = "22px 'Noto Sans SC', sans-serif"
    ctx.textBaseline = "alphabetic"
    ctx.fillText("🌿 像素温室 · 植物图鉴", cardX + cardW / 2, cardY + cardH - 40)

    setImageUrl(canvas.toDataURL("image/png"))
  }, [plantType, rarity, displayName])

  const handleSave = () => {
    if (!imageUrl) return
    const link = document.createElement("a")
    link.download = `${displayName}-${RARITY_NAMES[rarity]}.png`
    link.href = imageUrl
    link.click()
  }

  const handleCopy = async () => {
    if (!imageUrl) return
    try {
      const blob = await (await fetch(imageUrl)).blob()
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ])
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const textarea = document.createElement("textarea")
      textarea.value = imageUrl
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand("copy")
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-sm rounded-2xl p-5"
        style={{ backgroundColor: "#FFFBF5" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3
            className="text-xl"
            style={{ fontFamily: "'ZCOOL QingKe HuangYou', cursive", color: "#4A7C59" }}
          >
            ✨ 分享卡片
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-stone-200 transition-colors">
            <X size={18} className="text-stone-500" />
          </button>
        </div>

        <div className="rounded-xl overflow-hidden mb-4 border-2 border-stone-200">
          <canvas ref={canvasRef} className="w-full h-auto block" style={{ aspectRatio: "1 / 1" }} />
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-white font-bold transition-all hover:opacity-90 active:scale-95"
            style={{ backgroundColor: "#4A7C59", fontFamily: "'ZCOOL QingKe HuangYou', cursive" }}
          >
            <Download size={18} />
            保存图片
          </button>
          <button
            onClick={handleCopy}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-white font-bold transition-all hover:opacity-90 active:scale-95"
            style={{
              backgroundColor: copied ? "#48BB78" : "#4A90D9",
              fontFamily: "'ZCOOL QingKe HuangYou', cursive",
            }}
          >
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? "已复制" : "复制图片"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
