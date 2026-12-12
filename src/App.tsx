import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { CheckoutPage } from './pages/CheckoutPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ReceiptPage } from './pages/ReceiptPage'
import { SalesHistoryPage } from './pages/SalesHistoryPage'
import { PdvProvider } from './state/PdvContext'
import type { PdvState } from './state/pdvReducer'

export default function App({ initialState }: { initialState?: PdvState }) {
  return (
    <PdvProvider initial={initialState}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<CheckoutPage />} />
          <Route path="vendas" element={<SalesHistoryPage />} />
          <Route path="vendas/:id" element={<ReceiptPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </PdvProvider>
  )
}
