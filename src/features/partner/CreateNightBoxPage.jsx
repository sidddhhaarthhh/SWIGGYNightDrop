import React, { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext.jsx';
import { listingRepo } from '../../services/listingRepo.js';
import { computeEligibility, validatePublishNightBox } from '../../lib/validators.js';
import { calculateOrderContribution } from '../../lib/contribution.js';
import { SimulatedBadge } from '../../components/SimulatedBadge.jsx';

export function CreateNightBoxPage() {
  const { state, dispatch, clock } = useAppStore();
  const { restaurant } = useOutletContext();
  const navigate = useNavigate();

  const myDishes = state.dishes.filter((d) => d.restaurantId === restaurant?.id);
  const myInventory = state.inventory.filter((i) => i.restaurantId === restaurant?.id);

  const [step, setStep] = useState(1);
  const [selectedDishId, setSelectedDishId] = useState(myDishes[0]?.id || 'custom');
  const [name, setName] = useState(myDishes[0]?.name || '');
  const [category, setCategory] = useState(myDishes[0]?.category || 'Rice Bowls');
  const [isVeg, setIsVeg] = useState(myDishes[0]?.isVeg ?? true);
  const [prepTimeMins, setPrepTimeMins] = useState(myDishes[0]?.prepTimeMins || 12);
  const [wave, setWave] = useState('10pm');
  const [selectedIngIds, setSelectedIngIds] = useState(
    myInventory
      .filter((i) => computeEligibility(i, i.checklist, clock.nowMs).eligible)
      .slice(0, 2)
      .map((i) => i.id)
  );
  const [stepError, setStepError] = useState('');
  const [totalPortions, setTotalPortions] = useState(8);
  const [allergensText, setAllergensText] = useState(
    (myDishes[0]?.allergens || ['Dairy']).join(', ')
  );
  const [referencePrice, setReferencePrice] = useState(
    myDishes[0]?.liveMenuPrice || 249
  );
  const [nightDropPrice, setNightDropPrice] = useState(149);
  const [fssaiInput, setFssaiInput] = useState(restaurant?.fssaiNumber || '');
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);
  const [publishResult, setPublishResult] = useState(null);

  const selectedDish = myDishes.find((d) => d.id === selectedDishId) || null;
  const selectedIngredients = myInventory.filter((i) => selectedIngIds.includes(i.id));

  const handleDishSelect = (dishId) => {
    setSelectedDishId(dishId);
    const d = myDishes.find((item) => item.id === dishId);
    if (d) {
      setName(d.name);
      setCategory(d.category);
      setIsVeg(d.isVeg);
      setPrepTimeMins(d.prepTimeMins);
      setReferencePrice(d.liveMenuPrice);
      setAllergensText((d.allergens || []).join(', '));
    }
  };

  const toggleIngredient = (id) => {
    setStepError('');
    setSelectedIngIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleNextStep = () => {
    if (step === 2) {
      const validSelected = selectedIngredients.filter(
        (i) => computeEligibility(i, i.checklist, clock.nowMs).eligible
      );
      if (validSelected.length === 0) {
        setStepError('Select at least one eligible ingredient to continue.');
        return;
      }
    }
    setStepError('');
    setStep(step + 1);
  };

  const contrib = calculateOrderContribution({
    ...state.commercialTerms,
    defaultNightDropPrice: nightDropPrice,
    defaultReferencePrice: referencePrice,
  });

  const handlePublish = async () => {
    const surplusKgPerPortion =
      selectedIngredients.reduce((s, i) => s + (i.surplusKgPerPortion || 0.2), 0) ||
      0.35;

    const check = validatePublishNightBox({
      draft: {
        name,
        totalPortions,
        referencePrice,
        nightDropPrice,
        safetyConfirmed: safetyConfirmed && Boolean(fssaiInput.trim()),
        surplusKgPerPortion,
      },
      restaurant,
      dish: selectedDish,
      selectedIngredients,
      nowMs: clock.nowMs,
      config: state.config,
    });

    if (!check.valid) {
      setPublishResult(check);
      return;
    }

    const newListing = {
      id: `list-${Date.now().toString().slice(-5)}`,
      restaurantId: restaurant.id,
      dishId: selectedDish?.id || `dish-${Date.now()}`,
      name: name.trim(),
      category,
      isVeg,
      referencePrice: Number(referencePrice),
      nightDropPrice: Number(nightDropPrice),
      totalPortions: Number(totalPortions),
      remainingPortions: Number(totalPortions),
      heldPortions: 0,
      wave,
      startTime: wave === 'late_drop' ? '00:30' : '22:00',
      cutoffTime: wave === 'late_drop' ? '04:00' : '01:00',
      prepTimeMins: Number(prepTimeMins),
      deliveryEtaMins: Number(prepTimeMins) + 12,
      status: 'active',
      ingredients: selectedIngredients.map((i) => i.name),
      allergens: allergensText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      safetyDeclaration: `Cooked fresh on order from chilled, unused ingredients declared safe by ${restaurant.name} (FSSAI ${fssaiInput}).`,
      surplusKgPerPortion: Math.round(surplusKgPerPortion * 100) / 100,
      rating: restaurant.rating || 4.3,
      ratingCount: 1,
      discountFunding: 'restaurant',
      image: selectedDish?.image || '/food/paneer-makhani-rice-bowl.svg',
      flaggedForReview: check.warnings.length > 0,
    };

    await listingRepo.createListing(state, dispatch, newListing);
    navigate('/partner/listings');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-extrabold">Create Night Box</h2>
          <p className="text-xs text-zinc-500">
            Step {step} of 4 · Meals are made fresh from leftover ingredients after order acceptance
          </p>
        </div>
        <SimulatedBadge label="Simulated rules check" />
      </div>

      {/* Stepper indicator */}
      <div className="grid grid-cols-4 gap-2 text-xs font-bold">
        {['1. Dish & Wave', '2. Ingredients', '3. Pricing', '4. Safety & Publish'].map(
          (label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx + 1)}
              className={`rounded-xl px-3 py-2 text-left transition ${
                step === idx + 1
                  ? 'bg-[#1B1B1F] text-white'
                  : 'bg-white text-zinc-500 hover:bg-zinc-50'
              }`}
            >
              {label}
            </button>
          )
        )}
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs">
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                Select menu dish
              </label>
              <select
                value={selectedDishId}
                onChange={(e) => handleDishSelect(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-[#FC8019]"
              >
                {myDishes.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} (Menu ₹{d.liveMenuPrice})
                  </option>
                ))}
                <option value="custom">+ Custom Night Box</option>
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700">
                  Night Box Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
                >
                  {['Rice Bowls', 'Rolls', 'Wraps', 'Pasta', 'Snacks', 'Desserts'].map(
                    (c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700">
                  Wave
                </label>
                <select
                  value={wave}
                  onChange={(e) => setWave(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
                >
                  <option value="10pm">10:00 PM Drop (until 1 AM)</option>
                  <option value="late_drop">Late Drop (12:30 AM)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700">
                  Prep Time (mins)
                </label>
                <input
                  type="number"
                  value={prepTimeMins}
                  onChange={(e) => setPrepTimeMins(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700">
                  Dietary
                </label>
                <select
                  value={isVeg ? 'veg' : 'nonveg'}
                  onChange={(e) => setIsVeg(e.target.value === 'veg')}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
                >
                  <option value="veg">Vegetarian</option>
                  <option value="nonveg">Non-Vegetarian</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Select Eligible Ingredients Only
              </h3>
              <div className="mt-2 space-y-2">
                {myInventory.map((item) => {
                  const { eligible, reasons } = computeEligibility(
                    item,
                    item.checklist,
                    clock.nowMs
                  );
                  const disabled = !eligible;
                  const checked = selectedIngIds.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-xs ${
                        disabled
                          ? 'cursor-not-allowed border-red-100 bg-zinc-50 text-zinc-500'
                          : 'cursor-pointer border-zinc-200 hover:bg-zinc-50'
                      }`}
                    >
                      <span className="flex items-start gap-2">
                        <input
                          type="checkbox"
                          disabled={disabled}
                          checked={checked}
                          onChange={() => toggleIngredient(item.id)}
                          className="mt-0.5 accent-[#FC8019]"
                        />
                        <span>
                          <span className="font-semibold text-zinc-800">{item.name}</span>{' '}
                          <span>
                            ({item.quantity} {item.unit})
                          </span>
                          {disabled && reasons.length > 0 && (
                            <span className="mt-0.5 block text-[11px] font-medium text-red-700">
                              Blocked: {reasons.join(' · ')}
                            </span>
                          )}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 text-[11px] font-semibold ${
                          disabled ? 'text-red-700' : 'text-[#1BA672]'
                        }`}
                      >
                        {disabled ? 'Not eligible' : 'Eligible'}
                      </span>
                    </label>
                  );
                })}
              </div>
              {stepError && (
                <div className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  {stepError}
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700">
                  Portions to Release
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={totalPortions}
                  onChange={(e) => setTotalPortions(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700">
                  Allergens (comma-separated)
                </label>
                <input
                  type="text"
                  value={allergensText}
                  onChange={(e) => setAllergensText(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700">
                  Reference Menu Price (₹)
                </label>
                <input
                  type="number"
                  value={referencePrice}
                  onChange={(e) => setReferencePrice(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
                />
                {selectedDish && (
                  <p className="mt-1 text-[11px] text-zinc-500">
                    Menu price last changed: {selectedDish.menuPriceLastChangedAt} (14-day lock check)
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-700">
                  Night Drop Price (₹)
                </label>
                <input
                  type="number"
                  value={nightDropPrice}
                  onChange={(e) => setNightDropPrice(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="rounded-xl bg-zinc-50 p-4 text-xs">
              <div className="font-bold text-[#1B1B1F]">
                Projected Per-Order Contribution (Simulated)
              </div>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-white p-3">
                  <div className="text-zinc-500">Restaurant Contribution</div>
                  <div
                    className={`mt-1 font-display text-lg font-extrabold ${
                      contrib.restaurantContribution < state.config.minContributionFloor
                        ? 'text-red-600'
                        : 'text-[#1BA672]'
                    }`}
                  >
                    ₹{contrib.restaurantContribution}
                  </div>
                </div>
                <div className="rounded-lg bg-white p-3">
                  <div className="text-zinc-500">Platform Contribution</div>
                  <div className="mt-1 font-display text-lg font-extrabold text-[#1B1B1F]">
                    ₹{contrib.platformContribution}
                  </div>
                </div>
              </div>
              {contrib.restaurantContribution < state.config.minContributionFloor && (
                <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
                  This price leaves your kitchen ₹{contrib.restaurantContribution} per order, below the ₹
                  {state.config.minContributionFloor} minimum. Raise the Night Drop price or the rules check will block publishing.
                </p>
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-zinc-700">
                FSSAI Licence Number (Simulated)
              </label>
              <input
                type="text"
                value={fssaiInput}
                onChange={(e) => setFssaiInput(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs">
              <input
                type="checkbox"
                checked={safetyConfirmed}
                onChange={(e) => setSafetyConfirmed(e.target.checked)}
                className="mt-0.5 accent-[#1BA672]"
              />
              <span className="font-medium text-emerald-950">
                I declare that all selected ingredients are stored safely, within use-by, and this Night Box will be <strong>made fresh from leftover ingredients</strong> only after an order is accepted.
              </span>
            </label>

            {publishResult && !publishResult.valid && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
                <div className="flex items-center gap-1.5 font-bold">
                  <XCircle className="h-4 w-4 text-red-600" />
                  Blocked — Fix before publishing
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {publishResult.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    setPublishResult(null);
                    setStep(1);
                  }}
                  className="mt-3 rounded-lg bg-red-600 px-3 py-1.5 font-bold text-white"
                >
                  Fix and resubmit
                </button>
              </div>
            )}

            {publishResult?.warnings?.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <AlertTriangle className="mr-1 inline h-4 w-4 text-amber-600" />
                {publishResult.warnings[0]}
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-4">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep(step - 1)}
            className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-bold text-zinc-700 disabled:opacity-40"
          >
            Previous
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="rounded-xl bg-[#FC8019] px-5 py-2 text-xs font-bold text-night hover:bg-[#E66E0D]"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePublish}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1BA672] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#168F61]"
            >
              <ShieldCheck className="h-4 w-4" />
              Run Rules Check &amp; Publish
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
