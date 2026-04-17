/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('@hot-updater/react-native', () => ({
  HotUpdater: {
    getBundleId: () => 'test-bundle-id',
    getCrashHistory: () => [],
    reload: jest.fn(),
    wrap: () => Component => Component,
  },
}));

import App from '../App';

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
