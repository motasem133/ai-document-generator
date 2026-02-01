import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SubscriptionService } from '../../services/subscription.service';
import { SubscriptionPlan, Subscription } from '../../models/subscription.model';

@Component({
  selector: 'app-subscription',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <div class="card">
        <h1>Subscription Plans</h1>
        <div *ngIf="currentSubscription" class="current-plan">
          <h2>Current Plan: {{ currentSubscription.plan.name | titlecase }}</h2>
          <p>Documents per month: {{ currentSubscription.plan.documentsPerMonth }}</p>
          <p>Price: ${{ currentSubscription.plan.priceMonthly }}/month</p>
        </div>

        <div class="plans-grid">
          <div
            *ngFor="let plan of plans"
            class="plan-card"
            [class.active]="currentSubscription?.plan.id === plan.id"
          >
            <h3>{{ plan.name | titlecase }}</h3>
            <div class="plan-price">
              ${{ plan.priceMonthly }}<span>/month</span>
            </div>
            <div class="plan-features">
              <p><strong>{{ plan.documentsPerMonth }}</strong> documents/month</p>
              <ul>
                <li *ngFor="let feature of getFeatureList(plan.features)">
                  {{ feature }}
                </li>
              </ul>
            </div>
            <button
              class="btn"
              [class.btn-primary]="currentSubscription?.plan.id !== plan.id"
              [class.btn-secondary]="currentSubscription?.plan.id === plan.id"
              [disabled]="currentSubscription?.plan.id === plan.id || loading"
              (click)="updatePlan(plan.id)"
            >
              {{ currentSubscription?.plan.id === plan.id ? 'Current Plan' : 'Select Plan' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    h1 {
      color: white;
      margin-bottom: 30px;
    }
    .current-plan {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 30px;
    }
    .plans-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
    }
    .plan-card {
      background: white;
      border-radius: 12px;
      padding: 30px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    .plan-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
    }
    .plan-card.active {
      border: 3px solid #667eea;
    }
    .plan-card h3 {
      margin-bottom: 15px;
      color: #333;
    }
    .plan-price {
      font-size: 36px;
      font-weight: bold;
      color: #667eea;
      margin-bottom: 20px;
    }
    .plan-price span {
      font-size: 18px;
      color: #666;
    }
    .plan-features ul {
      list-style: none;
      padding: 0;
      margin: 20px 0;
    }
    .plan-features li {
      padding: 8px 0;
      border-bottom: 1px solid #e0e0e0;
    }
    .plan-features li:last-child {
      border-bottom: none;
    }
  `]
})
export class SubscriptionComponent implements OnInit {
  plans: SubscriptionPlan[] = [];
  currentSubscription: Subscription | null = null;
  loading = false;

  constructor(private subscriptionService: SubscriptionService) {}

  ngOnInit() {
    this.loadPlans();
    this.loadCurrentSubscription();
  }

  loadPlans() {
    this.subscriptionService.getPlans().subscribe({
      next: (response) => {
        this.plans = response.plans;
      },
      error: (err) => {
        console.error('Error loading plans:', err);
      }
    });
  }

  loadCurrentSubscription() {
    this.subscriptionService.getCurrentSubscription().subscribe({
      next: (response) => {
        this.currentSubscription = response.subscription;
      },
      error: (err) => {
        console.error('Error loading subscription:', err);
      }
    });
  }

  updatePlan(planId: number) {
    if (confirm('Are you sure you want to change your subscription plan?')) {
      this.loading = true;
      this.subscriptionService.updateSubscription(planId).subscribe({
        next: () => {
          this.loadCurrentSubscription();
          this.loading = false;
          alert('Subscription updated successfully!');
        },
        error: (err) => {
          console.error('Error updating subscription:', err);
          alert('Failed to update subscription');
          this.loading = false;
        }
      });
    }
  }

  getFeatureList(features: any): string[] {
    const featureMap: { [key: string]: string } = {
      ai_generation: 'AI Document Generation',
      pdf_export: 'PDF Export',
      basic_templates: 'Basic Templates',
      premium_templates: 'Premium Templates',
      all_templates: 'All Templates',
      priority_support: 'Priority Support',
      api_access: 'API Access',
      custom_branding: 'Custom Branding'
    };

    return Object.keys(features)
      .filter(key => features[key] === true)
      .map(key => featureMap[key] || key);
  }
}

