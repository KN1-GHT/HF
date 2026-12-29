import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Minus, Plus, ShoppingCart, Sparkles, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  errorMessage,
  placeOrder,
  type OrderDetails,
  type OrderLookup,
} from '../data/api';
import { SPRING_HIGHLIGHTS, formatNpr } from '../data/fragrances';
import { boxItem, describeScents, rewardItem } from '../data/bag';
import { PREMIUM_BOX } from '../data/premiumBox';
import {
  bestUse,
  fromBazaarPoints,
  pointsEarnedBy,
  rewardPointsIn,
  toBazaarPoints,
  type BazaarReward,
} from '../data/rewards';
import { refreshAccount, useAccount } from '../hooks/useAccount';
import { hasStockFor, refreshStock, useLowStock } from '../hooks/useStock';
import { useEscape } from '../hooks/useEscape';
import type { CartItem } from '../types/fragrance';
import { BottleVisual } from './BottleVisual';
import { CHECKOUT_FORM_ID, CheckoutForm } from './CheckoutForm';
import { CardStack } from './fx/CardStack';
import { Checkbox } from './fx/Checkbox';
import { burstConfetti } from './fx/confetti';
import { PopNumber } from './fx/PopNumber';
import { SuccessCheck } from './fx/SuccessCheck';
import { TextSwap } from './fx/TextSwap';
import { GoogleSignIn } from './GoogleSignIn';
import { PointsChoice, type PointsUse } from './PointsChoice';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onAddReward: (reward: BazaarReward) => void;
  /** Called once the server has saved the order. */
  onOrderPlaced: (order: OrderLookup) => void;
  onTrackOrder: () => void;
  onBrowse: () => void;
}

const FREE_DELIVERY_THRESHOLD = 15000;

const EMPTY_DETAILS: OrderDetails = {
  name: '',
  phone: '',
  city: '',
  address: '',
  note: '',
};

const PRIMARY_BUTTON =
  'flex h-12 w-full items-center justify-center rounded-md bg-action text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover disabled:opacity-50 disabled:hover:bg-action';

interface CheckoutState {
  /** Whose details these are, so the next person to sign in does not see them. */
  email: string;
  details: OrderDetails;
  pointsUse: PointsUse;
}

interface OrderReceivedProps {
  reference: string;
  onTrack: () => void;
  onClose: () => void;
}

