import React from 'react'
import { createGraphiQLFetcher } from '@graphiql/toolkit'
import { render, screen } from '@testing-library/react'
import App from './App'
jest.mock('@graphiql/toolkit')

//TODO: Write some more visual tests
test('Render the Graphiql component', async () => {
  createGraphiQLFetcher.mockReturnValue(() => {})
  render(<App />)

  expect(await screen.findByTestId('graphiql-container')).toBeInTheDocument()
  expect(screen.getByTestId('plugin-icon')).toBeInTheDocument()
  expect(createGraphiQLFetcher).toHaveBeenCalledWith({
    url: 'http://localhost:3001/graphql'
  })
})
