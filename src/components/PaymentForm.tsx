import { useState, type FormEvent } from 'react'
import type { Cents, Payment, PaymentMethod } from '../types'
import { centsToInput, formatBRL, parseBRL } from '../utils/money'
import { buildPayment, calculateChange, cashSuggestions, installmentOptions, newId, validatePayment } from '../utils/payment'
import { generatePixPayload } from '../utils/pix'
import { PixQrCode } from './PixQrCode'

interface Props {
  method: PaymentMethod
  remaining: Cents
  saleNumber: number
  onAdd: (payment: Payment) => void
}

/** Formulário de uma forma de pagamento. Recriado (via `key`) ao trocar a forma ou o restante. */
export function PaymentForm({ method, remaining, saleNumber, onAdd }: Props) {
  const [amountText, setAmountText] = useState(() => centsToInput(remaining))
  const [receivedText, setReceivedText] = useState('')
  const [installments, setInstallments] = useState(1)
  const [pixCode, setPixCode] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const amount = parseBRL(amountText)
  const received = method === 'dinheiro' ? (receivedText ? parseBRL(receivedText) : amount) : undefined
  const change = method === 'dinheiro' && amount !== null && received != null ? calculateChange(amount, received) : 0
  const options = amount && amount > 0 ? installmentOptions(amount) : []

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const draft = { method, amount, cashReceived: received, installments }
    const err = validatePayment(draft, remaining)
    if (err) {
      setError(err)
      return
    }
    if (method === 'pix' && !pixCode) {
      setPixCode(generatePixPayload(amount!, { txid: `VENDA${saleNumber}${newId('').slice(-4)}` }))
      setError(null)
      return
    }
    onAdd(buildPayment(draft, { pixCode: pixCode ?? undefined }))
  }

  const copy = async () => {
    if (!pixCode) return
    try {
      await navigator.clipboard?.writeText(pixCode)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const submitLabel =
    method === 'pix' ? (pixCode ? 'Confirmar recebimento do PIX' : 'Gerar QR Code PIX') : method === 'dinheiro' ? 'Lançar dinheiro' : 'Lançar cartão'

  return (
    <form className="form payment-form" onSubmit={submit} noValidate>
      <label className="field">
        <span>Valor nesta forma de pagamento</span>
        <input
          data-autofocus
          inputMode="decimal"
          value={amountText}
          onChange={(e) => {
            setAmountText(e.target.value)
            setPixCode(null)
          }}
          aria-invalid={!!error}
          disabled={!!pixCode}
        />
      </label>

      {method === 'dinheiro' && (
        <>
          <label className="field">
            <span>Valor recebido do cliente</span>
            <input inputMode="decimal" value={receivedText} placeholder={amount ? centsToInput(amount) : '0,00'} onChange={(e) => setReceivedText(e.target.value)} />
          </label>
          {amount !== null && amount > 0 && (
            <div className="chips" role="group" aria-label="Valores recebidos sugeridos">
              {cashSuggestions(amount).map((v) => (
                <button key={v} type="button" className="chip" onClick={() => setReceivedText(centsToInput(v))}>
                  {formatBRL(v)}
                </button>
              ))}
            </div>
          )}
          <p className="change-display" aria-live="polite">
            Troco: <strong data-testid="troco">{formatBRL(change)}</strong>
          </p>
        </>
      )}

      {method === 'credito' && (
        <label className="field">
          <span>Parcelamento</span>
          <select value={installments} onChange={(e) => setInstallments(Number(e.target.value))} disabled={options.length === 0}>
            {options.map((o) => (
              <option key={o.installments} value={o.installments}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      )}

      {method === 'debito' && <p className="muted small">Insira ou aproxime o cartão na maquininha e confirme após a aprovação.</p>}

      {method === 'pix' && pixCode && (
        <div className="pix-box">
          <PixQrCode payload={pixCode} />
          <div className="pix-info">
            <p>
              Valor: <strong>{formatBRL(amount ?? 0)}</strong>
            </p>
            <label className="field">
              <span>PIX copia e cola</span>
              <textarea readOnly rows={3} value={pixCode} />
            </label>
            <button type="button" className="btn btn-ghost" onClick={copy}>
              {copied ? 'Copiado!' : 'Copiar código'}
            </button>
            <p className="muted small">Código e QR Code ilustrativos, gerados localmente (chave fictícia).</p>
          </div>
        </div>
      )}

      {error && (
        <p className="error small" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="btn btn-primary">
        {submitLabel}
      </button>
    </form>
  )
}
