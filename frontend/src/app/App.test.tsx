import { fireEvent, render, screen } from '@testing-library/react'
import App from './App'

describe('fluxo principal', () => {
  it('abre somente com saudação, data, botão Novo e rodapé', () => {
    render(<App />)

    expect(screen.getByRole('button', { name: /novo orçamento/i })).toBeInTheDocument()
    expect(screen.getAllByText(/Desenvolvido por/i).length).toBeGreaterThan(0)
    expect(screen.getByText('Pablo Silva')).toBeInTheDocument()
  })

  it('avança por cliente, motor e serviços até o resumo', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /novo orçamento/i }))
    fireEvent.change(screen.getByLabelText(/nome do cliente/i), {
      target: { value: 'Carlos Silva' },
    })
    fireEvent.click(screen.getByRole('button', { name: /continuar/i }))

    fireEvent.click(screen.getByRole('radio', { name: /fire 1\.4/i }))
    fireEvent.click(screen.getByRole('button', { name: /continuar/i }))

    fireEvent.click(screen.getByLabelText(/retificar cilindros/i))
    fireEvent.click(screen.getByLabelText('0,50 mm'))
    fireEvent.click(screen.getByLabelText(/retificar virabrequim/i))
    fireEvent.change(screen.getByLabelText(/medida do fixo/i), {
      target: { value: '0,25' },
    })
    fireEvent.change(screen.getByLabelText(/medida do móvel/i), {
      target: { value: '0,50' },
    })
    fireEvent.click(screen.getByRole('button', { name: /continuar/i }))

    expect(screen.getByRole('heading', { name: /confira o orçamento/i })).toBeInTheDocument()
    expect(screen.getAllByText('Carlos Silva')[0]).toBeInTheDocument()
    expect(screen.getAllByText(/medida: 0,50 mm/i)[0]).toBeInTheDocument()
    expect(screen.getAllByText(/fixo: 0,25/i)[0]).toBeInTheDocument()
  })
})
