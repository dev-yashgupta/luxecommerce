---
name: LuxeCommerce
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f4'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1a1c1c'
  on-surface-variant: '#5b4042'
  inverse-surface: '#2f3131'
  inverse-on-surface: '#f0f1f1'
  outline: '#8f6f72'
  outline-variant: '#e3bdc0'
  surface-tint: '#bd0043'
  primary: '#b90041'
  on-primary: '#ffffff'
  primary-container: '#df2457'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb2ba'
  secondary: '#5a5d73'
  on-secondary: '#ffffff'
  secondary-container: '#dbdef8'
  on-secondary-container: '#5e6177'
  tertiary: '#575c67'
  on-tertiary: '#ffffff'
  tertiary-container: '#707580'
  on-tertiary-container: '#fefcff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffd9dc'
  primary-fixed-dim: '#ffb2ba'
  on-primary-fixed: '#400011'
  on-primary-fixed-variant: '#910031'
  secondary-fixed: '#dee1fa'
  secondary-fixed-dim: '#c2c5de'
  on-secondary-fixed: '#161b2d'
  on-secondary-fixed-variant: '#42465a'
  tertiary-fixed: '#dee2ef'
  tertiary-fixed-dim: '#c2c6d3'
  on-tertiary-fixed: '#171c25'
  on-tertiary-fixed-variant: '#424751'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
typography:
  h1:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  h2:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  h3:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-bold:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 8px
  sm: 16px
  md: 24px
  lg: 40px
  xl: 64px
  gutter: 20px
  margin: 40px
---

## Brand & Style

This design system is built for a high-energy, trend-forward fashion ecosystem. It balances editorial sophistication with conversion-driven utility. The brand personality is vibrant, confident, and meticulously organized, catering to a style-conscious audience that expects a seamless transition from inspiration to purchase.

The visual style follows a **Modern Minimalism** approach. It leverages heavy whitespace to allow high-fidelity product photography to remain the focal point. While the layout is strictly grid-bound and professional, the strategic use of high-contrast brand accents provides a youthful, energetic pulse that differentiates the experience from traditional luxury boutiques.

## Colors

The color palette is anchored by a high-visibility primary accent, designed to drive action and highlight brand presence.

- **Primary (#FF3F6C):** A signature pink-red used exclusively for primary CTAs, active states, and brand-heavy UI elements.
- **Secondary (#282C3F):** A deep, saturated navy-grey used for primary typography and structural navigation elements to provide high contrast against white backgrounds.
- **Tertiary (#696E79):** A muted slate grey utilized for secondary information, breadcrumbs, and metadata.
- **Neutral/Background:** The interface relies on a clean white surface (#FFFFFF) for product containers, with a very subtle off-white (#FAFBFC) used for page-level backgrounds to define content sections without introducing heavy visual weight.

## Typography

This design system uses **Plus Jakarta Sans** across all levels to maintain a contemporary, geometric, and highly readable aesthetic. 

Headlines utilize bold weights and tighter letter-spacing to create a sense of editorial authority. Body text is optimized for legibility in a shopping context, favoring a medium-grey tone for long-form descriptions to reduce eye strain. Labels and utility text (like "Sold Out" or "New Arrival") use uppercase styling and increased letter-spacing to distinguish them from standard body copy.

## Layout & Spacing

The layout is built on a **12-column fluid grid** for desktop and a **2-column grid** for mobile. The system uses a strict 4px base unit to ensure consistent vertical rhythm.

Product listings should follow a dense but clear grid, typically displaying 4 to 5 items per row on desktop to maximize content density. Margins are generous (40px+) on the outer edges of the viewport to frame the content, while gutters remain tight (20px) to keep related product information visually grouped.

## Elevation & Depth

Hierarchy is primarily achieved through **low-contrast outlines** and **tonal layers** rather than heavy shadows. 

- **Flat Surfaces:** Most product cards and containers sit directly on the background with a 1px border (#EAEAEC).
- **Interactive Depth:** Only global navigation bars and floating action buttons (like "Add to Cart" on mobile) use a soft, ambient shadow (0px 4px 12px rgba(0,0,0,0.05)) to indicate they sit above the scrollable content.
- **Overlays:** Modals and dropdown menus use a semi-transparent dark overlay to dim the background, focusing the user's attention entirely on the active task.

## Shapes

The design system employs a **Soft** shape language. A standard 4px radius is applied to buttons, input fields, and product cards. This subtle rounding maintains the professional, "square" feel of high-end fashion layouts while softening the overall user experience.

Larger components, such as promotional banners or carousels, may remain sharp (0px) to align perfectly with the screen edges and grid lines, reinforcing the architectural nature of the layout.

## Components

### Buttons
- **Primary:** Solid #FF3F6C background with white text. High-contrast, rectangular with a 4px corner radius.
- **Secondary:** Outlined with a 1px #D4D5D9 border and #282C3F text. Used for secondary actions like "Wishlist."

### Input Fields
- Subtle 1px borders in #D4D5D9. Labels are placed above the field in `label-bold` style. Focus states use a 1px #282C3F border.

### Product Cards
- Image-heavy with a fixed aspect ratio (3:4).
- Text info (Brand, Name, Price) is left-aligned directly below the image without a containing box to maximize whitespace.

### Chips & Badges
- Used for sizes and filters. Unselected states use a light grey border; selected states use the #282C3F navy background with white text.

### Navigation
- Top-mounted persistent bar. Categorization uses bold, uppercase navigation links. Icons (Search, Profile, Bag) are thin-stroke (1.5px) and rendered in #282C3F.