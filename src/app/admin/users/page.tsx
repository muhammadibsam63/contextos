import type { Metadata } from "next";
import { Types } from "mongoose";
import { PageHeader } from "@/components/app/page-header";
import { UserTable, type AdminUserRow } from "@/components/admin/user-table";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/user";
import { Context } from "@/lib/models/context";

export const metadata: Metadata = { title: "Users" };
export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await connectDB();
  const users = await User.find({ deletedAt: null }).sort({ createdAt: -1 }).limit(200).lean();
  const counts = await Context.aggregate<{ _id: Types.ObjectId; count: number }>([
    { $match: { status: "active" } },
    { $group: { _id: "$ownerId", count: { $sum: 1 } } },
  ]);
  const countById = new Map(counts.map((c) => [String(c._id), c.count]));

  const rows: AdminUserRow[] = users.map((u) => ({
    id: String(u._id),
    name: u.name,
    email: u.email,
    role: u.role,
    plan: u.plan,
    createdAt: u.createdAt.toISOString(),
    lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
    contexts: countById.get(String(u._id)) ?? 0,
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administration"
        title="Users"
        description="Role and plan changes are applied server-side and audited. Private context content is never exposed here."
      />
      <UserTable initial={rows} />
      <p className="text-[0.6875rem] leading-relaxed text-tertiary">
        Removing your own administrator role is blocked to prevent lockout. Changing a user to “user” revokes their
        active sessions.
      </p>
    </div>
  );
}
