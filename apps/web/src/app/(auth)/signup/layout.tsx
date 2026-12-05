import type { Metadata } from "next";

// The signup page is a client component, so its title lives here.
export const metadata: Metadata = {
  title: "Sign up",
  description: "Create a free ActorConsole workspace for your Apify Actors.",
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
