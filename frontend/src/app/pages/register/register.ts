import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  protected firstName = signal('');
  protected lastName = signal('');
  protected email = signal('');
  protected password = signal('');
  protected loading = signal(false);

  submit(): void {
    if (!this.firstName() || !this.lastName() || !this.email() || !this.password()) return;
    this.loading.set(true);
    this.auth
      .register({
        firstName: this.firstName(),
        lastName: this.lastName(),
        email: this.email(),
        password: this.password(),
      })
      .subscribe({
        next: () => {
          this.toast.success('Account created — please sign in');
          this.router.navigate(['/login']);
        },
        error: (e) => {
          this.loading.set(false);
          this.toast.error(e?.error?.message ?? 'Could not create account');
        },
      });
  }
}
