// Import React helpers.
import { useCallback, useState } from 'react';
// Import the router hook that reads and changes the query string.
import { useSearchParams } from 'react-router-dom';
// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Reveal from '../../components/ui/Reveal';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import PanelCard from '../../components/member-shared/PanelCard';
// Import the shop sections.
import LockerSummary from '../../components/member-shop/LockerSummary';
import LockerCart from '../../components/member-shop/LockerCart';
import ProductToolbar from '../../components/member-shop/ProductToolbar';
import ProductCard from '../../components/member-shop/ProductCard';
import LockerServiceBanner from '../../components/member-shop/LockerServiceBanner';
import ShopViewSwitch from '../../components/member-shop/ShopViewSwitch';
import OrderList from '../../components/member-shop/OrderList';
// Import hooks and texts.
import { useProducts } from '../../hooks/useProducts';
import { useShopCatalog } from '../../hooks/useShopCatalog';
import { useShopCart } from '../../hooks/useShopCart';
import { useShopCheckout } from '../../hooks/useShopCheckout';
import { shopText } from '../../data/member/shop';
import { t as tr } from '../../i18n/translate';

// Product list used while the real products are still loading; one shared array keeps the hooks stable between renders.
const NO_PRODUCTS = [];

// Shop page: shows the catalogue with the cart and checkout, or the orders of the member, and assembles the sections only.
export default function MemberShopPage() {
  // The view lives in the address: the shop has no query and the orders view uses ?view=orders.
  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'orders' ? 'orders' : 'shop';
  const changeView = (next) => setParams(next === 'orders' ? { view: 'orders' } : {}, { replace: true });

  // Load the products and own the filters, the cart and the checkout.
  const { data, loading, error, reload, refresh } = useProducts();
  const products = data ?? NO_PRODUCTS;
  const catalog = useShopCatalog(products);
  const cart = useShopCart();
  // Whether the cart panel is open.
  const [cartOpen, setCartOpen] = useState(false);
  const { reset: resetCart, reload: reloadCart } = cart;

  // After an order the cart panel opens with the confirmation and the cart is read again.
  const handlePlaced = useCallback(() => {
    setCartOpen(true);
    resetCart();
  }, [resetCart]);
  // After a stock problem the cart and the products are read again and the member stays in the cart.
  const { refresh: refreshVisible } = catalog;
  const handleStockChanged = useCallback(() => {
    reloadCart();
    refresh();
    refreshVisible();
  }, [reloadCart, refresh, refreshVisible]);
  const checkout = useShopCheckout({ cart: cart.cart, busy: cart.busy, onPlaced: handlePlaced, onStockChanged: handleStockChanged });

  // Reload the products of the page and, when its own request failed too, the narrowed list.
  const { error: narrowedError, reload: reloadNarrowed } = catalog;
  const reloadProducts = useCallback(() => {
    reload();
    if (narrowedError) reloadNarrowed();
  }, [reload, narrowedError, reloadNarrowed]);

  const { header } = shopText;
  // Products can only be added once the cart is known and no cart request runs.
  const addDisabled = cart.busy || cart.status !== 'ready';

  // Render the header, the view switch and the active view.
  return (
    <>
      <Seo title={tr("Shop")} noindex />
      <div className="flex flex-col gap-4 sm:gap-5">
        <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description}>
          {view === 'shop' && data && <LockerSummary count={cart.cart.itemCount} subtotal={cart.cart.subtotal} status={cart.status} open={cartOpen} onToggle={() => setCartOpen((value) => !value)} />}
        </MemberPageHeader>
        <ShopViewSwitch view={view} onChange={changeView} />

        {view === 'orders' ? (
          <OrderList />
        ) : (
          <AsyncState loading={loading} error={error} onRetry={reloadProducts} loadingLabel={shopText.loadingLabel} errorMessage={shopText.errorMessage}>
            {data && (
              <>
                {/* A refused cart request is also shown here while the panel is closed. */}
                {!cartOpen && cart.notice && (
                  <p role="alert" className="rounded-xl bg-red-50 p-2.5 text-[11px] font-semibold text-red-700">
                    {cart.notice.message}
                  </p>
                )}
                {cartOpen && <LockerCart cart={cart} checkout={checkout} />}
                <ProductToolbar chips={catalog.chips} category={catalog.category} onCategoryChange={catalog.setCategory} featured={catalog.featured} onFeaturedChange={catalog.setFeatured} availability={catalog.availability} onAvailabilityChange={catalog.setAvailability} sort={catalog.sort} onSortChange={catalog.setSort} query={catalog.query} onQueryChange={catalog.setQuery} />
                <AsyncState loading={catalog.loading} error={catalog.error} onRetry={catalog.reload} loadingLabel={shopText.loadingLabel} errorMessage={shopText.errorMessage}>
                  {catalog.visible.length === 0 ? (
                    <PanelCard className="p-8 text-center text-[11px] text-muted sm:text-xs">{shopText.emptyMessage}</PanelCard>
                  ) : (
                    <ul aria-live="polite" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                      {catalog.visible.map((product, index) => (
                        <Reveal key={product.id} as="li" from="up" distance={40} duration={0.6} delay={(index % 4) * 0.07}>
                          <ProductCard product={product} inCart={cart.quantityOf(product.id)} disabled={addDisabled} onAdd={cart.add} />
                        </Reveal>
                      ))}
                    </ul>
                  )}
                </AsyncState>
                <LockerServiceBanner />
              </>
            )}
          </AsyncState>
        )}
      </div>
    </>
  );
}
