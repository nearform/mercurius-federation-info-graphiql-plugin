import path from 'path'

import rootPackage from './package.json'

import graphiqlPackage from '@graphiql/react/package.json'
import testingLibraryPackage from '@testing-library/react/package.json'

import semverIntersects from 'semver/ranges/intersects'
function versionIntersect(actual, expected) {
  if (semverIntersects(actual, expected)) {
    return {
      message: () =>
        `expected ${this.utils.printReceived(
          actual
        )} to not be compatible with version ${this.utils.printExpected(
          expected
        )}`,
      pass: true
    }
  } else {
    return {
      message: () =>
        `expected ${this.utils.printReceived(
          actual
        )} to be compatible with version ${this.utils.printExpected(expected)}`,
      pass: false
    }
  }
}
expect.extend({
  versionIntersect
})

describe('External dependencies version check', () => {
  it('react version in graphiql', () => {
    expect(rootPackage?.devDependencies?.react).versionIntersect(
      graphiqlPackage?.peerDependencies?.react
    )
  })

  it('react-dom version in graphiql', () => {
    expect(rootPackage?.devDependencies['react-dom']).versionIntersect(
      graphiqlPackage?.peerDependencies['react-dom']
    )
  })

  it('react version in @testing-library/react', () => {
    expect(rootPackage?.devDependencies['react']).versionIntersect(
      testingLibraryPackage?.peerDependencies['react']
    )
  })
})

describe('@graphiql/react integration', () => {
  // With two copies the plugin cannot read the GraphiQL context:
  // keep graphiql and @graphiql/react on matching versions.
  it('graphiql and the plugin share one copy of @graphiql/react', () => {
    const fromPlugin = require.resolve('@graphiql/react/package.json')
    const fromGraphiql = require.resolve('@graphiql/react/package.json', {
      paths: [path.dirname(require.resolve('graphiql/package.json'))]
    })
    expect(fromGraphiql).toBe(fromPlugin)
  })
})
