import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatNpr } from '../data/fragrances';
import type { CartItem } from '../types/fragrance';
import { BottleVisual } from './BottleVisual';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
}

const FREE_DELIVERY_THRESHOLD = 15000;

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.fragrance.priceNpr * item.quantity,
    0,
  );
  const deliveryProgress = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            aria-label="Shopping Bag"
            className="fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-md flex-col bg-[#FAF8F5] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E7DFD2] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-[#8F6523]" />
                <h2 className="font-serif text-xl font-medium text-[#1C1A17]">
                  Your Scent Bag
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close bag"
                className="rounded-full p-1.5 text-[#5D564E] transition hover:bg-[#EFEAE1] hover:text-[#1C1A17]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div data-lenis-prevent className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EFEAE1] text-[#8F6523]">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <p className="mt-4 font-serif text-xl text-[#1C1A17]">
                    Your bag is empty
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#6E665C]">
                    Explore our Spring curation or Curated Essentials to add a
                    signature fragrance.
                  </p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map(({ fragrance, quantity }) => (
                    <li
                      key={fragrance.id}
                      className="flex gap-4 border border-[#E9E1D4] bg-white p-3"
                    >
                      <div className="h-20 w-16 shrink-0 bg-[#F7F3EC] p-1">
                        <BottleVisual
                          src={fragrance.image}
                          alt={fragrance.name}
                          brand={fragrance.brand}
                          name={fragrance.name}
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-semibold tracking-wider text-[#A87628] uppercase">
                              {fragrance.brand}
                            </p>
                            <p className="font-serif text-base font-medium text-[#1C1A17]">
                              {fragrance.name}
                            </p>
                            <p className="text-[11px] text-[#7A7267]">
                              {fragrance.volume}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemove(fragrance.id)}
                            aria-label={`Remove ${fragrance.name}`}
                            className="text-[#9A9084] transition hover:text-[#B5382C]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#E4DBCC]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(fragrance.id, -1)}
                              aria-label="Decrease quantity"
                              className="px-2 py-1 text-[#4E473F] hover:bg-[#FAF8F5]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium text-[#1C1A17]">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(fragrance.id, 1)}
                              aria-label="Increase quantity"
                              className="px-2 py-1 text-[#4E473F] hover:bg-[#FAF8F5]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="text-xs font-semibold text-[#1C1A17]">
                            {formatNpr(fragrance.priceNpr * quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#E7DFD2] bg-white px-6 py-5">
                <div className="mb-4">
                  <div className="flex items-center justify-between text-[11px] text-[#5C554C]">
                    {remainingForFreeDelivery === 0 ? (
                      <span className="font-medium text-[#284E36]">
                        Complimentary Kathmandu express delivery unlocked
                      </span>
                    ) : (
                      <span>
                        Add{' '}
                        <strong className="text-[#1C1A17]">
                          {formatNpr(remainingForFreeDelivery)}
                        </strong>{' '}
                        more for complimentary express delivery
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE1]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${deliveryProgress}%` }}
                      transition={{ duration: 0.4 }}
                      className="h-full bg-[#C49343]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#6E665C]">Subtotal</span>
                  <span className="font-semibold text-[#1C1A17]">
                    {formatNpr(subtotal)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#8C8378]">
                  Complimentary luxury gift wrap &amp; 2 discovery samples included.
                </p>
                <button
                  type="button"
                  onClick={onCheckout}
                  className="mt-4 w-full bg-[#0B192C] py-3 text-[11px] font-semibold tracking-[0.18em] text-white uppercase transition hover:bg-[#8F6523]"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

