import LogoutButton from "@/components/logout-button";
import PageHeader from "@/components/page-header";
import ProfileForm from "@/components/profile-form";
import { requireOnboardedUser } from "@/lib/checkUser";
import { parseIndustryKey } from "@/lib/industry";

export const metadata = { title: "Career profile" };
export const maxDuration = 60;

export default async function ProfilePage() {
  const user = await requireOnboardedUser();
  const current = parseIndustryKey(user.industry);

  return (
    <div className="page max-w-2xl">
      <PageHeader
        title="Career profile"
        description="Your insights, quizzes and cover letters are based on this."
      >
        {/* On larger screens this is in the sidebar */}
        <LogoutButton variant="outline" className="lg:hidden" />
      </PageHeader>
      <ProfileForm
        submitLabel="Save profile"
        defaultValues={{
          industry: current?.industry.id ?? "",
          subIndustry: current?.subIndustry ?? "",
          experience: String(user.experience ?? ""),
          skills: user.skills.join(", "),
          bio: user.bio ?? "",
        }}
      />
    </div>
  );
}
