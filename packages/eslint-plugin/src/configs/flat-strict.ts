/**
 * `flat/strict` preset — every rule at `error`, except the warn-only layout
 * advisories (no-raw-spacing, no-raw-type-size, no-heading-weight). ESLint 9+ flat config.
 */
import { rules } from '../rules'

const meta = { name: '@devalok/eslint-plugin-shilp-sutra' }

const config = {
  plugins: {
    'shilp-sutra': { meta, rules },
  },
  rules: {
    'shilp-sutra/no-deprecated-button-variant': 'error',
    'shilp-sutra/no-deprecated-surface-token': 'error',
    'shilp-sutra/no-renamed-surface-token': 'error',
    'shilp-sutra/no-subtle-text-on-sunken': 'error',
    'shilp-sutra/no-deprecated-shadow-token': 'error',
    'shilp-sutra/no-deprecated-chip': 'error',
    'shilp-sutra/no-tailwind-config-preset': 'error',
    'shilp-sutra/prefer-per-component-import': 'error',
    'shilp-sutra/use-toast-deprecated': 'error',
    'shilp-sutra/no-bg-gradient-to': 'error',
    'shilp-sutra/no-css-var-bracket': 'error',
    'shilp-sutra/no-iconbutton-children': 'error',
    'shilp-sutra/no-bare-shadow': 'error',
    'shilp-sutra/require-mutation-annotation': 'error',
    'shilp-sutra/require-progress-label': 'error',
    'shilp-sutra/toast-object-syntax': 'error',
    // Layout advisories stay at warn even here: never escalated to error.
    'shilp-sutra/no-raw-spacing': 'warn',
    'shilp-sutra/no-raw-type-size': 'warn',
    'shilp-sutra/no-heading-weight': 'warn',
  } as const,
}

export default config
