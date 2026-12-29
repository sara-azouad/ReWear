import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BuyerCartService } from '../../services/buyer-cart.service';
import { Messages } from '../messages/messages';

@Component({
  selector: 'app-buyer-messages',
  standalone: true,
  imports: [CommonModule, RouterLink, Messages],
  templateUrl: './buyer-messages.html',
  styleUrl: '../buyer-profile/buyer-profile.css'
})
export class BuyerMessages implements OnInit {

  readonly navLinks = [
    { path: '/buyer-dashboard', label: 'Dashboard', icon: '⌂' },
    { path: '/buyer-cart', label: 'My Cart', icon: '🛒' },
    { path: '/buyer-favorites', label: 'My Favorites', icon: '♡' },
    { path: '/buyer-orders', label: 'My Orders', icon: '▤' },
    { path: '/buyer-messages', label: 'My Messages', icon: '✉' },
    { path: '/buyer-profile', label: 'My Profile', icon: '♙' }
  ];

  cartCount = 0;
  userId = 0;
  contact: any = null;

  constructor(
    private cartService: BuyerCartService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.cartCount = this.cartService.getCartCount();

    try {
      this.userId = Number(JSON.parse(localStorage.getItem('user') || '{}').userId) || 0;
    } catch {
      this.userId = 0;
    }

    if (!this.userId) {
      this.router.navigate(['/']);
      return;
    }

    // Opened from "Contact seller" on a product page
    const params = this.route.snapshot.queryParamMap;
    const sellerId = Number(params.get('sellerId'));

    if (sellerId) {
      this.contact = { id: sellerId, fullName: params.get('sellerName') || 'Seller' };
    }
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/']).then(() => window.location.reload());
  }
}
