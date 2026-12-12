import { crc16, generatePixPayload, mockQrMatrix } from './pix'

describe('PIX', () => {
  it('calcula CRC16-CCITT conhecido', () => {
    expect(crc16('123456789')).toBe('29B1')
  })

  it('gera payload EMV com valor, moeda e CRC válido', () => {
    const payload = generatePixPayload(4370, { txid: 'VENDA-000123' })
    expect(payload.startsWith('000201')).toBe(true)
    expect(payload).toContain('br.gov.bcb.pix')
    expect(payload).toContain('530398654' + '0543.70')
    expect(payload).toContain('VENDA000123')
    const body = payload.slice(0, -4)
    expect(body.endsWith('6304')).toBe(true)
    expect(payload.slice(-4)).toBe(crc16(body))
  })

  it('gera matriz determinística com padrões de posicionamento', () => {
    const a = mockQrMatrix('abc')
    expect(a).toHaveLength(29)
    expect(a).toEqual(mockQrMatrix('abc'))
    expect(a).not.toEqual(mockQrMatrix('abd'))
    // cantos com o "olho" do QR
    expect(a[0].slice(0, 7).every(Boolean)).toBe(true)
    expect(a[1][1]).toBe(false)
    expect(a[3][3]).toBe(true)
  })
})
