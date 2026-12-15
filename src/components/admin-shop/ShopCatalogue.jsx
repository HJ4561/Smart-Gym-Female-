// Import React helpers.
import { useState } from "react";
// Import shared pieces.
import Seo from "../layout/Seo";
import AsyncState from "../ui/AsyncState";
import Button from "../ui/Button";
import FormAlert from "../ui/FormAlert";
import MemberPageHeader from "../member-shared/MemberPageHeader";
import AdminTabs from "../admin-shared/AdminTabs";
// Import the shop sections.
import ProductStats from "./ProductStats";
import ProductFilters from "./ProductFilters";
import ProductsTable from "./ProductsTable";
import ProductForm from "./ProductForm";
import CategoriesPanel from "./CategoriesPanel";
import PromosPanel from "./PromosPanel";
// Import hooks and texts.
import { useShopCategories } from "../../hooks/useShopCategories";
import { useShopProducts } from "../../hooks/useShopProducts";
import { adminShopProductsText } from "../../data/admin/shopProducts";
import { shopApprovalNotes } from "../../data/shop/pages";

// Shop catalogue shared by the admin area and the shop portal: statistics, the product list with its form, and tabs for the categories and the promo codes.
// "tab" and "onTabChange" make the selected tab controlled by the page; "header" holds the title, the description and the link to the orders.
// "staff" is true in the shop portal, where changes go to an administrator first: the forms explain it and waiting requests can be withdrawn.
export default function ShopCatalogue({ tab, onTabChange, header, seoTitle, titleId, staff = false }) {
  // Read the texts of the tabs, the states and the approval notes.
  const { tabs, loadingLabel, errorMessage } = adminShopProductsText;
  const { ordersIcon: OrdersIcon } = header;
  const notes = staff ? shopApprovalNotes : undefined;
  // Whether the promo codes tab was opened; once opened it stays loaded while the page is open.
  const [promosOpened, setPromosOpened] = useState(tab === "promo-codes");
  // The promo codes tab opens the first time it is selected, also when the page itself selects it.
  if (tab === "promo-codes" && !promosOpened) setPromosOpened(true);
  // Categories are loaded with the page, because the product form and the category filter need them.
  const categories = useShopCategories({ canWithdraw: staff });
  // Get the state and actions of the product list.
  const shop = useShopProducts({
    categories: categories.items,
    categoriesVersion: categories.version,
    canWithdraw: staff,
  });

  // Tabs of the page; every tab places them in front of its own toolbar, so the tabs and the controls share one row.
  const tabList = (
    <AdminTabs
      tabs={tabs.items}
      active={tab}
      onChange={onTabChange}
      label={tabs.label}
    />
  );

  // Render the header, the tiles, the tabs and the panel of the selected tab.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={seoTitle} noindex />
      <MemberPageHeader
        title={header.title}
        highlight={header.highlight}
        description={header.description}
        titleId={titleId}
      >
        <Button
          to={header.ordersTo}
          variant="light"
          size="sm"
          icon={<OrdersIcon aria-hidden="true" className="size-4" />}
          className="uppercase tracking-wide shadow-card"
        >
          {header.ordersLabel}
        </Button>
      </MemberPageHeader>
      <AsyncState
        loading={shop.statsLoading}
        error={shop.statsError}
        onRetry={shop.reloadStats}
        loadingLabel={loadingLabel}
        errorMessage={errorMessage}
      >
        {shop.stats && <ProductStats stats={shop.stats} />}
        {tab === "products" && (
          <>
            <ProductFilters shop={shop} leading={tabList} />
            <div
              role="tabpanel"
              id="products-panel"
              aria-labelledby="products-tab"
              className="flex flex-col gap-2.5 sm:gap-3"
            >
              <FormAlert
                status={shop.notice.status}
                message={shop.notice.message}
              />
              {shop.form && (
                <ProductForm
                  key={`${shop.form.mode}-${shop.form.product?.id ?? "new"}`}
                  mode={shop.form.mode}
                  product={shop.form.product}
                  categories={shop.categories}
                  busy={shop.formBusy}
                  error={shop.formError}
                  fieldErrors={shop.formFieldErrors}
                  onSubmit={shop.saveProduct}
                  onCancel={shop.closeForm}
                  onSuggestSku={shop.suggestSku}
                  approvalNotes={notes?.product}
                />
              )}
              <ProductsTable shop={shop} />
            </div>
          </>
        )}
        {tab === "categories" && (
          <CategoriesPanel shop={categories} leading={tabList} approvalNotes={notes?.category} />
        )}
        {promosOpened && (
          <div hidden={tab !== "promo-codes"}>
            <PromosPanel leading={tabList} canWithdraw={staff} approvalNotes={notes?.promo} />
          </div>
        )}
      </AsyncState>
    </div>
  );
}
