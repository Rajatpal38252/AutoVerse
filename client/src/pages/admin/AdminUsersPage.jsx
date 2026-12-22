import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, Shield, UserCheck, UserX } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../../components/LoadingState';
import { formatDate, getApiErrorMessage } from '../../utils/formatters';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = (q = search, role = roleFilter) => {
    setLoading(true);
    adminAPI
      .users({ search: q || undefined, role: role || undefined, limit: 30 })
      .then((res) => setUsers(res.data.data?.users || []))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter]);

  const handleUpdate = async (userId, payload, successMsg) => {
    try {
      await adminAPI.updateUser(userId, payload);
      toast.success(successMsg);
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold">Manage Users</h1>
        <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
          Review accounts, manage role permissions, and control active access.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          load(search, roleFilter);
        }}
        className="surface-card p-3 flex flex-col sm:flex-row gap-2"
      >
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name or email..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="input-field sm:w-40"
        >
          <option value="">All Roles</option>
          <option value="user">Users</option>
          <option value="admin">Admins</option>
        </select>
        <button type="submit" className="btn-secondary">
          Filter
        </button>
      </form>

      {loading ? (
        <PageLoader label="Loading users..." />
      ) : (
        <div className="surface-card overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500 bg-slate-100/70 dark:bg-[#111827]">
                <th className="p-4">User</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4">Joined</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {users.map((u) => {
                const isSelf = String(u._id) === String(currentUser?._id);
                return (
                  <tr key={u._id}>
                    <td className="p-4">
                      <p className="font-medium">
                        {u.name} {isSelf && <span className="text-xs text-[#38BDF8]">(You)</span>}
                      </p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="p-4">
                      <span
                        className={`badge capitalize ${
                          u.role === 'admin'
                            ? 'bg-[#2563EB]/15 text-[#38BDF8]'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`badge ${
                          u.isActive
                            ? 'bg-[#22C55E]/15 text-[#22C55E]'
                            : 'bg-[#EF4444]/15 text-[#EF4444]'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                    <td className="p-4 text-right space-x-1">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() =>
                          handleUpdate(
                            u._id,
                            { role: u.role === 'admin' ? 'user' : 'admin' },
                            `Role updated to ${u.role === 'admin' ? 'user' : 'admin'}.`
                          )
                        }
                        className="btn-ghost text-xs py-1.5 px-2.5 disabled:opacity-40"
                        title="Toggle Role"
                      >
                        <Shield className="h-3.5 w-3.5" />
                        {u.role === 'admin' ? 'Make User' : 'Make Admin'}
                      </button>
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() =>
                          handleUpdate(
                            u._id,
                            { isActive: !u.isActive },
                            u.isActive ? 'User deactivated.' : 'User activated.'
                          )
                        }
                        className={`btn-ghost text-xs py-1.5 px-2.5 disabled:opacity-40 ${
                          u.isActive ? 'text-[#EF4444]' : 'text-[#22C55E]'
                        }`}
                      >
                        {u.isActive ? (
                          <>
                            <UserX className="h-3.5 w-3.5" /> Deactivate
                          </>
                        ) : (
                          <>
                            <UserCheck className="h-3.5 w-3.5" /> Activate
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
