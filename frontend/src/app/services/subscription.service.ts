import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SubscriptionPlan, Subscription, Usage } from '../models/subscription.model';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  getPlans(): Observable<{ plans: SubscriptionPlan[] }> {
    return this.http.get<{ plans: SubscriptionPlan[] }>(`${this.apiUrl}/subscriptions/plans`);
  }

  getCurrentSubscription(): Observable<{ subscription: Subscription }> {
    return this.http.get<{ subscription: Subscription }>(`${this.apiUrl}/subscriptions/current`);
  }

  updateSubscription(planId: number): Observable<{ message: string; subscription: Subscription }> {
    return this.http.post<{ message: string; subscription: Subscription }>(`${this.apiUrl}/subscriptions/update`, {
      planId
    });
  }

  getUsage(): Observable<{ usage: Usage }> {
    return this.http.get<{ usage: Usage }>(`${this.apiUrl}/user/usage`);
  }
}

