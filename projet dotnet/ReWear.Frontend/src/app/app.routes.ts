
import { Routes } from '@angular/router';
import { BuyerCheckout } from './pages/buyer-checkout/buyer-checkout';
import { BuyerDashboard } from './pages/buyer-dashboard/buyer-dashboard';
import { BuyerFavorites } from './pages/buyer-favorites/buyer-favorites';
import { ProductDetails } from './pages/product-details/product-details';
import { BuyerCart } from './pages/buyer-cart/buyer-cart';
import { SellerDashboard } from './pages/seller-dashboard/seller-dashboard';
import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';
import { BuyerProfile } from './pages/buyer-profile/buyer-profile';
import { BuyerOrders } from './pages/buyer-orders/buyer-orders';
import { BuyerMessages } from './pages/buyer-messages/buyer-messages';
export const routes: Routes = [

  // BUYER
  { path: 'buyer-checkout', component: BuyerCheckout },
 
  {
    path: 'buyer-dashboard',
    component: BuyerDashboard
  },
  {
    path: 'buyer-favorites',
    component: BuyerFavorites
  },
  {
    path: 'buyer/product/:id',
    component: ProductDetails
  },
  {
    path: 'buyer-profile',
    component: BuyerProfile
  },
  {
    path: 'buyer-orders',
    component: BuyerOrders
  },
  {
    path: 'buyer-cart',
    component: BuyerCart
  },
  {
    path: 'buyer-messages',
    component: BuyerMessages
  },
  // SELLER
  {
    path: 'seller-dashboard',
    component: SellerDashboard
  },

  // ADMIN
  {
    path: 'admin-dashboard',
    component: AdminDashboard
  },

  // DEFAULT ROUTE
  {
    path: '',
    redirectTo: 'buyer-dashboard',
    pathMatch: 'full'
  },

  // UNKNOWN ROUTE
  {
    path: '**',
    redirectTo: 'buyer-dashboard'
  }

];
