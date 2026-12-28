"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  Dialog,
  Input,
  Label,
  Select,
  Skeleton,
  TableWrapper,
} from "@/components/admin/ui/primitives";
import { useToast } from "@/components/admin/ui/ToastProvider";
import { formatShortDate } from "@/lib/utils";

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "EDITOR" | "VIEWER" | "USER";
  status: "ACTIVE" | "INACTIVE";
  preferred_lang: "en" | "hi";
  bio: string;
  last_login_at: string | null;
  created_at: string;
}

export default function AdminUsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [detailUser, setDetailUser] = useState<UserRow | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);
  const [saving, setSaving] = useState(false);

  // Form fields
  const [fName, setFName] = useState("");
  const [fEmail, setFEmail] = useState("");
  const [fPassword, setFPassword] = useState("");
  const [fRole, setFRole] = useState<UserRow["role"]>("USER");
  const [fStatus, setFStatus] = useState<UserRow["status"]>("ACTIVE");
  const [fLang, setFLang] = useState<"en" | "hi">("en");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        role: roleFilter,
        status: statusFilter,
        sortBy,
        sortDir,
        page: String(page),
        limit: "8",
      });
      const res = await fetch(`/api/admin/users?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load users.");
      setUsers(data.users || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotal(data.pagination?.total || 0);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to load users.", "error");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter, sortBy, sortDir, page, toast]);

  useEffect(() => {
    const t = setTimeout(() => loadUsers(), 200);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const toggleSort = (col: string) => {
    if (sortBy === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir("asc");
    }
  };

  const openCreate = () => {
    setEditing(null);
    setFName("");
    setFEmail("");
    setFPassword("");
    setFRole("USER");
    setFStatus("ACTIVE");
    setFLang("en");
    setFormOpen(true);
  };

  const openEdit = (u: UserRow) => {
    setEditing(u);
    setFName(u.name);
    setFEmail(u.email);
    setFPassword("");
    setFRole(u.role);
    setFStatus(u.status);
    setFLang(u.preferred_lang);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/admin/users/${editing.id}` : "/api/admin/users";
      const method = editing ? "PATCH" : "POST";
      const payload = editing
        ? { name: fName, email: fEmail, role: fRole, status: fStatus, preferredLang: fLang, password: fPassword }
        : { name: fName, email: fEmail, password: fPassword, role: fRole, status: fStatus, preferredLang: fLang };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Unable to save user.", "error");
        return;
      }
      toast(editing ? "User updated successfully." : "User created successfully.", "success");
      setFormOpen(false);
      loadUsers();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (u: UserRow) => {
    const nextStatus = u.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Could not update status.", "error");
      return;
    }
    toast(`Account ${nextStatus === "ACTIVE" ? "activated" : "deactivated"}.`, "success");
    loadUsers();
  };

  const handleRoleChange = async (u: UserRow, role: UserRow["role"]) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Could not update role.", "error");
      return;
    }
    toast(`Role updated to ${role}.`, "success");
    loadUsers();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${deleteTarget.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not delete user.", "error");
        return;
      }
      toast("User deleted.", "success");
      setDeleteTarget(null);
      loadUsers();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#3B075B] font-sans tracking-tight">
            User Management
          </h1>
          <p className="text-sm text-[#6C5F78] mt-1">
            Search, filter, sort, manage roles, and activate or deactivate registered accounts ({total} total).
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 text-[#D9AD55]" />
          Add User
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6C5F78] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </div>
          <Select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="md:w-44"
          >
            <option value="ALL">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="EDITOR">Editor</option>
            <option value="VIEWER">Viewer</option>
            <option value="USER">User</option>
          </Select>
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="md:w-44"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </Select>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : (
          <TableWrapper>
            <thead>
              <tr className="bg-[#F8F5FC] text-[11px] uppercase tracking-wider text-[#6C5F78] border-b border-[#EFEAF5]">
                <th className="py-3.5 px-5 font-semibold">
                  <button type="button" onClick={() => toggleSort("name")} className="inline-flex items-center gap-1 cursor-pointer hover:text-[#3B075B]">
                    User <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4 font-semibold">
                  <button type="button" onClick={() => toggleSort("role")} className="inline-flex items-center gap-1 cursor-pointer hover:text-[#3B075B]">
                    Role <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4 font-semibold">
                  <button type="button" onClick={() => toggleSort("status")} className="inline-flex items-center gap-1 cursor-pointer hover:text-[#3B075B]">
                    Status <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4 font-semibold">Language</th>
                <th className="py-3.5 px-4 font-semibold">
                  <button type="button" onClick={() => toggleSort("created_at")} className="inline-flex items-center gap-1 cursor-pointer hover:text-[#3B075B]">
                    Joined <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAF5] text-sm">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#6C5F78]">
                    No users matched your search or filter.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F8F5FC]/60 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#3B075B] to-[#64108A] text-[#D9AD55] text-xs font-bold flex items-center justify-center shrink-0">
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-semibold text-[#21152B]">{u.name}</p>
                          <p className="text-xs text-[#6C5F78]">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u, e.target.value as UserRow["role"])}
                        aria-label={`Change role for ${u.name}`}
                        className="h-8 px-2 rounded-lg border border-[#E5DDEE] bg-white text-xs font-semibold text-[#3B075B]"
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="EDITOR">EDITOR</option>
                        <option value="VIEWER">VIEWER</option>
                        <option value="USER">USER</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={u.status === "ACTIVE" ? "success" : "danger"}>
                        {u.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={u.preferred_lang === "hi" ? "gold" : "outline"}>
                        {u.preferred_lang.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6C5F78]">
                      {formatShortDate(u.created_at)}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setDetailUser(u)} title="View details">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openEdit(u)} title="Edit user">
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleStatus(u)}
                          title={u.status === "ACTIVE" ? "Deactivate account" : "Activate account"}
                        >
                          {u.status === "ACTIVE" ? (
                            <UserX className="w-4 h-4 text-amber-600" />
                          ) : (
                            <UserCheck className="w-4 h-4 text-emerald-600" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteTarget(u)}
                          title="Delete user"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </TableWrapper>
        )}

        {/* Pagination */}
        <div className="px-5 py-3.5 border-t border-[#EFEAF5] flex items-center justify-between text-xs text-[#6C5F78]">
          <span>
            Page <strong className="text-[#21152B]">{page}</strong> of{" "}
            <strong className="text-[#21152B]">{totalPages}</strong> ({total} users)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Details Dialog */}
      <Dialog
        open={Boolean(detailUser)}
        onClose={() => setDetailUser(null)}
        title={detailUser?.name || "User Details"}
        description={detailUser?.email}
      >
        {detailUser && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-[#F8F5FC]">
                <span className="text-[10px] uppercase tracking-wider text-[#6C5F78]">Role</span>
                <p className="font-semibold text-[#3B075B] mt-0.5">{detailUser.role}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#F8F5FC]">
                <span className="text-[10px] uppercase tracking-wider text-[#6C5F78]">Status</span>
                <p className="font-semibold mt-0.5">{detailUser.status}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#F8F5FC]">
                <span className="text-[10px] uppercase tracking-wider text-[#6C5F78]">Preferred Language</span>
                <p className="font-semibold mt-0.5">
                  {detailUser.preferred_lang === "hi" ? "Hindi (हिन्दी)" : "English (EN)"}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#F8F5FC]">
                <span className="text-[10px] uppercase tracking-wider text-[#6C5F78]">Last Login</span>
                <p className="font-semibold mt-0.5">
                  {detailUser.last_login_at ? formatShortDate(detailUser.last_login_at) : "Never"}
                </p>
              </div>
            </div>
            {detailUser.bio && (
              <div className="p-3.5 rounded-lg border border-[#E5DDEE]">
                <span className="text-[10px] uppercase tracking-wider text-[#6C5F78] block mb-1">Bio</span>
                <p className="text-[#21152B]">{detailUser.bio}</p>
              </div>
            )}
          </div>
        )}
      </Dialog>

      {/* Create / Edit Dialog */}
      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit User Account" : "Create New User"}
        description={editing ? "Update account details, role, or reset password." : "Add a new user or admin member."}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <Label htmlFor="u-name">Full Name *</Label>
            <Input id="u-name" required value={fName} onChange={(e) => setFName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="u-email">Email Address *</Label>
            <Input id="u-email" type="email" required value={fEmail} onChange={(e) => setFEmail(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="u-pass">
              {editing ? "New Password (leave blank to keep current)" : "Password * (min 8 chars)"}
            </Label>
            <Input
              id="u-pass"
              type="password"
              required={!editing}
              minLength={editing ? undefined : 8}
              value={fPassword}
              onChange={(e) => setFPassword(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label htmlFor="u-role">Role</Label>
              <Select id="u-role" value={fRole} onChange={(e) => setFRole(e.target.value as UserRow["role"])}>
                <option value="ADMIN">Admin</option>
                <option value="EDITOR">Editor</option>
                <option value="VIEWER">Viewer</option>
                <option value="USER">User</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="u-status">Status</Label>
              <Select id="u-status" value={fStatus} onChange={(e) => setFStatus(e.target.value as UserRow["status"])}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="u-lang">Language</Label>
              <Select id="u-lang" value={fLang} onChange={(e) => setFLang(e.target.value as "en" | "hi")}>
                <option value="en">English</option>
                <option value="hi">Hindi</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editing ? "Update User" : "Create User"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete User Account"
        description={`Are you sure you want to permanently remove "${deleteTarget?.email}"?`}
      />
    </div>
  );
}
