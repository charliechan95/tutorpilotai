
'use server';

import { stripe } from '@/lib/stripe';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

export async function createCheckoutSession() {
  const headersList = await headers();
  const origin = headersList.get('origin');

  if (!origin) {
    throw new Error('Could not determine origin for checkout redirect');
  }

  const session = await stripe.checkout.sessions.create({
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'TutorPilot Pro',
            description: 'Unlimited AI-generated lesson plans and 24/7 priority tutor assistance.',
          },
          unit_amount: 1900, // $19.00
          recurring: {
            interval: 'month',
          },
        },
        quantity: 1,
      },
    ],
    mode: 'subscription',
    success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cancel`,
  });

  if (!session.url) {
    throw new Error('Failed to create Stripe checkout session URL');
  }

  redirect(session.url);
}
