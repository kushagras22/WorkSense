import { getUserOnboardingStatus } from '@/actions/user';
import { industries } from '@/app/data/industries';
import { redirect } from 'next/navigation';
import React from 'react'
import { checkUser } from '@/lib/checkUser';
import OnboardingForm from './_components/onboarding-form';

// Generating industry insights with AI can take longer than the default limit
export const maxDuration = 60;

const OnboardingPage = async () => {
  await checkUser();
  // Check if user is already onboarded
  const { isOnboarded } = await getUserOnboardingStatus();

  if (isOnboarded) {
    redirect("/dashboard");
  } 

  return (
    <main>
      <OnboardingForm industries={industries} />
    </main>
  )
}

export default OnboardingPage;