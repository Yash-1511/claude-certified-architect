import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { adminListUsers } from "@/server/admin";

function fmtDate(d: Date | null) {
  return d ? d.toLocaleString(undefined, { dateStyle: "medium" }) : "—";
}

export default async function AdminUsersPage() {
  const users = await adminListUsers();

  return (
    <div className="space-y-8">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
          ▍ Users
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">
          Members ({users.length})
        </h1>
        <p className="mt-2 text-muted-foreground">
          Click a member to see their full attempt history.
        </p>
      </header>

      <div className="overflow-hidden rounded-md border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/30 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-right">Attempts</th>
              <th className="px-4 py-3 text-right">Best</th>
              <th className="px-4 py-3 text-left">Last Activity</th>
              <th className="px-4 py-3 text-left">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-accent/40">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/users/${u.id}`}
                    className="hover:text-primary"
                  >
                    <div className="font-medium">{u.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {u.email}
                    </div>
                  </Link>
                </td>
                <td className="px-4 py-3">
                  {u.role === "admin" ? (
                    <Badge className="bg-primary/15 text-primary hover:bg-primary/20">
                      Admin
                    </Badge>
                  ) : (
                    <Badge variant="secondary">User</Badge>
                  )}
                  {u.banned && (
                    <Badge variant="destructive" className="ml-1">
                      Banned
                    </Badge>
                  )}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {u.completedCount} / {u.attemptCount}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {u.bestScaledScore ?? "—"}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                  {fmtDate(u.lastAttemptAt)}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                  {fmtDate(u.createdAt)}
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  No users yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
