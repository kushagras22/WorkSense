import { SignIn } from "@clerk/nextjs";

const Page = () => {
  return (
    <SignIn
      forceRedirectUrl="/dashboard"
      fallbackRedirectUrl="/dashboard"
    />
  );
};

export default Page;