import type { Cents } from '../types'

/** CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF), usado no BR Code do PIX. */
export function crc16(payload: string): string {
  let crc = 0xffff
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1
      crc &= 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

const tlv = (id: string, value: string) => `${id}${String(value.length).padStart(2, '0')}${value}`

const ascii = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export interface PixOptions {
  key?: string
  merchantName?: string
  city?: string
  txid: string
}

/**
 * Gera um código PIX "copia e cola" no formato EMV/BR Code.
 * A chave é fictícia: o código serve apenas para demonstração.
 */
export function generatePixPayload(amount: Cents, { key = 'pix@sabia.example', merchantName = 'Sabia Supermercados', city = 'Cotia', txid }: PixOptions): string {
  const account = tlv('00', 'br.gov.bcb.pix') + tlv('01', key)
  const cleanTxid = ascii(txid).replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***'
  const body =
    tlv('00', '01') +
    tlv('26', account) +
    tlv('52', '0000') +
    tlv('53', '986') +
    tlv('54', (amount / 100).toFixed(2)) +
    tlv('58', 'BR') +
    tlv('59', ascii(merchantName).slice(0, 25)) +
    tlv('60', ascii(city).slice(0, 15)) +
    tlv('62', tlv('05', cleanTxid)) +
    '6304'
  return body + crc16(body)
}

/** Hash simples (FNV-1a) para gerar o padrão visual do QR ilustrativo. */
function hash(str: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/**
 * Gera uma matriz "estilo QR Code" determinística a partir do payload.
 * Não é um QR Code real: é apenas uma representação visual para a demonstração.
 */
export function mockQrMatrix(payload: string, size = 29): boolean[][] {
  let seed = hash(payload)
  const next = () => {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    seed >>>= 0
    return seed
  }
  const matrix = Array.from({ length: size }, () => Array.from({ length: size }, () => next() % 2 === 0))
  const finder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r
        const cc = c0 + c
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue
        const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6
        const ring = inside && (r === 0 || r === 6 || c === 0 || c === 6)
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4
        matrix[rr][cc] = ring || core
      }
    }
  }
  finder(0, 0)
  finder(0, size - 7)
  finder(size - 7, 0)
  return matrix
}
