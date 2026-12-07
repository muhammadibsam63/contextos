import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { NotificationList } from "@/components/app/notification-list";
import { getCurrentUser } from "@/lib/auth/session";
import { listNotifications } from "@/lib/services/user";

export const metadata: Metadata = { title: "Notifications" };
export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const notifications = await listNotifications(user.id);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description="Notification state is stored per account in MongoDB. Marking read is a persisted write, not a browser flag."
      />
      <NotificationList initial={notifications} />
    </div>
  );
}
