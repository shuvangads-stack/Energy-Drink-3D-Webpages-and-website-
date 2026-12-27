import { Check, Minus, Plus, RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  FINALE_BACKDROP,
  FLAVOURS,
  PACK_PRESETS,
  PACK_SIZE,
  PRICE_PER_CAN,
  type FlavourSpec,
} from '../data/flavours';
import { computePackTotals, validateReservationEmail } from '../utils/choreography';

interface PackBuilderProps {
  onSelectFlavour: (id: string) => void;
}

type CountsMap = Record<FlavourSpec['id'], number>;

export function PackBuilder({ onSelectFlavour }: PackBuilderProps) {
  const [counts, setCounts] = useState<CountsMap>({ ...PACK_PRESETS[0].counts });
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const caloriesById = useMemo(
    () =>
      Object.fromEntries(FLAVOURS.map((f) => [f.id, f.metrics.calories])) as Record<
        string,
        number
      >,
    []
  );

  const totals = useMemo(
    () => computePackTotals(counts, 120, caloriesById, PRICE_PER_CAN, PACK_SIZE),
    [counts, caloriesById]
  );

  const activePresetId = useMemo(() => {
    const match = PACK_PRESETS.find((preset) =>
      FLAVOURS.every((f) => (counts[f.id] ?? 0) === preset.counts[f.id])
    );
    return match?.id ?? null;
  }, [counts]);

  const adjustCount = (id: FlavourSpec['id'], delta: number) => {
    setConfirmed(false);
    setCounts((prev) => {
      const nextVal = Math.max(0, Math.min(PACK_SIZE, (prev[id] ?? 0) + delta));
      return { ...prev, [id]: nextVal };
    });
  };

  const applyPreset = (presetCounts: CountsMap) => {
    setConfirmed(false);
    setCounts({ ...presetCounts });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (totals.totalCans === 0) {
      setError('Add at least one can to reserve your box.');
      return;
    }
    const result = validateReservationEmail(email);
    if (!result.valid) {
      setError(result.error);
      return;
    }
    setError('');
    setConfirmed(true);
  };

  // Visual 12-slot tray array reflecting chosen cans in order
  const slotColours: string[] = [];
  for (const flavour of FLAVOURS) {
    const n = counts[flavour.id] ?? 0;
    for (let i = 0; i < n; i++) {
      if (slotColours.length < PACK_SIZE) {
        slotColours.push(flavour.palette.canPrimary);
      }
    }
  }
  while (slotColours.length < PACK_SIZE) {
    slotColours.push('transparent');
  }

  return (
    <section
      id="lineup"
      aria-labelledby="lineup-heading"
      className="relative z-20 bg-[#FCF9F4] text-[#241008] border-t border-[#241008]/10"
    >
      {/* Finale studio hero banner with fruit medley flatlay */}
      <div className="relative overflow-hidden border-b border-[#241008]/10">
        <img
          src={FINALE_BACKDROP}
          alt="Flatlay of fresh blood oranges, yuzu limes, blackberries, hibiscus petals, ripe mangoes, and ice on warm stone"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-bottom"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(252,249,244,0.92) 0%, rgba(252,249,244,0.72) 55%, rgba(252,249,244,0.28) 100%)',
          }}
        />
        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 pt-20 pb-20 sm:pt-24 sm:pb-24 text-center">
          <p className="text-xs font-semibold tracking-wide text-[#8F3500]">
            Complete Lineup · Four Worlds
          </p>
          <h2
            id="lineup-heading"
            className="mt-2 font-display font-extrabold text-[clamp(2.4rem,4.6vw,4rem)] leading-[0.95] tracking-tight text-[#241008]"
          >
            All four worlds in one chilled box.
          </h2>
          <p className="mt-3 max-w-xl mx-auto text-sm sm:text-base text-[#4D3022] leading-relaxed">
            Mix any combination of Blood Orange, Yuzu Electric, Berry Hibiscus, and Mango Passion. Save 12% when you fill a 12-can tray.
          </p>
        </div>
      </div>

      {/* Interactive 12-Pack Builder */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left column: flavour mix controls */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-3xl leading-none text-[#241008]">
                  Build your custom tray
                </h3>
                <p className="mt-1.5 text-sm text-[#614132]">
                  Pick a quick mix or dial in each flavour.
                </p>
              </div>
              <button
                type="button"
                onClick={() => applyPreset(PACK_PRESETS[0].counts)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#614132] hover:text-[#241008] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset mix</span>
              </button>
            </div>

            {/* Interactive segmented preset buttons */}
            <div
              role="group"
              aria-label="Variety pack presets"
              className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-[#F2EBE2]"
            >
              {PACK_PRESETS.map((preset) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.counts)}
                    aria-pressed={isSelected}
                    className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-white text-[#241008] shadow-sm'
                        : 'text-[#614132] hover:text-[#241008]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* 4 flavour rows */}
            <div className="divide-y divide-[#241008]/10 border-y border-[#241008]/10">
              {FLAVOURS.map((flavour) => {
                const qty = counts[flavour.id] ?? 0;
                return (
                  <div
                    key={flavour.id}
                    className="py-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelectFlavour(flavour.id)}
                        aria-label={`View ${flavour.name} story`}
                        className="w-10 h-14 rounded-lg shrink-0 shadow-inner border border-black/10 flex flex-col items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                        style={{
                          background: `linear-gradient(155deg, ${flavour.palette.canSecondary}, ${flavour.palette.canPrimary})`,
                        }}
                      >
                        <span
                          className="font-display italic font-extrabold text-[11px] leading-none"
                          style={{ color: flavour.palette.canText }}
                        >
                          PEPP
                        </span>
                      </button>

                      <div className="min-w-0">
                        <div className="font-semibold text-base text-[#241008] truncate">
                          {flavour.name}
                        </div>
                        <div className="text-xs text-[#614132] truncate">
                          {flavour.metrics.calories} kcal · {flavour.metrics.caffeineMg} mg caffeine · {flavour.metrics.sugarG} g sugar
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => adjustCount(flavour.id, -1)}
                        disabled={qty === 0}
                        aria-label={`Remove one ${flavour.name} can`}
                        className="w-10 h-10 rounded-lg border border-[#241008]/15 flex items-center justify-center text-[#241008] disabled:opacity-30 hover:bg-[#F2EBE2] transition-colors cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span
                        data-testid={`qty-${flavour.id}`}
                        className="w-8 text-center font-mono text-base font-semibold tabular-nums"
                      >
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustCount(flavour.id, 1)}
                        disabled={qty >= PACK_SIZE}
                        aria-label={`Add one ${flavour.name} can`}
                        className="w-10 h-10 rounded-lg border border-[#241008]/15 flex items-center justify-center text-[#241008] disabled:opacity-30 hover:bg-[#F2EBE2] transition-colors cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right column: summary tray + reservation form */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-[#241008]/12 p-6 sm:p-7 space-y-6">
            <div className="flex items-baseline justify-between">
              <h3 className="font-display font-bold text-2xl text-[#241008]">
                Your box summary
              </h3>
              <span
                data-testid="pack-count"
                className="font-mono text-sm font-semibold tabular-nums text-[#614132]"
              >
                {totals.totalCans} / {PACK_SIZE} cans
              </span>
            </div>

            {/* Visual 12-slot tray grid */}
            <div
              aria-label={`${totals.totalCans} of ${PACK_SIZE} slots filled`}
              className="grid grid-cols-6 gap-2"
            >
              {slotColours.map((color, i) => (
                <div
                  key={i}
                  className="h-9 rounded-md border transition-colors duration-200"
                  style={{
                    backgroundColor: color === 'transparent' ? '#F6F1EA' : color,
                    borderColor: color === 'transparent' ? 'rgba(36,16,8,0.12)' : 'rgba(0,0,0,0.08)',
                  }}
                />
              ))}
            </div>

            {/* Totals breakdown */}
            <div className="space-y-2.5 text-sm border-y border-[#241008]/10 py-4">
              <div className="flex justify-between">
                <span className="text-[#614132]">Total caffeine</span>
                <span className="font-mono font-semibold tabular-nums">
                  {totals.totalCaffeineMg} mg
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#614132]">Average calories per can</span>
                <span className="font-mono font-semibold tabular-nums">
                  {totals.avgCalories} kcal
                </span>
              </div>
              {totals.savingsPercent > 0 && (
                <div className="flex justify-between text-[#2D6300] font-medium">
                  <span>12-pack bundle savings</span>
                  <span className="font-mono tabular-nums">−{totals.savingsPercent}%</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold pt-2 border-t border-[#241008]/10">
                <span>Estimated total</span>
                <span data-testid="pack-subtotal" className="font-mono tabular-nums">
                  ${totals.subtotal.toFixed(2)}
                </span>
              </div>
            </div>

            {totals.remaining > 0 && (
              <p className="text-xs text-[#614132]">
                Add {totals.remaining} more {totals.remaining === 1 ? 'can' : 'cans'} to unlock the 12% box discount.
              </p>
            )}

            {confirmed ? (
              <div
                role="status"
                className="rounded-xl bg-[#EDF8DF] border border-[#3F7D00]/30 p-4 text-[#193600] space-y-2"
              >
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>First-batch box reserved</span>
                </div>
                <p className="text-xs leading-relaxed text-[#2D500B]">
                  Saved {totals.totalCans} cans (${totals.subtotal.toFixed(2)}) for {email.trim()}. This preview holds your reservation locally without charging a card.
                </p>
                <button
                  type="button"
                  onClick={() => setConfirmed(false)}
                  className="text-xs font-semibold underline cursor-pointer"
                >
                  Edit box or email
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-3">
                <label htmlFor="reserve-email" className="block text-xs font-semibold text-[#241008]">
                  Email for chilled launch access
                </label>
                <input
                  id="reserve-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#241008]/20 bg-[#FCF9F4] text-sm text-[#241008] placeholder:text-[#8E6D5A] focus:outline-none focus:ring-2 focus:ring-[#E03A00]/40 focus:border-[#E03A00]"
                />
                {error && (
                  <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full py-3 px-5 rounded-lg text-sm font-semibold text-white bg-[#241008] hover:bg-[#3A1A0D] transition-colors cursor-pointer"
                >
                  Reserve My {totals.totalCans}-Can Box
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Crisp comparison matrix */}
        <div className="mt-20">
          <h3 className="font-display font-bold text-3xl text-[#241008]">
            Side-by-side formula notes
          </h3>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[#241008]/15 text-xs font-semibold text-[#614132]">
                  <th className="py-3 pr-4">Flavour</th>
                  <th className="py-3 px-4">Caffeine</th>
                  <th className="py-3 px-4">Calories</th>
                  <th className="py-3 px-4">Vitamin C</th>
                  <th className="py-3 px-4">Electrolytes</th>
                  <th className="py-3 pl-4">Serving Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#241008]/10 text-sm">
                {FLAVOURS.map((flavour) => (
                  <tr key={flavour.id} className="hover:bg-[#F6F1EA]/60 transition-colors">
                    <td className="py-3.5 pr-4 font-semibold text-[#241008]">
                      <button
                        type="button"
                        onClick={() => onSelectFlavour(flavour.id)}
                        className="hover:underline text-left cursor-pointer"
                      >
                        {flavour.name}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums">
                      {flavour.metrics.caffeineMg} mg
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums">
                      {flavour.metrics.calories} kcal
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums">
                      {flavour.metrics.vitaminCPct}% NRV
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums">
                      {flavour.metrics.electrolytesMg} mg
                    </td>
                    <td className="py-3.5 pl-4 text-[#614132]">{flavour.servingNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
