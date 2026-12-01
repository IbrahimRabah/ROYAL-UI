import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/**
 * Points Aura's semantic design tokens at ROYAL IRON's own tokens (src/styles/_tokens.scss)
 * instead of redefining component-level CSS. Values are `var(--...)` references, not
 * literal colors — verified directly against the installed
 * node_modules/@primeuix/themes/dist/aura/base/index.mjs, which is where these semantic
 * paths (primary.*, text.*, content.*, formField.*, overlay.*.*, mask.background,
 * highlight.*) and `primitive.borderRadius.md` are actually defined and referenced from
 * (Aura's own component styles read them as `{primary.color}`, `{border.radius.md}`, etc.).
 *
 * The primary 50–950 scale IS defined (a navy ramp) because Aura's default is emerald and leaked green into
 * hover tints. The surface scale is left as Aura's slate, which already sits on the palette. Semantic leaves this
 * preset cares about (highlight, form fields, overlay panels) still point at real tokens.
 */
export const RoyalPreset = definePreset(Aura, {
  primitive: {
    borderRadius: {
      md: 'var(--r-md)',
    },
  },
  semantic: {
    typography: {
      fontFamily: 'var(--body)',
    },
    // Aura's default primary scale is emerald; PrimeNG reads primary.50–950 for tints such as outlined and
    // text button hovers, which showed green behind white text. A navy ramp around the brand colour (#1F2A4A
    // at 800) keeps every derived shade on the palette.
    primary: {
      50: '#f2f4f8',
      100: '#e1e6ef',
      200: '#c9d3e6',
      300: '#a3b1cc',
      400: '#7487ab',
      500: '#4b5f8a',
      600: '#34466f',
      700: '#2a3a5e',
      800: '#1f2a4a',
      900: '#172038',
      950: '#0f1526',
      color: 'var(--brand)',
      hoverColor: 'var(--brand-hover)',
      activeColor: 'var(--brand-hover)',
      contrastColor: 'var(--on-brand)',
    },
    text: {
      color: 'var(--text)',
      hoverColor: 'var(--text)',
      mutedColor: 'var(--text-muted)',
      hoverMutedColor: 'var(--text-muted)',
    },
    content: {
      background: 'var(--surface)',
      hoverBackground: 'var(--surface-alt)',
      borderColor: 'var(--border)',
      color: 'var(--text)',
      hoverColor: 'var(--text)',
    },
    formField: {
      background: 'var(--surface)',
      borderColor: 'var(--border)',
      hoverBorderColor: 'var(--brand)',
      color: 'var(--text)',
    },
    overlay: {
      select: {
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      },
      popover: {
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      },
      modal: {
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      },
    },
    mask: {
      background: 'var(--overlay)',
    },
    highlight: {
      background: 'var(--cream)',
      focusBackground: 'var(--cream)',
      color: 'var(--gold-dp)',
      focusColor: 'var(--gold-dp)',
    },
  },
});
