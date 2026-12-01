// Learn more: https://github.com/testing-library/jest-dom
import "@testing-library/jest-dom";

// Mocks reutilizables de Next.js (ubicados en __mocks__/)
jest.mock("next/navigation");
jest.mock("next/image");
jest.mock("next/link");

// Mock window.matchMedia (configuración global del entorno de pruebas)
Object.defineProperty(globalThis, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock IntersectionObserver para Motion (Framer Motion)
globalThis.IntersectionObserver = class IntersectionObserver {
  private readonly callback: IntersectionObserverCallback;
  private readonly options?: IntersectionObserverInit;

  constructor(
    callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit
  ) {
    this.callback = callback;
    this.options = options;
  }

  disconnect() {
    // no-op
  }

  observe() {
    // no-op
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  unobserve() {
    // no-op
  }
} as unknown as typeof IntersectionObserver;

// Suprimir warnings y errores esperados en tests
const originalError = console.error;
const filteredError = (...args: unknown[]) => {
  const message = args
    .map((arg) => (typeof arg === "string" ? arg : String(arg)))
    .join(" ");

  // Suprimir warnings de React sobre <html>
  if (message.includes("In HTML, <html> cannot be a child of <div>")) {
    return;
  }
  // Suprimir advertencias de act(...) - son comunes con timers fake
  if (
    message.includes("not wrapped in act(...)") ||
    message.includes(
      "The current testing environment is not configured to support act(...)"
    )
  ) {
    return;
  }
  // Suprimir errores esperados de las pruebas de descarga
  if (message.includes("Error al descargar el archivo")) {
    return;
  }
  // Suprimir advertencias de atributos no booleanos (fill, priority)
  if (message.includes("Received `true` for a non-boolean attribute")) {
    return;
  }

  originalError.apply(console, args);
};
console.error = filteredError;

// Navegación con locale (next-intl) mapeada a los mocks de next/link y next/navigation
jest.mock("@/app/[locale]/i18n-navigation", () =>
  require("./__mocks__/i18n-navigation")
);
jest.mock("next-intl/routing", () => ({
  defineRouting: <T>(config: T) => config,
}));

// Tema (next-themes): tema claro fijo y provider passthrough
jest.mock("next-themes", () => ({
  useTheme: () => ({
    theme: "light",
    resolvedTheme: "light",
    setTheme: jest.fn(),
  }),
  ThemeProvider: ({ children }: { children: React.ReactNode }) => children,
}));

// AI SDK (ESM puro): sin red en tests; cada test define el retorno de useChat
jest.mock("@ai-sdk/react", () => ({
  useChat: jest.fn(),
}));
jest.mock("ai", () => ({
  DefaultChatTransport: jest.fn(),
}));

// react-markdown (ESM puro): devuelve el texto sin interpretar
jest.mock("react-markdown", () => ({
  __esModule: true,
  default: ({ children }: { children: string }) => children,
}));
jest.mock("remark-gfm", () => ({
  __esModule: true,
  default: () => {},
}));
