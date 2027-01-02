import {
  MAKER_COLOR_SWATCHES,
  MAKER_QUICK_APP_URLS,
  type MakerActionType,
  type MakerLayerAction,
} from '../../utils/makerSchema';

export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div
      className="grid gap-1 rounded-xl bg-m3-surface-container p-1"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            aria-pressed={active}
            className={`whitespace-nowrap rounded-lg py-1.5 text-[11px] font-semibold transition-colors ${
              active
                ? 'bg-m3-surface text-m3-on-surface shadow-xs'
                : 'text-m3-on-surface-variant hover:text-m3-on-surface'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  const pickerVal = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#1C1C1E';
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-m3-on-surface-variant">{label}</span>
        <input
          type="text"
          aria-label={`${label} hex value`}
          value={value}
          onChange={(e) => {
            const v = e.target.value.trim();
            if (/^#[0-9a-fA-F]{6}$/.test(v) || v.startsWith('rgba(')) onChange(v);
            else if (v.length <= 7) onChange(v);
          }}
          className="w-20 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-right font-mono text-[10px] text-m3-on-surface tabular-nums hover:border-m3-outline-variant focus:border-m3-primary focus:bg-m3-surface focus:outline-none"
        />
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {MAKER_COLOR_SWATCHES.map((hex) => {
          const active = value.toUpperCase() === hex.toUpperCase();
          return (
            <button
              key={hex}
              type="button"
              aria-label={`${label} ${hex}`}
              onClick={() => onChange(hex)}
              className={`h-6 w-6 rounded-full border transition-transform ${
                active
                  ? 'scale-110 border-[#D71921] ring-2 ring-[#D71921]/30'
                  : 'border-m3-outline-variant/70'
              }`}
              style={{ backgroundColor: hex }}
            />
          );
        })}
        <label className="relative flex h-6 w-6 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-m3-outline text-[11px] text-m3-on-surface-variant hover:border-m3-on-surface">
          <span className="sr-only">Custom color for {label}</span>+
          <input
            type="color"
            value={pickerVal}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  );
}

export function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-medium text-m3-on-surface-variant">{label}</span>
        <span className="font-mono text-[10px] font-medium text-m3-on-surface tabular-nums">
          {Number.isInteger(step) ? value : value.toFixed(2)}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-m3-surface-high accent-[#D71921]"
      />
    </div>
  );
}

export function ToggleChip({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={() => onChange(!checked)}
      className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
        checked
          ? 'border-[#D71921] bg-[#D71921]/10 text-[#D71921]'
          : 'border-m3-outline-variant/65 bg-m3-surface text-m3-on-surface-variant hover:text-m3-on-surface'
      }`}
    >
      {label}
    </button>
  );
}

export function ActionEditor({
  action,
  onChange,
}: {
  action?: MakerLayerAction;
  onChange: (next: MakerLayerAction) => void;
}) {
  const type = action?.type ?? 'none';
  return (
    <div className="space-y-3">
      <div>
        <label
          htmlFor="maker-tap-action-select"
          className="mb-1 block text-[11px] font-medium text-m3-on-surface-variant"
        >
          Action when tapped
        </label>
        <select
          id="maker-tap-action-select"
          value={type}
          onChange={(e) => onChange({ ...action, type: e.target.value as MakerActionType })}
          className="w-full rounded-lg border border-m3-outline-variant/70 bg-m3-surface px-2.5 py-2 text-xs text-m3-on-surface focus:border-[#D71921] focus:outline-none"
        >
          <option value="none">Do nothing</option>
          <option value="browser">Open link in browser</option>
          <option value="url">Open link / app deep link</option>
          <option value="increment">Add +1 to progress</option>
          <option value="decrement">Subtract −1 from progress</option>
          <option value="reset-progress">Reset progress to 0</option>
          <option value="refresh-weather">Refresh live weather</option>
        </select>
      </div>

      {(type === 'browser' || type === 'url') && (
        <div className="space-y-2">
          <div>
            <label
              htmlFor="maker-tap-url"
              className="mb-1 block text-[11px] font-medium text-m3-on-surface-variant"
            >
              Destination URL
            </label>
            <input
              id="maker-tap-url"
              type="url"
              value={action?.url ?? ''}
              onChange={(e) => onChange({ ...action, type, url: e.target.value })}
              placeholder="https://youtube.com/..."
              className="w-full rounded-lg border border-m3-outline-variant/70 bg-m3-surface px-2.5 py-2 text-xs text-m3-on-surface focus:border-[#D71921] focus:outline-none"
            />
          </div>
          <div>
            <span className="mb-1.5 block text-[10px] font-medium text-m3-on-surface-variant">
              Quick shortcuts
            </span>
            <div className="flex flex-wrap gap-1.5">
              {MAKER_QUICK_APP_URLS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChange({ ...action, type, url: preset.url })}
                  className="rounded-lg border border-m3-outline-variant/65 bg-m3-surface px-2 py-1 text-[11px] font-medium text-m3-on-surface hover:border-[#D71921]/60 hover:bg-m3-surface-container"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
