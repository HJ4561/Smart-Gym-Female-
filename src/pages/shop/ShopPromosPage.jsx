// Import the router hook, the shared catalogue and the texts and routes of the shop portal.
import { useNavigate } from 'react-router-dom';
import ShopCatalogue from '../../components/admin-shop/ShopCatalogue';
import { shopPagesText } from '../../data/shop/pages';
import { SHOP_CATALOGUE_TAB_ROUTES } from '../../constants/shopCatalogueTabs';

// Promo codes page of the shop portal: the shared catalogue opened on its promo-codes tab; the tabs of the catalogue move between the three pages.
export default function ShopPromosPage() {
  const navigate = useNavigate();
  return (
    <ShopCatalogue
      tab="promo-codes"
      onTabChange={(id) => navigate(SHOP_CATALOGUE_TAB_ROUTES[id])}
      header={shopPagesText.catalogue}
      seoTitle="Catalogue"
      titleId="shop-catalogue-title"
      staff
    />
  );
}
