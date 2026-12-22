import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Home,
  MessageCircle,
  Sofa,
  Sparkles,
  Building2,
} from 'lucide-react';
import {
  EXACT_PRICING,
  WHATSAPP_NUMBER_DISPLAY,
  buildBookingMessage,
  buildWhatsAppUrl,
  formatINR,
  type PropertySize,
  type PropertyType,
} from '../data/jalsaData';
import { Reveal } from './Reveal';

interface PriceCalculatorProps {
  propertySize: PropertySize | null;
  propertyType: PropertyType | null;
  onChangeSize: (size: PropertySize) => void;
  onChangeType: (type: PropertyType) => void;
}

const SIZES: { value: PropertySize; label: string; detail: string }[] = [
  { value: '1 BHK', label: '1 BHK', detail: 'Compact apartment' },
  { value: '2 BHK', label: '2 BHK', detail: 'Standard family home' },
  { value: '3 BHK', label: '3 BHK', detail: 'Spacious residence' },
  { value: '4 BHK', label: '4 BHK', detail: 'Large luxury home' },
];

const TYPES: {
  value: PropertyType;
  label: string;
  detail: string;
  icon: 'sofa' | 'building';
}[] = [
  {
    value: 'Furnished',
    label: 'Furnished',
    detail: 'With furniture, beds, wardrobes & sofas',
    icon: 'sofa',
  },
  {
    value: 'Unfurnished',
    label: 'Unfurnished',
    detail: 'Empty apartment ready to move in or out',
    icon: 'building',
  },
];

