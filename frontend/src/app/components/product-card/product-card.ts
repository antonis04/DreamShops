import { Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../../core/models';
import { imageUrl } from '../../core/api';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCard {
  product = input.required<Product>();
  add = output<void>();

  img(): string | null {
    return imageUrl(this.product().images?.[0]?.downloadUrl);
  }

  gradient(): string {
    const palettes = [
      'linear-gradient(135deg,#5b5bd6,#9d6ce0)',
      'linear-gradient(135deg,#ff7a59,#ffb36b)',
      'linear-gradient(135deg,#16a34a,#5be0a0)',
      'linear-gradient(135deg,#0ea5e9,#6cc5e0)',
      'linear-gradient(135deg,#d946ef,#f0abfc)',
    ];
    const n = this.product().name.charCodeAt(0) % palettes.length;
    return palettes[n];
  }
}
