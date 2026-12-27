import { test, expect, type Page } from "@playwright/test";

// Screenshots for the README, taken from the real interface with a sample project. Run with:
//   README_SHOTS=1 npx playwright test tests/readme-shots.spec.ts
// They are written to docs/screenshots/. Skipped in normal test runs.
test.skip(!process.env.README_SHOTS, "README screenshots: set README_SHOTS=1");
test.use({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });

const PROJECT: Record<string, string> = {
  "src/App.tsx": `import { useEffect, useState } from "react";
import { fetchProducts, type Product } from "./api";
import { CartProvider, useCart } from "./cart";
import { ProductCard } from "./components/ProductCard";

// TODO: move the filters into their own component
export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const { items, total } = useCart();

  useEffect(() => {
    fetchProducts().then(setProducts);
  }, []);

  const visible = products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <CartProvider>
      <header className="shop-header">
        <h1>Northwind Shop</h1>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products" />
        <span className="cart-badge">{items.length} items · \${total.toFixed(2)}</span>
      </header>
      <main className="grid">
        {visible.map(product => <ProductCard key={product.id} product={product} />)}
      </main>
    </CartProvider>
  );
}
`,
  "src/api.ts": `export type Product = { id: string; name: string; price: number; stock: number; tags: string[] };
export type Page<T> = { items: T[]; next?: string };

const BASE = "https://api.northwind.dev/v2";
const cache = new Map<string, { at: number; data: unknown }>();

/** GET with a small in-memory cache, so the product grid doesn't refetch on every keystroke. */
async function get<T>(path: string, maxAgeMs = 30_000): Promise<T> {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < maxAgeMs) return hit.data as T;
  const response = await fetch(\`\${BASE}\${path}\`, { headers: { Accept: "application/json" } });
  // FIXME: retry on 503 before giving up
  if (!response.ok) throw new Error(\`\${path} failed: \${response.status}\`);
  const data = (await response.json()) as T;
  cache.set(path, { at: Date.now(), data });
  return data;
}

export async function fetchProducts(query = ""): Promise<Product[]> {
  const page = await get<Page<Product>>(\`/products?q=\${encodeURIComponent(query)}\`);
  return page.items.filter(product => product.stock > 0);
}

export const priceLabel = (product: Product, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(product.price);

// TODO: move tags into a shared enum once the API ships v3
export const isOnSale = (product: Product) => product.tags.includes("sale");
`,
  "src/cart.ts": `import { createContext, useContext } from "react";
import type { Product } from "./api";

export type CartItem = Product & { quantity: number };
export const CartContext = createContext<{ items: CartItem[]; total: number }>({ items: [], total: 0 });

export const useCart = () => useContext(CartContext);
export const totalOf = (items: CartItem[]) => items.reduce((sum, item) => sum + item.price * item.quantity, 0);
// HACK: rounding to cents until the API sends integers
export const roundCents = (value: number) => Math.round(value * 100) / 100;
`,
  "src/components/ProductCard.tsx": `import type { Product } from "../api";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="card">
      <img src={product.image} alt={product.name} />
      <h2>{product.name}</h2>
      <p>\${product.price.toFixed(2)}</p>
    </article>
  );
}
`,
  "README.md": `# Northwind Shop

A small React storefront used to try **Veyra Studio**.

## Run it

\`\`\`bash
npm install
npm run dev
\`\`\`

## What's inside

- Product grid with live search
- A cart with totals in cents
- Typed API client in \`src/api.ts\`

| Script | What it does |
|---|---|
| \`npm run dev\` | Starts Vite on port 5173 |
| \`npm test\` | Runs the unit tests |
`,
  "package.json": `{\n  "name": "northwind-shop",\n  "private": true,\n  "scripts": { "dev": "vite", "build": "vite build", "test": "vitest" },\n  "dependencies": { "react": "^19.0.0", "react-dom": "^19.0.0" }\n}\n`,
};

async function mock(page: Page) {
  await page.addInitScript((files: Record<string, string>) => {
    localStorage.setItem("veyra.recentProjects", JSON.stringify([
      { path: "/work/northwind-shop", name: "northwind-shop", opened: Date.now() - 20 * 60_000 },
      { path: "/work/api-gateway", name: "api-gateway", opened: Date.now() - 5 * 3600_000 },
      { path: "/work/salesforce-lwc", name: "salesforce-lwc", opened: Date.now() - 2 * 86400_000 },
    ]));
    let root = "";
    Object.assign(window, { __TAURI_INTERNALS__: {
      transformCallback: () => 1, unregisterCallback: () => {},
      invoke: async (cmd: string, args: Record<string, any> = {}) => {
        if (cmd === "choose_folder" || cmd === "open_folder") { root = "/work/northwind-shop"; return root; }
        if (cmd === "list_directory") {
          const path = args.path || "";
          const names = Object.keys(files);
          const under = path ? names.filter(n => n.startsWith(path + "/")).map(n => n.slice(path.length + 1)) : names;
          const dirs = [...new Set(under.filter(n => n.includes("/")).map(n => n.split("/")[0]))];
          const prefix = path ? path + "/" : "";
          return [...dirs.map(d => ({ path: prefix + d, name: d, directory: true })), ...under.filter(n => !n.includes("/")).map(n => ({ path: prefix + n, name: n, directory: false }))];
        }
        if (cmd === "project_files") return Object.keys(files);
        if (cmd === "read_file") return files[args.path] ?? "";
        if (cmd === "git_status") return "## main...origin/main\n M src/App.tsx\n M src/cart.ts\n?? src/components/ProductCard.tsx\n";
        if (cmd === "plugin:event|listen") return 1;
        return null;
      },
    }, __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: () => {} } });
  }, PROJECT);
}

async function openProject(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Open a project", exact: false }).click();
  await expect(page.locator('.tree-row[title="README.md"]')).toBeVisible();
}
const shot = (page: Page, name: string) => page.screenshot({ path: `docs/screenshots/${name}.png` });

test("welcome page", async ({ page }) => {
  await mock(page);
  await page.goto("/");
  await expect(page.locator(".welcome-projects .welcome-project")).toHaveCount(3);
  await page.waitForTimeout(800);
  await shot(page, "welcome");
});

test("editor", async ({ page }) => {
  await mock(page);
  await openProject(page);
  await page.locator('.tree-row[title="src"]').click();
  await page.locator('.tree-row[title="src/components"]').click();
  await page.locator('.tree-row[title="src/App.tsx"]').click();
  await page.locator('.tree-row[title="src/api.ts"]').click();
  await expect(page.locator(".monaco-editor").first()).toBeVisible();
  await page.waitForTimeout(2500);
  await shot(page, "veyra-editor");
});

test("search everywhere", async ({ page }) => {
  await mock(page);
  await openProject(page);
  await page.locator('.tree-row[title="src"]').click();
  await page.locator('.tree-row[title="src/api.ts"]').click();
  await page.waitForTimeout(2500);
  await page.keyboard.press("Shift"); await page.keyboard.press("Shift");
  await page.getByRole("textbox", { name: "Search commands or files" }).fill("cart");
  await page.waitForTimeout(600);
  await shot(page, "search-everywhere");
});

test("markdown preview", async ({ page }) => {
  await mock(page);
  await openProject(page);
  await page.locator('.tree-row[title="README.md"]').click();
  await expect(page.locator(".monaco-editor").first()).toBeVisible();
  await page.waitForTimeout(600);
  await page.keyboard.press("Meta+Shift+v");
  await page.waitForTimeout(1200);
  await shot(page, "markdown-preview");
});
