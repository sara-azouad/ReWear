
import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-buyer-dashboard',
  standalone: true,
  templateUrl: './buyer-dashboard.html',
  styleUrl: './buyer-dashboard.css'
})
export class BuyerDashboard {

  constructor(private router: Router) { }
  logout() {
    localStorage.removeItem('user');
    this.router.navigate(['/']).then(() => {
      window.location.reload();
    });
  }

}
