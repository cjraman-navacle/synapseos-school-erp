# Vuexy UI Style Guide & Knowledge Base

This guide serves as the source of truth for developing within the Vuexy React Next.js Admin Template. Adhere to these standards to ensure consistency, maintainability, and visual fidelity to the official demos.

## 1. Core Architecture & Folder Structure

We follow a strict separation between "Core" (Vendor/Template) and "Project" (User) code to facilitate future updates and maintain cleanliness.

### 🚫 `src/@core` (Read-Only)
**Status**: **DO NOT EDIT**
This directory contains the immutable core of the Vuexy template.
-   **`@core/theme`**: Base MUI theme configuration (palettes, typography, shadows).
-   **`@core/components`**: Reusable generic components (customizer, scroll-to-top, etc.).
-   **`@core/layouts`**: Logic for Vertical and Horizontal layouts (`VerticalLayout.tsx`, `HorizontalLayout.tsx`).
-   **`@core/styles`**: Core CSS and utility/helper styles.

### ✅ `src/components` (Custom/Overrides)
**Status**: **EDIT HERE**
Place all reusable components and project-specific layout overrides here.
-   **`src/components/layout`**: Contains the actual implementation of layout parts:
    -   `vertical/Navigation`: The sidebar navigation logic.
    -   `vertical/Navbar`: The top header bar.
    -   `vertical/VerticalMenu`: The menu items list.
    -   `vertical/Footer`: The footer component.
-   **`src/components/theme`**: Theme overrides and configuration.

### ✅ `src/app` (Pages)
**Status**: **EDIT HERE**
Next.js App Router structure.
-   **`[lang]/(dashboard)/(private)`**: The main authenticated dashboard area.
-   **`[lang]/(blank-layout-pages)`**: Pages without the main dashboard layout (e.g., Login, Register).

---

## 2. Technical Stack & Constraints

-   **Framework**: Next.js 15+ (App Router)
-   **UI Library**: MUI (Material-UI) v5+
-   **CSS Engine**: Emotion (MUI default) + Tailwind CSS (Utility classes)
-   **Typography**: Public Sans
-   **Icons**: Iconify (`tabler-*` sets preferred), Feather Icons, or Phosphor (via MUI/Iconify).

---

## 3. Theming & Styling

### Typography
**Font Family**: `Public Sans` (configured in `@core/theme/typography.ts`)

| Scale | Size (rem) | Weight | Line Height | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **H1** | 2.875 | 500 | 1.47 | Page main titles (large) |
| **H2** | 2.375 | 500 | 1.47 | Section headers |
| **H3** | 1.75 | 500 | 1.5 | Card titles (primary) |
| **H4** | 1.5 | 500 | 1.58 | Sub-section headers |
| **H5** | 1.125 | 500 | 1.55 | Highlights |
| **H6** | 0.9375 | 500 | 1.46 | Input labels, smaller headers |
| **Body1**| 0.9375 | 400 | 1.46 | Default body text |
| **Body2**| 0.8125 | 400 | 1.53 | Secondary text, hints |

### Color Palette
Defined in `@core/theme/colorSchemes.ts`. Access via `theme.palette`.

-   **Primary**: `#7367F0` (Violet)
-   **Secondary**: `#808390` (Grey)
-   **Success**: `#28C76F` (Green)
-   **Error**: `#FF4C51` (Red)
-   **Warning**: `#FF9F43` (Orange)
-   **Info**: `#00BAD1` (Cyan)
-   **Background (Light)**: `#F8F7FA` (Default), `#FFFFFF` (Paper)
-   **Background (Dark)**: `#25293C` (Default), `#2F3349` (Paper)

### Customizing the Theme
**Never** modify `@core/theme`. Instead, use **`src/components/theme/mergedTheme.ts`**.
```typescript
// src/components/theme/mergedTheme.ts
const userTheme = {
  palette: {
    primary: {
      main: '#MyCustomColor'
    }
  }
} as Theme
```

---

## 4. Layout & Navigation Implementation

### Dashboard Layout
The main layout is defined in `src/app/[lang]/(dashboard)/(private)/layout.tsx`.
It wraps content with `Providers`, `AuthGuard`, and the `LayoutWrapper`.

### Customizing the Sidebar/Menu
To change sidebar items, edit `src/components/layout/vertical/VerticalMenu.tsx`.
For logic regarding the navigation drawer, check `src/components/layout/vertical/Navigation.tsx`.

### Customizing the Navbar
Edit `src/components/layout/vertical/Navbar.tsx`. This typically contains the search bar, language switcher, notification dropdown, and user profile dropdown.

---

## 5. Development Guidelines (Pattern Matching)

To ensure code is indistinguishable from the official template:

1.  **Imports**: Use path aliases.
    -   `@core/*` for core utilities/components.
    -   `@components/*` for project components.
    -   `@/*` for `src/*`.
    -   `@assets/*` for static assets.

2.  **MUI Usage**:
    -   Always import components from `@mui/material`.
    -   Use `Grid` (Grid version 2 if available, or Grid v1) for layouts. Standard Vuexy uses `Grid`.
    -   Use `Card` > `CardHeader` > `CardContent` > `CardActions` structure for content blocks.

3.  **Styling**:
    -   Prefer MUI `sx` prop for one-off styles.
    -   Use `styled` from `@mui/material/styles` for complex reusable components.
    -   Use standard spacing units (`theme.spacing(1)` = 4px).

4.  **Icons**:
    -   Use class names for icons found in `src/assets/iconify-icons` or import from dedicated libraries if configured. The template often uses `<i className='tabler-...' />` for Iconify icons.

5.  **Data Fetching**:
    -   Use Server Components (RSC) where possible.
    -   For client-side interactivity, use `'use client'` at the top of the file.

### Example Page Structure
```tsx
'use client'

// MUI Imports
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

const MyPage = () => {
  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='My Page Title' />
          <CardContent>
            <p>Content goes here...</p>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )
}

export default MyPage
```
