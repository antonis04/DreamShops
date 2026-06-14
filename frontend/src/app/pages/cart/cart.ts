import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/cart.service';
import { OrderService } from '../../core/order.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { CartItem } from '../../core/models';
import { imageUrl } from '../../core/api';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss',
})
export class CartPage implements OnInit {
  protected cart = inject(CartService);
  private orderService = inject(OrderService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  protected loading = signal(true);
  protected placing = signal(false);

  protected items = computed(() => this.cart.cart()?.items ?? []);
  protected total = computed(() =>
    this.items().reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
  );

  ngOnInit(): void {
    this.cart.loadCart().subscribe({
      next: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
  }

  itemId(item: CartItem): number {
    return (item.itemId ?? item.id)!;
  }

  img(item: CartItem): string | null {
    return imageUrl(item.product.images?.[0]?.downloadUrl);
  }

  changeQty(item: CartItem, qty: number): void {
    if (qty < 1) return;
    this.cart.updateQuantity(item.product.id, qty).subscribe({
      error: (e) => this.toast.error(e?.error?.message ?? 'Could not update quantity'),
    });
  }

  remove(item: CartItem): void {
    this.cart.removeItem(this.itemId(item)).subscribe({
      next: () => this.toast.show('Item removed'),
      error: (e) => this.toast.error(e?.error?.message ?? 'Could not remove item'),
    });
  }

  clear(): void {
    this.cart.clear().subscribe({
      next: () => this.toast.show('Cart cleared'),
      error: (e) => this.toast.error(e?.error?.message ?? 'Could not clear cart'),
    });
  }

  checkout(): void {
    const userId = this.auth.userId();
    if (!userId) return;
    this.placing.set(true);
    this.orderService.placeOrder(userId).subscribe({
      next: () => {
        this.placing.set(false);
        this.cart.reset();
        this.toast.success('Order placed successfully!');
        this.router.navigate(['/orders']);
      },
      error: (e) => {
        this.placing.set(false);
        this.toast.error(e?.error?.message ?? 'Could not place order');
      },
    });
  }
}
