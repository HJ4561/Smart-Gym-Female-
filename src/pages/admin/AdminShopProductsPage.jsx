// Import React helpers.
import { useState } from "react";
// Import the shared catalogue and the texts of the admin header.
import ShopCatalogue from "../../components/admin-shop/ShopCatalogue";
import { adminShopProductsText } from "../../data/admin/shopProducts";

// Shop products of the admin area: the shared catalogue with its tab kept in the page state.
export default function AdminShopProductsPage() {
  // Selected tab of the catalogue.
  const [tab, setTab] = useState("products");

  // Render the catalogue with the admin header.
  return (
    <ShopCatalogue
      tab={tab}
      onTabChange={setTab}
      header={adminShopProductsText.header}
      seoTitle="Shop Products"
      titleId="admin-shop-products-title"
    />
  );
}
