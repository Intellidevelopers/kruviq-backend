import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  ImagePlus,
  Store,
  PartyPopper,
  Smartphone,
  Monitor,
  Copy,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Logo } from "@/components/brand";
import { Field } from "@/components/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/onboarding")({
  head: () => ({ meta: [{ title: "Set up your store — Storefront" }] }),
  component: OnboardingPage,
});

const STEPS = [
  { n: 1, t: "Business" },
  { n: 2, t: "Customize" },
  { n: 3, t: "First product" },
  { n: 4, t: "Preview" },
  { n: 5, t: "Launch" },
];

function OnboardingPage() {
  const nav = useNavigate();
  const step = useApp((s) => s.onboarding.step);
  const setStep = useApp((s) => s.setOnboardingStep);
  const finish = useApp((s) => s.finishOnboarding);

  const next = () => setStep(Math.min(step + 1, 5));
  const back = () => setStep(Math.max(step - 1, 1));

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <Logo />
          <div className="hidden text-xs text-muted-foreground sm:block">
            Step {step} of 5
          </div>
          <button
            onClick={() => nav({ to: "/login" })}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Save & exit
          </button>
        </div>
        <div className="h-0.5 w-full bg-border">
          <motion.div
            className="h-full bg-foreground"
            initial={false}
            animate={{ width: `${(step / 5) * 100}%` }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </header>

      <div className="container-page py-10 md:py-14">
        <StepNav step={step} onJump={setStep} />

        <div className="mt-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {step === 1 && <Step1 />}
              {step === 2 && <Step2 />}
              {step === 3 && <Step3 />}
              {step === 4 && <Step4 />}
              {step === 5 && <Step5 />}
            </motion.div>
          </AnimatePresence>
        </div>

        {step < 5 && (
          <div className="mt-10 flex items-center justify-between border-t border-border pt-6">
            <Button
              variant="outline"
              onClick={back}
              disabled={step === 1}
              className="rounded-full"
            >
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back
            </Button>
            <Button
              className="rounded-full"
              onClick={() => {
                if (step === 3) {
                  const fp = useApp.getState().onboarding.firstProduct;
                  if (!fp?.name || !fp.price) {
                    toast.error("Please add a product name and price to continue");
                    return;
                  }
                }
                if (step === 4) finish();
                next();
              }}
            >
              {step === 4 ? "Launch store" : "Continue"}
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function StepNav({ step, onJump }: { step: number; onJump: (n: number) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      {STEPS.map((s, i) => {
        const state = step > s.n ? "done" : step === s.n ? "current" : "todo";
        return (
          <div key={s.n} className="flex items-center gap-2 sm:gap-3">
            <button
              disabled={step < s.n}
              onClick={() => onJump(s.n)}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                state === "done"
                  ? "border-border bg-foreground text-background"
                  : state === "current"
                    ? "border-foreground bg-background text-foreground"
                    : "border-border bg-background text-muted-foreground"
              }`}
            >
              <span
                className={`grid h-4 w-4 place-items-center rounded-full text-[10px] font-semibold ${
                  state === "done"
                    ? "bg-background text-foreground"
                    : state === "current"
                      ? "bg-foreground text-background"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {state === "done" ? <Check className="h-2.5 w-2.5" /> : s.n}
              </span>
              <span className="font-medium">{s.t}</span>
            </button>
            {i < STEPS.length - 1 && (
              <span className="hidden h-px w-4 bg-border sm:inline-block" />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------ STEP 1 ------------------------ */

function Step1() {
  const store = useApp((s) => s.onboarding.store);
  const patch = useApp((s) => s.patchStore);
  const CATS = [
    "Fashion & apparel",
    "Home & lifestyle",
    "Beauty & wellness",
    "Food & beverage",
    "Electronics",
    "Art & crafts",
    "Books & stationery",
    "Services",
    "Other",
  ];
  return (
    <SectionShell
      title="Tell us about your business"
      subtitle="This information will appear on your storefront and receipts. You can change it later."
    >
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Store name">
          <Input
            placeholder="Habiby"
            value={store.name ?? ""}
            onChange={(e) => patch({ name: e.target.value })}
          />
        </Field>
        <Field label="Category">
          <Select
            value={store.category ?? ""}
            onValueChange={(v) => patch({ category: v })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {CATS.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <Field label="Description">
        <Textarea
          rows={3}
          placeholder="A short line about what you sell and who it's for."
          value={store.description ?? ""}
          onChange={(e) => patch({ description: e.target.value })}
        />
      </Field>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="WhatsApp number">
          <Input
            placeholder="+1 415 555 0139"
            value={store.whatsapp ?? ""}
            onChange={(e) => patch({ whatsapp: e.target.value })}
          />
        </Field>
        <Field label="Phone number">
          <Input
            placeholder="+1 415 555 0140"
            value={store.phone ?? ""}
            onChange={(e) => patch({ phone: e.target.value })}
          />
        </Field>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Email address">
          <Input
            type="email"
            placeholder="hello@habiby.com"
            value={store.email ?? ""}
            onChange={(e) => patch({ email: e.target.value })}
          />
        </Field>
        <Field label="Business address">
          <Input
            placeholder="123 High Street, London"
            value={store.address ?? ""}
            onChange={(e) => patch({ address: e.target.value })}
          />
        </Field>
      </div>
    </SectionShell>
  );
}

/* ------------------------ STEP 2 ------------------------ */

function Step2() {
  const store = useApp((s) => s.onboarding.store);
  const patch = useApp((s) => s.patchStore);
  const themes: {
    id: NonNullable<typeof store.theme>;
    name: string;
    desc: string;
  }[] = [
    { id: "minimal", name: "Minimal", desc: "Whitespace, restraint, and typography." },
    { id: "editorial", name: "Editorial", desc: "Magazine-style, image-forward." },
    { id: "boutique", name: "Boutique", desc: "Warm neutrals for lifestyle brands." },
  ];
  const swatches = ["#0A0A0A", "#1F3A2E", "#2D3A4A", "#7A4B2A", "#8A2A2A", "#3A2A5A"];
  return (
    <SectionShell
      title="Make it look like your brand"
      subtitle="Upload a logo, choose a theme, and set your accent color. Everything can be refined later."
    >
      <div className="grid gap-5 md:grid-cols-2">
        <UploadTile
          label="Logo"
          hint="SVG, PNG, or JPG · square recommended"
          value={store.logo ?? null}
          onChange={(v) => patch({ logo: v })}
        />
        <UploadTile
          label="Banner"
          hint="1600 × 900 · JPG or PNG"
          value={store.banner ?? null}
          aspect="banner"
          onChange={(v) => patch({ banner: v })}
        />
      </div>

      <div>
        <div className="mb-2.5 text-xs font-medium">Theme</div>
        <div className="grid gap-3 md:grid-cols-3">
          {themes.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => patch({ theme: t.id })}
              className={`rounded-xl border p-4 text-left transition-colors ${
                store.theme === t.id
                  ? "border-foreground bg-surface"
                  : "border-border bg-background hover:border-border-strong"
              }`}
            >
              <div className="aspect-[5/3] rounded-md bg-surface-muted" />
              <div className="mt-3 flex items-center justify-between">
                <div className="text-sm font-medium">{t.name}</div>
                {store.theme === t.id && <Check className="h-4 w-4" />}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{t.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2.5 text-xs font-medium">Accent color</div>
        <div className="flex flex-wrap gap-2">
          {swatches.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => patch({ primary: c })}
              className={`h-9 w-9 rounded-full border-2 transition-transform hover:scale-105 ${
                store.primary === c ? "border-foreground" : "border-border"
              }`}
              style={{ backgroundColor: c }}
              aria-label={c}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2.5 text-xs font-medium">Social links</div>
        <div className="grid gap-3 md:grid-cols-2">
          {(["instagram", "twitter", "facebook", "tiktok"] as const).map((k) => (
            <Field key={k} label={k[0].toUpperCase() + k.slice(1)}>
              <Input
                placeholder={`https://${k}.com/yourhandle`}
                value={store.socials?.[k] ?? ""}
                onChange={(e) =>
                  patch({ socials: { ...(store.socials ?? {}), [k]: e.target.value } })
                }
              />
            </Field>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}

function UploadTile({
  label,
  hint,
  value,
  onChange,
  aspect = "square",
}: {
  label: string;
  hint: string;
  value: string | null;
  onChange: (v: string | null) => void;
  aspect?: "square" | "banner";
}) {
  const onFile = (f: File | undefined) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result as string);
    reader.readAsDataURL(f);
  };
  return (
    <div>
      <div className="mb-1.5 text-xs font-medium">{label}</div>
      <label
        className={`group flex ${
          aspect === "square" ? "aspect-square max-w-[220px]" : "aspect-[16/9]"
        } cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-surface-muted transition-colors hover:border-foreground`}
      >
        {value ? (
          // eslint-disable-next-line jsx-a11y/alt-text
          <img src={value} className="h-full w-full object-cover" />
        ) : (
          <div className="text-center">
            <ImagePlus className="mx-auto h-5 w-5 text-muted-foreground" />
            <div className="mt-2 text-xs text-muted-foreground">Click to upload</div>
            <div className="text-[11px] text-muted-foreground/70">{hint}</div>
          </div>
        )}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </label>
      {value && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="mt-2 text-xs text-muted-foreground hover:text-foreground"
        >
          Remove
        </button>
      )}
    </div>
  );
}

/* ------------------------ STEP 3 ------------------------ */

function Step3() {
  const product = useApp((s) => s.onboarding.firstProduct);
  const set = useApp((s) => s.setFirstProduct);
  const CATS = ["Apparel", "Home", "Beauty", "Food", "Electronics", "Art", "Stationery", "Other"];
  return (
    <SectionShell
      title="Add your first product"
      subtitle="You'll be able to add more later. This is what your storefront will display when it launches."
      required
    >
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Product name">
          <Input
            placeholder="Linen Overshirt — Sand"
            value={product?.name ?? ""}
            onChange={(e) => set({ name: e.target.value })}
          />
        </Field>
        <Field label="Category">
          <Select value={product?.category ?? ""} onValueChange={(v) => set({ category: v })}>
            <SelectTrigger>
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {CATS.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <Field label="Description">
        <Textarea
          rows={3}
          placeholder="A short line about the product, its material, or its story."
          value={product?.description ?? ""}
          onChange={(e) => set({ description: e.target.value })}
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-4">
        <Field label="Price">
          <Input
            type="number"
            min="0"
            placeholder="89"
            value={product?.price ?? ""}
            onChange={(e) => set({ price: Number(e.target.value) })}
          />
        </Field>
        <Field label="Discount (%)">
          <Input
            type="number"
            min="0"
            max="100"
            placeholder="0"
            value={product?.discount ?? ""}
            onChange={(e) => set({ discount: Number(e.target.value) })}
          />
        </Field>
        <Field label="Quantity">
          <Input
            type="number"
            min="0"
            placeholder="24"
            value={product?.quantity ?? ""}
            onChange={(e) => set({ quantity: Number(e.target.value) })}
          />
        </Field>
        <Field label="Delivery fee">
          <Input
            type="number"
            min="0"
            placeholder="5"
            value={product?.deliveryFee ?? ""}
            onChange={(e) => set({ deliveryFee: Number(e.target.value) })}
          />
        </Field>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3">
        <div>
          <div className="text-sm font-medium">Availability</div>
          <div className="text-xs text-muted-foreground">
            Show this product on your storefront.
          </div>
        </div>
        <Switch
          checked={product?.available ?? true}
          onCheckedChange={(v) => set({ available: v })}
        />
      </div>

      <div>
        <div className="text-xs font-medium text-muted-foreground">
          Optional — variations
        </div>
        <div className="mt-2 grid gap-5 md:grid-cols-2">
          <Field label="Sizes (comma separated)">
            <Input
              placeholder="XS, S, M, L, XL"
              value={product?.sizes?.join(", ") ?? ""}
              onChange={(e) =>
                set({ sizes: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })
              }
            />
          </Field>
          <Field label="Colors (comma separated)">
            <Input
              placeholder="Sand, Charcoal, Ivory"
              value={product?.colors?.join(", ") ?? ""}
              onChange={(e) =>
                set({ colors: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })
              }
            />
          </Field>
        </div>
      </div>
    </SectionShell>
  );
}

/* ------------------------ STEP 4 ------------------------ */

function Step4() {
  const store = useApp((s) => s.onboarding.store);
  const product = useApp((s) => s.onboarding.firstProduct);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  return (
    <SectionShell
      title="Preview your store"
      subtitle="This is roughly how customers will see it. You can refine everything from the dashboard."
    >
      <div className="flex items-center gap-2">
        <div className="inline-flex rounded-full border border-border bg-surface p-1">
          <button
            onClick={() => setDevice("desktop")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${
              device === "desktop" ? "bg-foreground text-background" : "text-muted-foreground"
            }`}
          >
            <Monitor className="h-3.5 w-3.5" /> Desktop
          </button>
          <button
            onClick={() => setDevice("mobile")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${
              device === "mobile" ? "bg-foreground text-background" : "text-muted-foreground"
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" /> Mobile
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface-muted p-4 md:p-8">
        <div
          className={`mx-auto overflow-hidden rounded-xl border border-border bg-background shadow-sm ${
            device === "mobile" ? "max-w-[360px]" : "max-w-[900px]"
          }`}
        >
          <StorePreview store={store} product={product} />
        </div>
      </div>
    </SectionShell>
  );
}

function StorePreview({ store, product }: { store: any; product: any }) {
  const banner = store.banner;
  const logo = store.logo;
  const primary = store.primary ?? "#0A0A0A";
  return (
    <div>
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          {logo ? (
            <img src={logo} alt="" className="h-6 w-6 rounded object-cover" />
          ) : (
            <span
              className="grid h-6 w-6 place-items-center rounded text-[11px] font-semibold text-white"
              style={{ backgroundColor: primary }}
            >
              {(store.name ?? "S")[0]?.toUpperCase()}
            </span>
          )}
          <div className="text-sm font-medium">{store.name ?? "Your store"}</div>
        </div>
        <div className="hidden gap-4 text-xs text-muted-foreground sm:flex">
          <span>Shop</span>
          <span>About</span>
          <span>Contact</span>
        </div>
      </div>
      <div
        className="relative aspect-[16/7] w-full overflow-hidden"
        style={{ backgroundColor: "oklch(0.94 0.01 60)" }}
      >
        {banner && <img src={banner} alt="" className="h-full w-full object-cover" />}
        <div className="absolute inset-x-6 bottom-5">
          <div className="text-[10px] uppercase tracking-widest text-foreground/60">
            {store.category ?? "New collection"}
          </div>
          <div className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {store.name ?? "Welcome"}
          </div>
          <div className="mt-1 max-w-md text-xs text-foreground/70 sm:text-sm">
            {store.description ?? "A short line about what you sell."}
          </div>
        </div>
      </div>
      <div className="p-5">
        <div className="text-xs uppercase tracking-widest text-muted-foreground">
          Featured
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="overflow-hidden rounded-md border border-border">
              <div className="aspect-square bg-surface-muted" />
              <div className="p-2.5">
                <div className="truncate text-sm font-medium">
                  {i === 0 ? product?.name ?? "New product" : "Another product"}
                </div>
                <div className="mt-0.5 text-xs tabular text-muted-foreground">
                  ${i === 0 ? product?.price ?? "—" : 42 + i * 6}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------ STEP 5 ------------------------ */

function Step5() {
  const nav = useNavigate();
  const store = useApp((s) => s.store);
  const subdomain = useMemo(
    () => `${store?.subdomain ?? "mystore"}.storefront.com`,
    [store],
  );
  return (
    <div className="mx-auto max-w-2xl text-center">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-border bg-surface"
      >
        <PartyPopper className="h-6 w-6" />
      </motion.div>
      <h2 className="mt-6 text-[36px] font-semibold leading-tight tracking-[-0.02em]">
        Congratulations!
        <br />
        <span className="text-muted-foreground">Your store is ready.</span>
      </h2>
      <p className="mt-4 text-muted-foreground">
        Your store is live at a subdomain you can share right now.
      </p>

      <div className="mt-8 flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-left">
        <div>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
            Your store URL
          </div>
          <div className="mt-0.5 font-medium tracking-tight">{subdomain}</div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="rounded-full"
          onClick={() => {
            navigator.clipboard?.writeText(`https://${subdomain}`);
            toast.success("URL copied to clipboard");
          }}
        >
          <Copy className="mr-1.5 h-3.5 w-3.5" />
          Copy
        </Button>
      </div>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button
          variant="outline"
          className="rounded-full"
          onClick={() =>
            store && nav({ to: "/store/$subdomain", params: { subdomain: store.subdomain } })
          }
        >
          <Store className="mr-1.5 h-4 w-4" />
          Visit store
          <ExternalLink className="ml-1 h-3.5 w-3.5" />
        </Button>
        <Button
          className="rounded-full"
          onClick={() => nav({ to: "/dashboard" })}
        >
          Continue to dashboard
          <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
      </div>

      <div className="mt-10 text-xs text-muted-foreground">
        Need to change something?{" "}
        <Link to="/onboarding" className="underline underline-offset-4">
          Edit store
        </Link>
      </div>
    </div>
  );
}

/* ------------------------ SHELL ------------------------ */

function SectionShell({
  title,
  subtitle,
  required,
  children,
}: {
  title: string;
  subtitle: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
          {required && (
            <span className="rounded-full border border-border bg-surface px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Required
            </span>
          )}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="space-y-5">{children}</div>
    </div>
  );
}
