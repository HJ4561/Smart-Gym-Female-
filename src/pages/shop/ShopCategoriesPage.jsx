// Import the router hook, the shared catalogue and the texts and routes of the shop portal.
import { useNavigate } from 'react-router-dom';
import ShopCatalogue from '../../components/admin-shop/ShopCatalogue';
import { shopPagesText } from '../../data/shop/pages';
import { SHOP_CATALOGUE_TAB_ROUTES } from '../../constants/shopCatalogueTabs';

// Categories page of the shop portal: the shared catalogue opened on its categories tab; the tabs of the catalogue move between the three pages.
export default function ShopCategoriesPage() {
  const navigate = useNavigate();
  return (
    <ShopCatalogue
      tab="categories"
      onTabChange={(id) => navigate(SHOP_CATALOGUE_TAB_ROUTES[id])}
      header={shopPagesText.catalogue}
      seoTitle="Catalogue"
      titleId="shop-catalogue-title"
      staff
    />
  );
}
