import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SPRING_HIGHLIGHTS, formatNpr } from '../data/fragrances';
import { useEscape } from '../hooks/useEscape';
import type { CartItem } from '../types/fragrance';
import { BottleVisual } from './BottleVisual';
import { CardStack } from './fx/CardStack';
import { Checkbox } from './fx/Checkbox';
import { burstConfetti } from './fx/confetti';
import { PopNumber } from './fx/PopNumber';
import { SuccessCheck } from './fx/SuccessCheck';
import { TextSwap } from './fx/TextSwap';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
  onBrowse: () => void;
}

const FREE_DELIVERY_THRESHOLD = 15000;
const CONFIRMATION_MS = 1900;

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
  onBrowse,
}: CartDrawerProps) {
  const [giftWrap, setGiftWrap] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);
  useEscape(open && !confirming, onClose);

  const subtotal = items.reduce(
    (sum, item) => sum + item.priceNpr * item.quantity,
    0,
  );
  const deliveryProgress = Math.min(1, subtotal / FREE_DELIVERY_THRESHOLD);
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const handleCheckout = (button: HTMLButtonElement) => {
    setConfirming(true);
    burstConfetti(button);
    timerRef.current = window.setTimeout(() => {
      setConfirming(false);
      onCheckout();
    }, CONFIRMATION_MS);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={confirming ? undefined : onClose}
            className="fixed inset-0 z-50 bg-navy-deep/70"
          />

          <motion.aside
            key="drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            className="fixed top-0 right-0 z-50 flex h-svh w-full max-w-md flex-col bg-raised shadow-overlay"
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-ink">
                <ShoppingBag className="h-[18px] w-[18px]" aria-hidden="true" />
                Your Scent Bag
              </h2>
              <button
                type="button"
                autoFocus
                onClick={onClose}
                disabled={confirming}
                aria-label="Close bag"
                className="grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div data-lenis-prevent className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex min-h-full flex-col items-center justify-center text-center">
                  <CardStack
                    images={SPRING_HIGHLIGHTS.slice(0, 3).map((item) => item.image)}
                  />
                  <p className="mt-8 font-display text-xl font-bold text-ink">
                    Your bag is empty
                  </p>
                  <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed font-medium text-muted">
                    Explore our seasonal highlights or curated essentials to add a
                    signature fragrance.
                  </p>
                  <button
                    type="button"
                    onClick={onBrowse}
                    className="mt-5 h-[39px] rounded-md bg-action px-6 text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover"
                  >
                    Browse best sales
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map(({ key, fragrance, quantity, sizeLabel, priceNpr, atomizer }) => (
                    <li
                      key={key}
                      className="flex gap-4 on-light rounded-lg bg-paper p-3"
                    >
                      <span className="h-20 w-24 shrink-0 overflow-hidden rounded-md bg-well">
                        <BottleVisual
                          src={fragrance.image}
                          alt=""
                          brand={fragrance.brand}
                          name={fragrance.name}
                        />
                      </span>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-ochre uppercase">
                              {fragrance.brand}
                            </p>
                            <p className="font-display text-base leading-tight font-semibold text-ink">
                              {fragrance.name}
                            </p>
                            <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
                              {sizeLabel}
                              {atomizer && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span
                                    aria-hidden="true"
                                    className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10"
                                    style={{ backgroundColor: atomizer.color }}
                                  />
                                  {atomizer.label}
                                </>
                              )}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemove(key)}
                            disabled={confirming}
                            aria-label={`Remove ${fragrance.name}`}
                            className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-navy/10 hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-md border border-line">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(key, -1)}
                              disabled={confirming}
                              aria-label={`One fewer ${fragrance.name}`}
                              className="grid h-7 w-7 place-items-center text-ink hover:bg-navy/10"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-6 text-center text-[13px] font-bold text-ink">
                              <PopNumber value={quantity} />
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(key, 1)}
                              disabled={confirming}
                              aria-label={`One more ${fragrance.name}`}
                              className="grid h-7 w-7 place-items-center text-ink hover:bg-navy/10"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <PopNumber
                            value={formatNpr(priceNpr * quantity)}
                            className="text-[13px] font-bold text-ink"
                          />
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-line bg-navy-deep px-6 py-5">
                <p className="text-xs font-medium text-muted">
                  {remainingForFreeDelivery === 0 ? (
                    <span className="font-semibold text-success">
                      Complimentary Kathmandu express delivery unlocked
                    </span>
                  ) : (
                    <>
                      Add{' '}
                      <strong className="text-ink">
                        {formatNpr(remainingForFreeDelivery)}
                      </strong>{' '}
                      more for complimentary express delivery
                    </>
                  )}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: deliveryProgress }}
                    transition={{ duration: 0.4 }}
                    className="h-full origin-left bg-sand"
                  />
                </div>

                <div className="mt-4">
                  <Checkbox
                    checked={giftWrap}
                    onChange={setGiftWrap}
                    label="Add complimentary gift wrap"
                  />
                </div>

                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="font-medium text-muted">Subtotal</span>
                  <PopNumber
                    value={formatNpr(subtotal)}
                    className="text-base font-bold text-ink"
                  />
                </div>
                <button
                  type="button"
                  disabled={confirming}
                  onClick={(e) => handleCheckout(e.currentTarget)}
                  className="mt-4 flex h-12 w-full items-center justify-center rounded-md bg-action text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover disabled:hover:bg-action"
                >
                  <TextSwap swapKey={confirming ? 'done' : 'idle'}>
                    {confirming ? (
                      <>
                        <SuccessCheck />
                        Request received
                      </>
                    ) : (
                      'Proceed to checkout'
                    )}
                  </TextSwap>
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
