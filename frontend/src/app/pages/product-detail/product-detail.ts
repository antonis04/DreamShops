import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../core/product.service';
import { CartService } from '../../core/cart.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { Product } from '../../core/models';
import { imageUrl } from '../../core/api';

@Component({
  selector: 'app-product-detail',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.scss',
})
export class ProductDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private cart = inject(CartService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  protected product = signal<Product | null>(null);
  protected loading = signal(true);
  protected qty = signal(1);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.productService.getById(id).subscribe({
      next: (p) => {
        this.product.set(p);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  img(p: Product): string | null {
    return imageUrl(p.images?.[0]?.downloadUrl);
  }

  inc(): void {
    this.qty.update((q) => q + 1);
  }
  dec(): void {
    this.qty.update((q) => Math.max(1, q - 1));
  }

  addToCart(p: Product): void {
    if (!this.auth.isLoggedIn()) {
      this.toast.error('Please sign in to add items to your cart');
      return;
    }
    this.cart.addToCart(p.id, this.qty()).subscribe({
      next: () => this.toast.success(`${this.qty()} × ${p.name} added to cart`),
      error: (e) => this.toast.error(e?.error?.message ?? 'Could not add to cart'),
    });
  }
}
