import { Routes } from '@angular/router';

import { BuyerDashboard } from './pages/buyer-dashboard/buyer-dashboard';
import { SellerDashboard } from './pages/seller-dashboard/seller-dashboard';
import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';

export const routes: Routes = [
  {
    path: 'buyer-dashboard',
    component: BuyerDashboard
  },
  {
    path: 'seller-dashboard',
    component: SellerDashboard
  },
  {
    path: 'admin-dashboard',
    component: AdminDashboard
  }
];
