import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../core/order.service';
import { AuthService } from '../../core/auth.service';
import { Order } from '../../core/models';

@Component({
  selector: 'app-orders',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './orders.html',
  styleUrl: './orders.scss',
})
export class Orders implements OnInit {
  private orderService = inject(OrderService);
  private auth = inject(AuthService);

  protected orders = signal<Order[]>([]);
  protected loading = signal(true);

  ngOnInit(): void {
    const userId = this.auth.userId();
    if (!userId) {
      this.loading.set(false);
      return;
    }
    this.orderService.getUserOrders(userId).subscribe({
      next: (o) => {
        this.orders.set(o.sort((a, b) => this.orderId(b) - this.orderId(a)));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  orderId(o: Order): number {
    return (o.id ?? o.orderId)!;
  }

  statusClass(status: string): string {
    return status?.toUpperCase() === 'PENDING' ? 'pill-pending' : 'pill-success';
  }
}
