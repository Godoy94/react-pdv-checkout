import { useMemo } from 'react'
import { mockQrMatrix } from '../utils/pix'

/** Representação visual "estilo QR Code" (ilustrativa) do código PIX. */
export function PixQrCode({ payload, size = 180 }: { payload: string; size?: number }) {
  const matrix = useMemo(() => mockQrMatrix(payload), [payload])
  const n = matrix.length
  const quiet = 2
  const total = n + quiet * 2
  return (
    <svg
      className="pix-qr"
      width={size}
      height={size}
      viewBox={`0 0 ${total} ${total}`}
      role="img"
      aria-label="QR Code PIX ilustrativo"
      shapeRendering="crispEdges"
    >
      <rect width={total} height={total} fill="#fff" />
      {matrix.flatMap((row, r) =>
        row.map((on, c) => (on ? <rect key={`${r}-${c}`} x={c + quiet} y={r + quiet} width={1} height={1} fill="#111827" /> : null)),
      )}
    </svg>
  )
}