export function PriceCalculator({
  propertySize,
  propertyType,
  onChangeSize,
  onChangeType,
}: PriceCalculatorProps) {
  const [location, setLocation] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [copied, setCopied] = useState(false);
  const [showValidation, setShowValidation] = useState(false);

  const step1Ref = useRef<HTMLDivElement | null>(null);
  const step2Ref = useRef<HTMLDivElement | null>(null);
  const step3Ref = useRef<HTMLDivElement | null>(null);
  const addressRef = useRef<HTMLInputElement | null>(null);
  const dateRef = useRef<HTMLInputElement | null>(null);

  // Local calendar date (YYYY-MM-DD) so min date is accurate in user's timezone
  const now = new Date();
  const todayISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;

  const sizeMissing = propertySize === null;
  const typeMissing = propertyType === null;
  const addressMissing = location.trim() === '';
  const isPastDate = preferredDate.trim() !== '' && preferredDate < todayISO;
  const dateMissing = preferredDate.trim() === '' || isPastDate;
  const isComplete =
    !sizeMissing && !typeMissing && !addressMissing && !dateMissing;

  const scrollToStep = (el: HTMLElement | null, focusTarget?: HTMLElement | null) => {
    if (!el) return;
    window.setTimeout(() => {
      const header = document.querySelector('header');
      const headerHeight = header ? header.getBoundingClientRect().height : 72;
      const offset = headerHeight + 16;
      const targetTop = el.getBoundingClientRect().top + window.scrollY - offset;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
      if (focusTarget) {
        window.setTimeout(() => {
          focusTarget.focus({ preventScroll: true });
        }, prefersReduced ? 0 : 350);
      }
    }, 90);
  };

  const handleSelectSize = (size: PropertySize) => {
    onChangeSize(size);
    scrollToStep(step2Ref.current);
  };

  const handleSelectType = (type: PropertyType) => {
    onChangeType(type);
    scrollToStep(propertySize ? step3Ref.current : step1Ref.current);
  };

  const handleIncompleteClick = () => {
    setShowValidation(true);
    if (sizeMissing) {
      scrollToStep(step1Ref.current);
    } else if (typeMissing) {
      scrollToStep(step2Ref.current);
    } else if (addressMissing) {
      scrollToStep(addressRef.current, addressRef.current);
    } else if (dateMissing) {
      scrollToStep(dateRef.current, dateRef.current);
    }
  };

  const totalPrice =
    propertySize && propertyType ? EXACT_PRICING[propertySize][propertyType] : null;
  const formattedPrice = totalPrice !== null ? formatINR(totalPrice) : null;
  const message =
    propertySize && propertyType
      ? buildBookingMessage({
          property: propertySize,
          propertyType,
          location,
          preferredDate,
        })
      : '';
  const whatsappUrl = isComplete ? buildWhatsAppUrl(message) : '#pricing';

  const handleCopy = async () => {
    if (!isComplete) return;
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="pricing"
      className="relative py-20 sm:py-28 bg-[#051329] text-white overflow-hidden"
    >
      {/* Subtle Brand Radial Ambient Light */}
      <div
        className="absolute top-0 right-0 w-[40rem] h-[40rem] rounded-full bg-[#0066E0]/16 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 left-0 w-[34rem] h-[34rem] rounded-full bg-[#00BCE8]/12 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="max-w-2xl pb-12">
            <p className="text-sm font-semibold text-[#7AEFFF] mb-2">
              Interactive Price Calculator
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-white tracking-tight leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              Get your exact cleaning price in seconds
            </h2>
            <p className="mt-4 text-base text-white/75 leading-relaxed">
              Select your property size and furnishing type below. No extra fees, no hidden add-ons — just clear flat pricing ready to book on WhatsApp.
            </p>
          </div>
        </Reveal>

        <div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Selection Controls */}
            <div className="lg:col-span-7 flex flex-col gap-9">
              {/* Step 1: Property Size */}
              <div ref={step1Ref} className="scroll-mt-24">
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-white text-xs font-bold transition-colors ${
                      showValidation && sizeMissing ? 'bg-red-500' : 'bg-[#0066E0]'
                    }`}
                  >
                    1
                  </span>
                  <h3 className="font-display text-xl font-semibold text-white">
                    Select property size <span className="text-[#7AEFFF]">*</span>
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SIZES.map((item) => {
                    const active = propertySize === item.value;
                    const invalid = showValidation && sizeMissing;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => handleSelectSize(item.value)}
                        aria-pressed={active}
                        className={`relative text-left p-5 rounded-2xl border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29E3FF] ${
                          active
                            ? 'bg-[#0C2D5E] border-[#29E3FF] shadow-[0_0_0_1px_rgba(41,227,255,0.4),0_14px_30px_rgba(0,102,224,0.28)]'
                            : invalid
                              ? 'bg-[#2B1020]/55 border-red-400/90 ring-1 ring-red-400/50 hover:border-red-300'
                              : 'bg-[#082042]/75 border-white/12 hover:border-[#1B88FF]/60 hover:bg-[#0A264E]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <Home
                            className={`w-5 h-5 ${
                              active
                                ? 'text-[#29E3FF]'
                                : invalid
                                  ? 'text-red-300'
                                  : 'text-white/55'
                            }`}
                          />
                          <span
                            className={`inline-flex items-center justify-center w-5 h-5 rounded-full border transition-colors ${
                              active
                                ? 'bg-[#29E3FF] border-[#29E3FF] text-[#051329]'
                                : invalid
                                  ? 'border-red-400/80 bg-transparent'
                                  : 'border-white/25 bg-transparent'
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>
                        </div>
                        <p className="font-display text-2xl font-bold text-white tracking-tight">
                          {item.label}
                        </p>
                        <div className="mt-2 space-y-1 text-sm font-medium text-[#7AEFFF] tabular-nums">
                          <p>
                            Unfurnished: {formatINR(EXACT_PRICING[item.value].Unfurnished)}
                          </p>
                          <p>
                            Furnished: {formatINR(EXACT_PRICING[item.value].Furnished)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
                {showValidation && sizeMissing && (
                  <p className="mt-2 text-xs font-medium text-red-400" role="alert">
                    Please select your BHK size.
                  </p>
                )}
              </div>

              {/* Step 2: Property Type */}
              <div ref={step2Ref} className="scroll-mt-24">
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-white text-xs font-bold transition-colors ${
                      showValidation && typeMissing ? 'bg-red-500' : 'bg-[#0066E0]'
                    }`}
                  >
                    2
                  </span>
                  <h3 className="font-display text-xl font-semibold text-white">
                    Select property type <span className="text-[#7AEFFF]">*</span>
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {TYPES.map((item) => {
                    const active = propertyType === item.value;
                    const invalid = showValidation && typeMissing;
                    const priceForChoice = propertySize
                      ? formatINR(EXACT_PRICING[propertySize][item.value])
                      : null;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => handleSelectType(item.value)}
                        aria-pressed={active}
                        className={`relative text-left p-5 sm:p-6 rounded-2xl border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29E3FF] ${
                          active
                            ? 'bg-[#0C2D5E] border-[#29E3FF] shadow-[0_0_0_1px_rgba(41,227,255,0.4),0_14px_30px_rgba(0,102,224,0.28)]'
                            : invalid
                              ? 'bg-[#2B1020]/55 border-red-400/90 ring-1 ring-red-400/50 hover:border-red-300'
                              : 'bg-[#082042]/75 border-white/12 hover:border-[#1B88FF]/60 hover:bg-[#0A264E]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-3">
                          {item.icon === 'sofa' ? (
                            <Sofa
                              className={`w-5 h-5 ${
                                active
                                  ? 'text-[#29E3FF]'
                                  : invalid
                                    ? 'text-red-300'
                                    : 'text-white/55'
                              }`}
                            />
                          ) : (
                            <Building2
                              className={`w-5 h-5 ${
                                active
                                  ? 'text-[#29E3FF]'
                                  : invalid
                                    ? 'text-red-300'
                                    : 'text-white/55'
                              }`}
                            />
                          )}
                          <span
                            className={`inline-flex items-center justify-center w-5 h-5 rounded-full border transition-colors ${
                              active
                                ? 'bg-[#29E3FF] border-[#29E3FF] text-[#051329]'
                                : invalid
                                  ? 'border-red-400/80 bg-transparent'
                                  : 'border-white/25 bg-transparent'
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="font-display text-xl font-bold text-white">
                            {item.label}
                          </p>
                          <p className="font-display text-base font-bold text-[#7AEFFF] tabular-nums">
                            {priceForChoice ?? 'Select BHK'}
                          </p>
                        </div>
                        <p className="mt-1.5 text-sm text-white/65 leading-snug">
                          {item.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
                {showValidation && typeMissing && (
                  <p className="mt-2 text-xs font-medium text-red-400" role="alert">
                    Please select Furnished or Unfurnished.
                  </p>
                )}
              </div>

              {/* Step 3: Mandatory Address, Date & Book Now Button */}
              <div
                ref={step3Ref}
                className="pt-6 border-t border-white/10 scroll-mt-24"
              >
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-white text-xs font-bold transition-colors ${
                      showValidation && (addressMissing || dateMissing)
                        ? 'bg-red-500'
                        : 'bg-[#0066E0]'
                    }`}
                  >
                    3
                  </span>
                  <h3 className="font-display text-xl font-semibold text-white">
                    Booking details <span className="text-[#7AEFFF]">*</span>
                  </h3>
                </div>
                <p className="text-sm text-white/65 mb-4">
                  Enter your full address and preferred cleaning date to activate your WhatsApp booking.
                </p>

                <div className="flex flex-col gap-4">
                  <label className="block">
                    <span className="block text-xs font-medium text-white/75 mb-1.5">
                      Full Address <span className="text-[#7AEFFF]">*</span>
                    </span>
                    <input
                      ref={addressRef}
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Flat no., building name, street, area, landmark"
                      aria-invalid={showValidation && addressMissing}
                      className={`w-full px-4 py-3 rounded-xl bg-[#082042] border text-sm text-white placeholder:text-white/35 focus:outline-none transition-colors scroll-mt-24 ${
                        showValidation && addressMissing
                          ? 'border-red-400 ring-1 ring-red-400/60 focus:border-red-400 focus:ring-red-400'
                          : 'border-white/15 focus:border-[#29E3FF] focus:ring-1 focus:ring-[#29E3FF]'
                      }`}
                    />
                    {showValidation && addressMissing && (
                      <span className="block mt-1.5 text-xs font-medium text-red-400" role="alert">
                        Please enter your full address.
                      </span>
                    )}
                  </label>

                  <div>
                    <label className="block">
                      <span className="block text-xs font-medium text-white/75 mb-1.5">
                        Preferred Cleaning Date <span className="text-[#7AEFFF]">*</span>
                      </span>
                      <input
                        ref={dateRef}
                        type="date"
                        required
                        min={todayISO}
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        aria-invalid={(showValidation && dateMissing) || isPastDate}
                        className={`w-full px-4 py-3 rounded-xl bg-[#082042] border text-sm text-white [color-scheme:dark] focus:outline-none transition-colors scroll-mt-24 ${
                          (showValidation && dateMissing) || isPastDate
                            ? 'border-red-400 ring-1 ring-red-400/60 focus:border-red-400 focus:ring-red-400'
                            : 'border-white/15 focus:border-[#29E3FF] focus:ring-1 focus:ring-[#29E3FF]'
                        }`}
                      />
                    </label>
                    {isPastDate ? (
                      <p className="mt-1.5 text-xs font-medium text-red-400" role="alert">
                        Past dates are not allowed. Please select today or a future date.
                      </p>
                    ) : (
                      showValidation &&
                      dateMissing && (
                        <p className="mt-1.5 text-xs font-medium text-red-400" role="alert">
                          Please select your preferred cleaning date.
                        </p>
                      )
                    )}

                    {/* Book Now Button directly below Preferred Cleaning Date */}
                    <div className="mt-4">
                      {isComplete ? (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-shimmer animate-btn-glow w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-full bg-[#0070F3] hover:bg-[#005CE0] text-white font-semibold text-base ring-2 ring-[#29E3FF]/75 transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#29E3FF]"
                        >
                          <MessageCircle className="w-5 h-5 text-[#7AEFFF]" />
                          <span>Book Now</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          aria-disabled="true"
                          onClick={handleIncompleteClick}
                          className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-full bg-[#A8D1FC] text-white/95 font-semibold text-base cursor-not-allowed select-none transition-colors hover:bg-[#9CC9FB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                        >
                          <MessageCircle className="w-5 h-5 text-white/80" />
                          <span>Book Now</span>
                        </button>
                      )}

                      {showValidation && !isComplete && (
                        <p
                          role="alert"
                          className="mt-2.5 text-sm font-medium text-red-400 text-center"
                        >
                          Please fill in all required details to book cleaning.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Estimate Summary Card */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="flex flex-col flex-1 rounded-3xl bg-white text-[#051329] p-6 sm:p-8 shadow-[0_24px_60px_rgba(3,13,28,0.45)]">
                <div className="flex items-center justify-between pb-5 border-b border-[#E2EBF5]">
                  <div>
                    <p className="text-xs font-semibold text-[#0066E0] tracking-wide">
                      Instant Estimate
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#051329] mt-0.5">
                      Your Cleaning Summary
                    </h3>
                  </div>
                  <Sparkles className="w-6 h-6 text-[#00BCE8] shrink-0" />
                </div>

                {/* Selected Details */}
                <dl className="mt-6 space-y-3.5 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-[#4A607D]">Selected BHK</dt>
                    <dd
                      className={`font-display text-base ${
                        propertySize
                          ? 'font-bold text-[#051329]'
                          : 'font-medium text-[#7C8FA6]'
                      }`}
                    >
                      {propertySize ?? 'Not selected'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#4A607D]">Property Type</dt>
                    <dd
                      className={`font-display text-base ${
                        propertyType
                          ? 'font-bold text-[#051329]'
                          : 'font-medium text-[#7C8FA6]'
                      }`}
                    >
                      {propertyType ?? 'Not selected'}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-[#4A607D] shrink-0">Full Address</dt>
                    <dd
                      className={`text-right break-words ${
                        location.trim()
                          ? 'font-medium text-[#051329]'
                          : 'font-medium text-[#7C8FA6]'
                      }`}
                    >
                      {location.trim() || 'Not entered'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#4A607D]">Preferred Date</dt>
                    <dd
                      className={`tabular-nums ${
                        preferredDate && !isPastDate
                          ? 'font-medium text-[#051329]'
                          : isPastDate
                            ? 'font-medium text-red-600'
                            : 'font-medium text-[#7C8FA6]'
                      }`}
                    >
                      {preferredDate
                        ? isPastDate
                          ? 'Invalid past date'
                          : preferredDate
                        : 'Not selected'}
                    </dd>
                  </div>
                </dl>

                {/* Total Animated Price */}
                <div className="mt-6 py-6 border-t border-b border-[#E2EBF5] flex flex-col items-start">
                  <span className="text-xs font-semibold text-[#4A607D]">
                    Estimated Cleaning Price
                  </span>
                  {formattedPrice ? (
                    <span
                      key={`${propertySize}-${propertyType}`}
                      className="mt-1 font-display text-4xl sm:text-5xl font-extrabold text-[#0052B8] tracking-tight tabular-nums animate-price-pop"
                    >
                      {formattedPrice}
                    </span>
                  ) : (
                    <span className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#7C8FA6] tracking-tight">
                      Select options to view price
                    </span>
                  )}
                </div>

                {/* Live WhatsApp Message Preview */}
                <div className="mt-5">
                  <p className="text-xs font-medium text-[#4A607D] mb-2">
                    WhatsApp message preview
                  </p>
                  {isComplete ? (
                    <pre className="p-3.5 rounded-xl bg-[#F4F8FC] border border-[#DCE7F4] text-xs font-sans text-[#1E3554] whitespace-pre-wrap leading-relaxed">
                      {message}
                    </pre>
                  ) : (
                    <p className="p-3.5 rounded-xl bg-[#F4F8FC] border border-[#DCE7F4] text-xs text-[#6B7E96] leading-relaxed">
                      Complete all 4 required fields — BHK size, property type, full address, and preferred cleaning date — to unlock your WhatsApp booking message.
                    </p>
                  )}
                </div>

                {/* Copy & WhatsApp Number */}
                <div className="mt-auto pt-6 space-y-3">
                  <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!isComplete}
                    className={`w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border text-sm font-medium transition-colors ${
                      isComplete
                        ? 'border-[#D8E5F3] bg-white hover:bg-[#F4F8FC] text-[#0A1D37] cursor-pointer'
                        : 'border-[#E5EEF7] bg-[#F8FBFF] text-[#8DA0B8] cursor-not-allowed'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#0066E0]" />
                        <span>Message copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy booking message</span>
                      </>
                    )}
                  </button>

                  <p className="text-center text-xs text-[#4A607D]">
                    WhatsApp: <span className="font-semibold text-[#051329] tabular-nums">{WHATSAPP_NUMBER_DISPLAY}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Clean Transparent Rate Overview Table */}
          <div className="mt-12 rounded-2xl border border-white/12 bg-[#082042]/60 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-white/65">
                    <th className="py-3.5 px-5 font-medium">Property Size</th>
                    <th className="py-3.5 px-5 font-medium">Unfurnished</th>
                    <th className="py-3.5 px-5 font-medium">Furnished</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-white">
                  {SIZES.map((s) => (
                    <tr
                      key={s.value}
                      className={`transition-colors ${
                        propertySize === s.value ? 'bg-[#0C2D5E]/80' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <td className="py-3.5 px-5 font-display font-semibold">
                        {s.label}
                      </td>
                      <td className="py-3.5 px-5 tabular-nums text-white/90">
                        <button
                          type="button"
                          onClick={() => {
                            onChangeSize(s.value);
                            onChangeType('Unfurnished');
                          }}
                          className={`cursor-pointer hover:text-[#7AEFFF] transition-colors ${
                            propertySize === s.value && propertyType === 'Unfurnished'
                              ? 'text-[#29E3FF] font-bold underline underline-offset-4'
                              : ''
                          }`}
                        >
                          {formatINR(EXACT_PRICING[s.value].Unfurnished)}
                        </button>
                      </td>
                      <td className="py-3.5 px-5 tabular-nums text-white/90">
                        <button
                          type="button"
                          onClick={() => {
                            onChangeSize(s.value);
                            onChangeType('Furnished');
                          }}
                          className={`cursor-pointer hover:text-[#7AEFFF] transition-colors ${
                            propertySize === s.value && propertyType === 'Furnished'
                              ? 'text-[#29E3FF] font-bold underline underline-offset-4'
                              : ''
                          }`}
                        >
                          {formatINR(EXACT_PRICING[s.value].Furnished)}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
