## Packages
recharts | Dashboard analytics charts and data visualization
framer-motion | Page transitions and sleek UI animations
lucide-react | High quality icons
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility function to efficiently merge Tailwind CSS classes
@hookform/resolvers | React Hook Form Zod integration
react-hook-form | Form state management

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  sans: ["var(--font-sans)"],
  display: ["var(--font-display)"],
  mono: ["var(--font-mono)"],
}

The backend expects string values for 'amount' fields to avoid floating point precision issues with crypto, so forms should submit amounts as strings.
The app relies heavily on a dark-mode professional aesthetic.
