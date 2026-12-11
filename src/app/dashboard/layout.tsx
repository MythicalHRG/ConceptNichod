export const dynamic = 'force-dynamic';
import { AddTopicButton } from "@/components/dashboard/add-topic-button";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { Navbar } from "@/components/dashboard/navbar";
import { BottomNav } from "@/components/dashboard/bottom-nav";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarProvider,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/ui/logo";
import Topic from "@/models/Topic";
import { UserProfileButton } from "@/components/auth/user-profile-button";

import { redirect } from "next/navigation";
import Blacklist from "@/models/Blacklist";
import { ensurePlatformOwnerRole, isPlatformOwner } from "@/lib/owner-access";
import { getVerifiedSessionUser } from "@/lib/session-auth";
import { normalizeEmail } from "@/lib/email-utils";
import { DatabaseRetry } from "@/components/dashboard/database-retry";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let fetchedUser: any = null;
  try {
    fetchedUser = await getVerifiedSessionUser();
  } catch (error) {
    console.error("Dashboard session lookup error:", error);
  }
  if (!fetchedUser) redirect("/?login=true");

  const user = await ensurePlatformOwnerRole(fetchedUser);
  if (!user) redirect("/?login=true");
  const userId = user.uuid;
  const isAdmin = isPlatformOwner(user);

  let topicsDocs: any[] = [];
  let isDbWakingUp = false;
  let shouldRedirectToLogin = false;

  try {
    const [banned, fetchedTopics] = await Promise.all([
      isAdmin
        ? Promise.resolve(null)
        : (() => {
            const emailVals = Array.from(
              new Set([String(user.email || "").toLowerCase(), normalizeEmail(String(user.email || ""))].filter(Boolean))
            );
            const banClauses: Array<{ type: "email" | "username"; value: string | { $in: string[] } }> = [];
            if (emailVals.length > 0) banClauses.push({ type: "email", value: { $in: emailVals } });
            if (user.username) banClauses.push({ type: "username", value: String(user.username).toLowerCase() });
            return banClauses.length > 0
              ? Blacklist.findOne({ $or: banClauses }).select("_id").lean()
              : Promise.resolve(null);
          })(),
      Topic.find({ userId }).select("_id name").sort({ createdAt: -1 }).limit(100).lean(),
    ]);
    topicsDocs = fetchedTopics;
    if (banned) shouldRedirectToLogin = true;
  } catch (error) {
    console.error("Dashboard layout database query error:", error);
    isDbWakingUp = true;
  }

  if (shouldRedirectToLogin) {
    redirect("/?login=true");
  }

  if (isDbWakingUp) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground space-y-6">
        <DatabaseRetry />
        <Logo className="w-20 h-20 animate-pulse drop-shadow-xl" />
        <h1 className="text-3xl font-bold font-headline animate-pulse">Waking up the database...</h1>
        <p className="text-muted-foreground text-center max-w-md">
          Please hold on for a few seconds. The server is initializing your study space. This page will automatically refresh.
        </p>
        <div className="flex items-center gap-2 text-primary">
          <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    );
  }

  const topics = topicsDocs.map((doc: any) => ({
    id: String(doc._id),
    name: doc.name || "Untitled Topic",
  }));

  return (
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-2 data-[collapsed=true]:hidden pl-2 pt-2">
              <Logo className="size-8" />
              <h2 className="text-lg font-headline font-bold">ConceptNichod</h2>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarNav topics={topics as any} isAdmin={isAdmin} />
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-4 border-t">
            <UserProfileButton />
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <div className="relative min-h-screen min-w-0 dashboard-gradient pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] sm:pb-[calc(4rem+env(safe-area-inset-bottom,0px))]">
            <Navbar />
            <main className="min-w-0 p-3.5 sm:p-6 lg:p-8">
              {children}
            </main>
            <AddTopicButton />
            <BottomNav />
          </div>
        </SidebarInset>
      </SidebarProvider>
  );
}
