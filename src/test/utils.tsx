import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import type { PdvState } from '../state/pdvReducer'

export function renderApp(route = '/', initialState?: PdvState) {
  const user = userEvent.setup()
  const utils = render(
    <MemoryRouter initialEntries={[route]}>
      <App initialState={initialState} />
    </MemoryRouter>,
  )
  return { user, ...utils }
}
