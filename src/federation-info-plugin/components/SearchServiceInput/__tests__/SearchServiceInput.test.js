import React from 'react'

import { render, screen, fireEvent } from '@testing-library/react'

import SearchServiceInput from '../SearchServiceInput'

const mockSetQuery = jest.fn()

describe('SearchServiceInput', () => {
  const setup = overrideProps =>
    render(
      <SearchServiceInput query="" setQuery={mockSetQuery} {...overrideProps} />
    )

  it('should set query value when user starts typing', () => {
    setup()
    const input = screen.getByPlaceholderText('Search Services...')

    fireEvent.input(input, { target: { value: 'a' } })
    expect(mockSetQuery).toHaveBeenCalledWith('a')
  })

  it('should clear input text when clicking clear button', () => {
    setup({ query: 'value' })

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))

    expect(mockSetQuery).toHaveBeenCalledWith('')
  })

  it('should not render clear button when query is empty', () => {
    setup({ query: '' })

    expect(
      screen.queryByRole('button', { name: 'Clear search' })
    ).not.toBeInTheDocument()
  })
})
