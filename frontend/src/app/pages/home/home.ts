import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/product.service';
import { CartService } from '../../core/cart.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { Category, Product } from '../../core/models';
import { ProductCard } from '../../components/product-card/product-card';

@Component({
  selector: 'app-home',
  imports: [FormsModule, ProductCard],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  private productService = inject(ProductService);
  private cart = inject(CartService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  protected products = signal<Product[]>([]);
  protected categories = signal<Category[]>([]);
  protected loading = signal(true);
  protected search = signal('');
  protected activeCategory = signal<string | null>(null);

  protected filtered = computed(() => {
    const term = this.search().toLowerCase().trim();
    const cat = this.activeCategory();
    return this.products().filter((p) => {
      const matchesCat = !cat || p.category?.name === cat;
      const matchesTerm =
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term);
      return matchesCat && matchesTerm;
    });
  });

  ngOnInit(): void {
    this.productService.getAll().subscribe({
      next: (p) => {
        this.products.set(p);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.productService.getCategories().subscribe({
      next: (c) => this.categories.set(c),
      error: () => {},
    });
  }

  addToCart(p: Product): void {
    if (!this.auth.isLoggedIn()) {
      this.toast.error('Please sign in to add items to your cart');
      return;
    }
    this.cart.addToCart(p.id, 1).subscribe({
      next: () => this.toast.success(`${p.name} added to cart`),
      error: (e) => this.toast.error(e?.error?.message ?? 'Could not add to cart'),
    });
  }
}
