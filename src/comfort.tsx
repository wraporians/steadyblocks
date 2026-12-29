import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Comfort = {
  palette: 'level' | 'harbour' | 'graphite' | 'kiln';
  mode: 'light' | 'dark';
  density: 'compact' | 'comfortable' | 'spacious';
  textSize: 'standard' | 'large' | 'larger';
  motion: 'full' | 'reduced' | 'none';
};

const DEFAULTS: Comfort = { palette: 'level', mode: 'light', density: 'comfortable', textSize: 'standard', motion: 'full' };

const PALETTES = new Set<Comfort['palette']>(['level', 'harbour', 'graphite', 'kiln']);
const MODES = new Set<Comfort['mode']>(['light', 'dark']);
const DENSITIES = new Set<Comfort['density']>(['compact', 'comfortable', 'spacious']);
const TEXT_SIZES = new Set<Comfort['textSize']>(['standard', 'large', 'larger']);
const MOTIONS = new Set<Comfort['motion']>(['full', 'reduced', 'none']);

function initial(): Comfort {
  try {
    const saved = JSON.parse(localStorage.getItem('sb-comfort') || 'null');
    if (saved && typeof saved === 'object') {
      return {
        palette: PALETTES.has(saved.palette) ? saved.palette : DEFAULTS.palette,
        mode: MODES.has(saved.mode) ? saved.mode : DEFAULTS.mode,
        density: DENSITIES.has(saved.density) ? saved.density : DEFAULTS.density,
        textSize: TEXT_SIZES.has(saved.textSize) ? saved.textSize : DEFAULTS.textSize,
        motion: MOTIONS.has(saved.motion) ? saved.motion : DEFAULTS.motion,
      };
    }
  } catch { /* fall through */ }
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return { ...DEFAULTS, mode: 'dark' };
  }
  return DEFAULTS;
}

const Ctx = createContext<{ comfort: Comfort; set: (patch: Partial<Comfort>) => void }>({
  comfort: DEFAULTS,
  set: () => undefined,
});

export function ComfortProvider({ children }: { children: ReactNode }) {
  const [comfort, setComfort] = useState<Comfort>(initial);
  useEffect(() => {
    const d = document.documentElement;
    d.dataset.sbPalette = comfort.palette;
    d.dataset.sbMode = comfort.mode;
    d.dataset.sbDensity = comfort.density;
    d.dataset.sbTextSize = comfort.textSize;
    d.dataset.sbMotion = comfort.motion;
    try { localStorage.setItem('sb-comfort', JSON.stringify(comfort)); } catch { /* private mode */ }
  }, [comfort]);
  return (
    <Ctx.Provider value={{ comfort, set: (patch) => setComfort((c) => ({ ...c, ...patch })) }}>
      {children}
    </Ctx.Provider>
  );
}

export const useComfort = () => useContext(Ctx);

export function comfortCode(c: Comfort): string {
  return `<html\n  data-sb-palette="${c.palette}"\n  data-sb-mode="${c.mode}"\n  data-sb-density="${c.density}"\n  data-sb-text-size="${c.textSize}"\n  data-sb-motion="${c.motion}">`;
}

function Seg<T extends string>(props: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  return (
    <fieldset className="comfort-group">
      <legend>{props.label}</legend>
      <div className="seg" role="group" aria-label={props.label}>
        {props.options.map((o) => (
          <button key={o.value} type="button" aria-pressed={props.value === o.value} onClick={() => props.onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function ComfortControls() {
  const { comfort, set } = useComfort();
  return (
    <div className="comfort-grid">
      <Seg label="Palette" value={comfort.palette} onChange={(v) => set({ palette: v })}
        options={[{ value: 'level', label: 'Level' }, { value: 'harbour', label: 'Harbour' }, { value: 'graphite', label: 'Graphite' }, { value: 'kiln', label: 'Kiln' }]} />
      <Seg label="Mode" value={comfort.mode} onChange={(v) => set({ mode: v })}
        options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
      <Seg label="Density" value={comfort.density} onChange={(v) => set({ density: v })}
        options={[{ value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Comfortable' }, { value: 'spacious', label: 'Spacious' }]} />
      <Seg label="Text size" value={comfort.textSize} onChange={(v) => set({ textSize: v })}
        options={[{ value: 'standard', label: 'Standard' }, { value: 'large', label: 'Large' }, { value: 'larger', label: 'Larger' }]} />
      <Seg label="Motion" value={comfort.motion} onChange={(v) => set({ motion: v })}
        options={[{ value: 'full', label: 'Full' }, { value: 'reduced', label: 'Reduced' }, { value: 'none', label: 'None' }]} />
    </div>
  );
}
