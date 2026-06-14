import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { CartService } from '../../core/cart.service';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar implements OnInit {
  protected auth = inject(AuthService);
  protected cart = inject(CartService);
  private toast = inject(ToastService);
  private router = inject(Router);

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
      this.cart.loadCart().subscribe({ error: () => {} });
    }
  }

  logout(): void {
    this.auth.logout();
    this.cart.reset();
    this.toast.show('Signed out');
    this.router.navigate(['/']);
  }
}
