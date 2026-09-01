import { SignUp } from "@clerk/nextjs";

const Page = () => {
  return (
    <SignUp
      forceRedirectUrl="/onboarding"
      fallbackRedirectUrl="/onboarding"
    />
  );
};

export default Page;