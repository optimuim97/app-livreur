// src/composables/useSignature.ts
import { ref, onMounted, onUnmounted } from 'vue'

export function useSignature(canvasRef: ReturnType<typeof ref<HTMLCanvasElement | null>>) {
  const isEmpty   = ref(true)
  const isDrawing = ref(false)
  let ctx: CanvasRenderingContext2D | null = null

  const initCanvas = () => {
    const canvas = canvasRef.value
    if (!canvas) return
    ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.strokeStyle = '#1a1a2e'
    ctx.lineWidth   = 2.5
    ctx.lineCap     = 'round'
    ctx.lineJoin    = 'round'
    // Clear
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  const getPos = (e: MouseEvent | TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width  / rect.width
    const scaleY = canvas.height / rect.height
    if ('touches' in e) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top)  * scaleY,
      }
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top)  * scaleY,
    }
  }

  const startDrawing = (e: MouseEvent | TouchEvent) => {
    e.preventDefault()
    const canvas = canvasRef.value
    if (!canvas || !ctx) return
    isDrawing.value = true
    isEmpty.value   = false
    const pos = getPos(e, canvas)
    ctx.beginPath()
    ctx.moveTo(pos.x, pos.y)
  }

  const draw = (e: MouseEvent | TouchEvent) => {
    e.preventDefault()
    if (!isDrawing.value || !ctx || !canvasRef.value) return
    const pos = getPos(e, canvasRef.value)
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
  }

  const stopDrawing = () => { isDrawing.value = false }

  const clear = () => {
    const canvas = canvasRef.value
    if (!canvas || !ctx) return
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    isEmpty.value = true
  }

  const toBase64 = (): string | null => {
    return canvasRef.value?.toDataURL('image/png') ?? null
  }

  onMounted(() => {
    initCanvas()
    const canvas = canvasRef.value
    if (!canvas) return
    canvas.addEventListener('mousedown',  startDrawing, { passive: false })
    canvas.addEventListener('mousemove',  draw,         { passive: false })
    canvas.addEventListener('mouseup',    stopDrawing)
    canvas.addEventListener('mouseleave', stopDrawing)
    canvas.addEventListener('touchstart', startDrawing, { passive: false })
    canvas.addEventListener('touchmove',  draw,         { passive: false })
    canvas.addEventListener('touchend',   stopDrawing)
  })

  onUnmounted(() => {
    const canvas = canvasRef.value
    if (!canvas) return
    canvas.removeEventListener('mousedown',  startDrawing)
    canvas.removeEventListener('mousemove',  draw)
    canvas.removeEventListener('mouseup',    stopDrawing)
    canvas.removeEventListener('mouseleave', stopDrawing)
    canvas.removeEventListener('touchstart', startDrawing)
    canvas.removeEventListener('touchmove',  draw)
    canvas.removeEventListener('touchend',   stopDrawing)
  })

  return { isEmpty, clear, toBase64, initCanvas }
}
