import { Plan, MembershipType, PlanDuration } from './types';

export const PLANS: Plan[] = [
  {
    id: 'gym-daily',
    type: MembershipType.GYM,
    name: 'Day Pass',
    price: 15,
    duration: PlanDuration.DAILY,
    features: ['Access to gym floor', 'Locker access', 'Shower access']
  },
  {
    id: 'gym-monthly',
    type: MembershipType.GYM,
    name: 'Pro Member',
    price: 49,
    duration: PlanDuration.MONTHLY,
    features: ['24/7 Access', 'Free Classes', 'Guest Pass (1/mo)', 'Sauna Access']
  },
  {
    id: 'gym-yearly',
    type: MembershipType.GYM,
    name: 'Elite Annual',
    price: 499,
    duration: PlanDuration.YEARLY,
    features: ['All Pro features', 'Personal Trainer (2 sessions)', 'Nutrition Plan', 'Merch Discount']
  },
  {
    id: 'park-daily',
    type: MembershipType.PARKING,
    name: 'Daily Parking',
    price: 10,
    duration: PlanDuration.DAILY,
    features: ['Single entry/exit', 'Covered spot']
  },
  {
    id: 'park-monthly',
    type: MembershipType.PARKING,
    name: 'Monthly Reserved',
    price: 80,
    duration: PlanDuration.MONTHLY,
    features: ['Guaranteed Spot', 'License Plate Recognition', '24/7 Security']
  }
];

export const INITIAL_USER = {
  id: 'u1',
  name: 'Alex Johnson',
  email: 'alex.j@example.com',
  avatar: 'https://picsum.photos/100/100',
  balance: 0,
  memberships: []
};