function OrderReceived({ reference, onTrack, onClose }: OrderReceivedProps) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center text-center text-ink">
      <SuccessCheck className="h-14 w-14 text-success" />
      <h3
        ref={(heading) => heading?.focus()}
        tabIndex={-1}
        className="mt-5 font-display text-3xl outline-none"
      >
        Order received
      </h3>
      <p className="mt-3 text-[13px] font-medium text-muted">Your order number</p>
      <p className="mt-1 text-xl font-bold tracking-wider select-all">{reference}</p>
      <p className="mt-4 max-w-xs text-[13px] leading-relaxed font-medium text-muted">
        Please keep this number to track your order. We will call you to confirm delivery
        and payment.
      </p>
      <button type="button" onClick={onTrack} className={`mt-7 max-w-60 ${PRIMARY_BUTTON}`}>
        Track your order
      </button>
      <button
        type="button"
        onClick={onClose}
        className="mt-3 h-11 px-4 text-[13px] font-semibold text-ink underline-offset-4 hover:underline"
      >
        Continue shopping
      </button>
    </div>
  );
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onAddReward,
  onOrderPlaced,
  onTrackOrder,
  onBrowse,
}: CartDrawerProps) {
  // Costs extra, so it is only ever added by the customer.
  const [premiumBox, setPremiumBox] = useState(false);
  const [enteringDetails, setEnteringDetails] = useState(false);
  const { account } = useAccount();
  const [form, setForm] = useState<CheckoutState | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const pointsRef = useRef<HTMLDivElement>(null);
  useEscape(open && !sending, onClose);

  // Always open on the bag itself, not on where the last visit ended.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setEnteringDetails(false);
      setError(null);
      setReference(null);
    }
  }

  const hasItems = items.length > 0;
  useEffect(() => {
    // Also starts a sleeping server while the customer is still looking at their bag.
    if (open && hasItems) refreshStock();
  }, [open, hasItems]);

  const itemsTotal = items.reduce((sum, item) => sum + item.priceNpr * item.quantity, 0);
  /** Everything the order comes to, before any cashback. */
  const subtotal = itemsTotal + (premiumBox ? PREMIUM_BOX.priceNpr : 0);
  const checkout: CheckoutState | null =
    account &&
    (form?.email === account.email
      ? form
      : {
          email: account.email,
          details: { ...EMPTY_DETAILS, name: account.name },
          pointsUse: 'save',
        });
  /** What the rewards in the bag cost, in bazaar points. */
  const bazaarPoints = rewardPointsIn(items);
  const offer = account && bestUse(account.rewards, subtotal, bazaarPoints);
  // Rewards are paid for in points, so they need an account with enough of them.
  const rewardProblem =
    account && fromBazaarPoints(bazaarPoints) > account.rewards.balance
      ? `The rewards in your cart cost ${bazaarPoints.toLocaleString('en-NP')} bazaar points, and you have ${toBazaarPoints(account.rewards.balance).toLocaleString('en-NP')}. Please remove one.`
      : null;
  // Rewards in the bag already spend points, so saving them is not an option then.
  const pointsUse: PointsUse =
    checkout?.pointsUse === 'save' && bazaarPoints > 0 ? 'bazaar' : (checkout?.pointsUse ?? 'save');
  const discount = pointsUse === 'cashback' && offer ? offer.discountNpr : 0;
  const earns = pointsEarnedBy(subtotal - discount);
  const stock = useLowStock();
  const inStock = hasStockFor(stock, items);
  const canAddOne = (key: string) =>
    hasStockFor(
      stock,
      items.map((item) => (item.key === key ? { ...item, quantity: item.quantity + 1 } : item)),
    );

  const deliveryProgress = Math.min(1, itemsTotal / FREE_DELIVERY_THRESHOLD);
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - itemsTotal);

  const handleSubmit = async () => {
    if (sending || !account || !checkout) return;
    const { details } = checkout;
    setSending(true);
    setError(null);
    try {
      const placed = await placeOrder({
        items: premiumBox ? [...items, boxItem()] : items,
        details,
        rewards: pointsUse === 'cashback' ? account.rewards : null,
      });
      if (submitRef.current) burstConfetti(submitRef.current);
      setReference(placed.reference);
      setForm(null);
      setPremiumBox(false);
      onOrderPlaced({ reference: placed.reference, phone: details.phone });
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setSending(false);
      refreshStock();
      // The order changed their points, or failed because something else did.
      void refreshAccount();
    }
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
            onClick={sending ? undefined : onClose}
            className="fixed inset-0 z-50 bg-coal-deep/70"
          />

          <motion.aside
            key="drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            className="fixed top-0 right-0 z-50 flex h-svh w-full max-w-md flex-col bg-raised shadow-overlay"
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <h2 className="flex items-center gap-2.5 font-display text-2xl text-ink">
                <ShoppingCart className="h-[18px] w-[18px]" aria-hidden="true" />
                Your cart
              </h2>
              <button
                type="button"
                autoFocus
                onClick={onClose}
                disabled={sending}
                aria-label="Close cart"
                className="grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div data-lenis-prevent className="flex-1 overflow-y-auto px-6 py-5">
              {reference ? (
                <OrderReceived
                  reference={reference}
                  onTrack={onTrackOrder}
                  onClose={onClose}
                />
              ) : hasItems && enteringDetails ? (
                checkout ? (
                  <>
                    <CheckoutForm
                      email={checkout.email}
                      details={checkout.details}
                      onChange={(details) => setForm({ ...checkout, details })}
                      onSubmit={handleSubmit}
                      disabled={sending}
                    />
                    {account && offer && (
                      <div ref={pointsRef}>
                        <PointsChoice
                          value={pointsUse}
                          onChange={(use) => setForm({ ...checkout, pointsUse: use })}
                          disabled={sending}
                          balance={account.rewards.balance}
                          cashback={offer}
                          bagBazaarPoints={bazaarPoints}
                          earns={earns}
                          inStock={(reward) => hasStockFor(stock, [...items, rewardItem(reward)])}
                          onAddReward={onAddReward}
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex min-h-full flex-col items-center justify-center text-center">
                    <h3 className="font-display text-3xl text-ink">Sign in to order</h3>
                    <p className="mt-3 mb-7 max-w-xs text-[13px] leading-relaxed font-medium text-muted">
                      Your Gmail keeps your orders and reward points together. There is nothing to
                      pay now.
                    </p>
                    <GoogleSignIn />
                  </div>
                )
              ) : !hasItems ? (
                <div className="flex min-h-full flex-col items-center justify-center text-center">
                  <CardStack
                    images={SPRING_HIGHLIGHTS.slice(0, 3).map((item) => item.image)}
                  />
                  <p className="mt-8 font-display text-2xl text-ink">
                    Your cart is empty
                  </p>
                  <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed font-medium text-muted">
                    Explore our seasonal highlights or curated essentials to add a
                    signature product.
                  </p>
                  <button
                    type="button"
                    onClick={onBrowse}
                    className="mt-5 h-[39px] rounded-md bg-action px-6 text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover"
                  >
                    Browse best sellers
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map(({ key, product, quantity, sizeLabel, priceNpr, atomizer, scents, pointsCost }) => (
                    <li
                      key={key}
                      className="flex gap-4 on-light rounded-lg bg-paper p-3"
                    >
                      <span className="h-20 w-24 shrink-0 overflow-hidden max-[359px]:w-16 rounded-md bg-well">
                        <BottleVisual
                          src={product.image}
                          alt=""
                          brand={product.brand}
                          name={product.name}
                        />
                      </span>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-ochre uppercase">
                              {product.brand}
                            </p>
                            <p className="font-display text-lg leading-tight text-ink">
                              {product.name}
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
                            {scents && (
                              <p className="mt-0.5 text-xs font-medium text-muted">
                                {describeScents(scents)}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemove(key)}
                            aria-label={`Remove ${product.name}`}
                            className="tap-area grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-coal/10 hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-md border border-line">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(key, -1)}
                              aria-label={`One fewer ${product.name}`}
                              className="grid h-9 w-8 place-items-center text-ink hover:bg-coal/10 max-[359px]:w-7"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-6 text-center text-[13px] font-bold text-ink">
                              <PopNumber value={quantity} />
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(key, 1)}
                              disabled={!canAddOne(key)}
                              aria-label={`One more ${product.name}`}
                              className="grid h-9 w-8 place-items-center text-ink hover:bg-coal/10 disabled:opacity-30 max-[359px]:w-7"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <div className="flex flex-col items-end">
                            <PopNumber
                              value={
                                pointsCost !== undefined
                                  ? `${(pointsCost * quantity).toLocaleString('en-NP')} bazaar points`
                                  : formatNpr(priceNpr * quantity)
                              }
                              className="text-[13px] font-bold text-ink"
                            />
                            {pointsCost === undefined && (
                              <span className="text-xs font-semibold text-ochre">
                                +{pointsEarnedBy(priceNpr * quantity).toLocaleString('en-NP')} points
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {hasItems && (
              <div className="border-t border-line bg-coal-deep px-6 py-5">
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

                <div className="mt-4 flex flex-col items-start gap-3 empty:hidden" inert={sending}>
                  {!enteringDetails && (
                    <Checkbox
                      checked={premiumBox}
                      onChange={setPremiumBox}
                      className={`w-full rounded-lg border py-2 pr-2 pl-3 transition-colors ${
                        premiumBox ? 'border-sand bg-white/5' : 'border-line hover:border-faint'
                      }`}
                      label={
                        <>
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold">
                              +{formatNpr(PREMIUM_BOX.priceNpr)} for premium box
                            </span>
                            <span className="mt-0.5 block text-xs text-muted">
                              Black, with a wooden button
                            </span>
                          </span>
                          <img
                            src={PREMIUM_BOX.image}
                            alt=""
                            width={64}
                            height={64}
                            className="h-16 w-16 shrink-0 rounded-md object-cover"
                          />
                        </>
                      }
                    />
                  )}
                  {enteringDetails && account && account.rewards.balance > 0 && pointsUse === 'save' && (
                    <button
                      type="button"
                      onClick={() => {
                        pointsRef.current?.scrollIntoView({ block: 'start' });
                        pointsRef.current
                          ?.querySelector<HTMLInputElement>('input:enabled')
                          ?.focus({ preventScroll: true });
                      }}
                      className="tap-area text-[13px] font-semibold text-sand underline underline-offset-4 hover:text-white"
                    >
                      Use your {account.rewards.balance.toLocaleString('en-NP')} points
                    </button>
                  )}
                </div>

                {!enteringDetails && (
                  <p className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs font-medium text-muted">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-ochre" aria-hidden="true" />
                      {account ? (
                        <span>
                          You have{' '}
                          <strong className="text-ink">
                            {account.rewards.balance.toLocaleString('en-NP')}
                          </strong>{' '}
                          points
                        </span>
                      ) : (
                        'Reward points'
                      )}
                    </span>
                    <span>
                      This order earns{' '}
                      <strong className="text-ochre">+{earns.toLocaleString('en-NP')}</strong>
                    </span>
                  </p>
                )}
                {enteringDetails && premiumBox && (
                  <p className="mt-4 flex items-center justify-between text-xs font-medium text-muted">
                    <span>Premium box, included below</span>
                    <span className="font-bold text-ink">{formatNpr(PREMIUM_BOX.priceNpr)}</span>
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="font-medium text-muted">
                    {discount > 0 ? `Total, with ${formatNpr(discount)} cashback` : 'Subtotal'}
                  </span>
                  <PopNumber
                    value={formatNpr(subtotal - discount)}
                    className="text-base font-bold text-ink"
                  />
                </div>
                {bazaarPoints > 0 && (
                  <p className="mt-1 flex items-center justify-between text-xs font-medium text-muted">
                    <span>Points Bazaar rewards</span>
                    <span className="font-bold text-ochre">
                      {bazaarPoints.toLocaleString('en-NP')} bazaar points
                    </span>
                  </p>
                )}
                <p role="alert" className="mt-3 text-[13px] font-medium text-danger empty:hidden">
                  {error ??
                    (inStock
                      ? rewardProblem
                      : 'We no longer have everything in your cart. Please remove an item or lower a quantity.')}
                </p>
                {enteringDetails ? (
                  <div className="mt-4 flex gap-3">
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() => setEnteringDetails(false)}
                      aria-label="Back to your cart"
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-md border border-line text-ink transition-colors hover:bg-white/10"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      ref={submitRef}
                      type="submit"
                      form={CHECKOUT_FORM_ID}
                      disabled={sending || !checkout || rewardProblem !== null}
                      className={PRIMARY_BUTTON}
                    >
                      <TextSwap swapKey={sending ? 'sending' : 'idle'}>
                        {sending ? 'Sending your order…' : 'Place order'}
                      </TextSwap>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEnteringDetails(true)}
                    disabled={!inStock || rewardProblem !== null}
                    className={`mt-4 ${PRIMARY_BUTTON}`}
                  >
                    Proceed to checkout
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
