@import "tailwindcss" source(none);
@source "../src";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-steel: var(--steel);
  --color-rust: var(--rust);
  --color-warning: var(--warning);
  --color-success: var(--success);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);
  --font-display: "Oswald", "Inter", sans-serif;
  --font-sans: "Inter", system-ui, sans-serif;
}

:root {
  --radius: 0.6rem;
  /* Corporate escuro — azul confiança (antony) */
  --background: oklch(0.18 0.04 260);
  --foreground: oklch(0.97 0.01 240);
  --card: oklch(0.23 0.045 260);
  --card-foreground: oklch(0.97 0.01 240);
  --popover: oklch(0.23 0.045 260);
  --popover-foreground: oklch(0.97 0.01 240);
  --primary: oklch(0.68 0.14 245); /* azul sinal */
  --primary-foreground: oklch(0.14 0.03 260);
  --secondary: oklch(0.3 0.04 260);
  --secondary-foreground: oklch(0.97 0.01 240);
  --muted: oklch(0.27 0.035 260);
  --muted-foreground: oklch(0.75 0.02 250);
  --accent: oklch(0.6 0.11 235); /* aço polido */
  --accent-foreground: oklch(0.14 0.03 260);
  --destructive: oklch(0.62 0.2 25);
  --destructive-foreground: oklch(0.98 0.005 90);
  --border: oklch(0.35 0.04 258);
  --input: oklch(0.27 0.035 260);
  --ring: oklch(0.68 0.14 245);
  --steel: oklch(0.6 0.05 235);
  --rust: oklch(0.55 0.15 40);
  --warning: oklch(0.82 0.16 85);
  --success: oklch(0.7 0.15 155);
  --sidebar: oklch(0.2 0.04 260);
  --sidebar-foreground: oklch(0.97 0.01 240);
  --sidebar-primary: oklch(0.68 0.14 245);
  --sidebar-primary-foreground: oklch(0.14 0.03 260);
  --sidebar-accent: oklch(0.27 0.035 260);
  --sidebar-accent-foreground: oklch(0.97 0.01 240);
  --sidebar-border: oklch(0.35 0.04 258);
  --sidebar-ring: oklch(0.68 0.14 245);
}

.dark {
  --background: oklch(0.18 0.04 260);
  --foreground: oklch(0.97 0.01 240);
}

@layer base {
  * {
    border-color: var(--color-border);
  }
  body {
    background-color: var(--color-background);
    color: var(--color-foreground);
    font-family: var(--font-sans);
    background-image:
      radial-gradient(circle at 15% -10%, oklch(0.32 0.11 250 / 0.35), transparent 55%),
      radial-gradient(circle at 90% 100%, oklch(0.28 0.08 235 / 0.28), transparent 55%),
      linear-gradient(180deg, oklch(0.17 0.04 260), oklch(0.19 0.045 260));
    background-attachment: fixed;
  }
  h1, h2, h3, h4 {
    font-family: var(--font-display);
    letter-spacing: 0.01em;
  }
  :focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
    border-radius: 6px;
  }
}

@utility metal-plate {
  background:
    linear-gradient(180deg, oklch(0.27 0.045 260), oklch(0.22 0.04 260));
  border: 1px solid var(--color-border);
  box-shadow:
    inset 0 1px 0 oklch(1 0 0 / 0.05),
    0 1px 0 oklch(0 0 0 / 0.4),
    0 10px 30px -18px oklch(0.1 0.05 250 / 0.6);
  border-radius: var(--radius);
}

@utility rivets {
  position: relative;
}
@utility rivet-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: radial-gradient(circle at 30% 30%, oklch(0.75 0.02 250), oklch(0.32 0.02 250));
  box-shadow: inset 0 0 0 1px oklch(0 0 0 / 0.5);
}

/* antony — gradiente principal (mantém nome antigo por compat.) */
@utility text-gradient-orange {
  background: linear-gradient(90deg, oklch(0.82 0.12 240), oklch(0.62 0.16 250));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

@utility text-gradient-brand {
  background: linear-gradient(90deg, oklch(0.85 0.11 235), oklch(0.6 0.16 250));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

@utility panel-glow {
  box-shadow:
    0 0 0 1px oklch(0.68 0.14 245 / 0.25),
    0 20px 40px -20px oklch(0.4 0.15 245 / 0.4);
}
