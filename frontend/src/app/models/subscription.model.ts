export interface SubscriptionPlan {
  id: number;
  name: string;
  priceMonthly: number;
  documentsPerMonth: number;
  features: {
    [key: string]: boolean | string;
  };
}

export interface Subscription {
  id?: number;
  plan: SubscriptionPlan;
  status: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
}

export interface Usage {
  currentMonth: number;
  currentYear: number;
  currentUsage: number;
  limit: number;
  remaining: number;
  planName: string;
  totalDocuments: number;
}

