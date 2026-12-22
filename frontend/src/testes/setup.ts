import '@testing-library/jest-dom/vitest'

/** O jsdom não implementa rolagem visual; o mock mantém o foco no comportamento. */
Element.prototype.scrollIntoView = vi.fn()

/** Limpa o armazenamento entre testes para um caso não contaminar o seguinte. */
beforeEach(() => {
  window.localStorage.clear()
})
