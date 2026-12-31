import { useEffect, useState } from 'react';

export interface PlatformDef {
  key: string;
  label: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'team_admin' | 'seller' | 'buyer';
  allowedPlatforms: string[];
  storeName?: string;
}

const FALLBACK_PLATFORMS: PlatformDef[] = [
  { key: 'marketfront', label: 'Marketfront (:3000)' },
  { key: 'command_dashboard', label: 'Command (:5173)' },
  { key: 'wordpress', label: 'WordPress (:8082)' },
  { key: 'catalog_api', label: 'Catalog API (:8201)' },
  { key: 'analytics_api', label: 'AI API (:8404)' },
  { key: 'search_api', label: 'Search API (:8503)' },
];

export function TeamAccessPanel({
  catalogApi,
  token,
  currentUserId,
}: {
  catalogApi: string;
  token: string;
  currentUserId: string;
}) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [platforms, setPlatforms] = useState<PlatformDef[]>(FALLBACK_PLATFORMS);
  const [notice, setNotice] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPlatforms, setNewPlatforms] = useState<string[]>(['marketfront', 'command_dashboard']);

  const loadAll = async () => {
    try {
      const [uRes, pRes] = await Promise.all([
        fetch(`${catalogApi}/api/v1/admin/users`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${catalogApi}/api/v1/admin/platforms`),
      ]);
      if (uRes.ok) {
        const j = await uRes.json();
        setUsers(j.data || []);
      }
      if (pRes.ok) {
        const p = await pRes.json();
        if (Array.isArray(p.data) && p.data.length) setPlatforms(p.data);
      }
    } catch {
      setNotice('Gagal memuat daftar akun dari API.');
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalogApi, token]);

  const togglePlatform = async (user: AdminUser, key: string) => {
    if (user.role === 'super_admin') return;
    const has = user.allowedPlatforms.includes(key);
    const next = has
      ? user.allowedPlatforms.filter((k) => k !== key)
      : [...user.allowedPlatforms, key];
    const res = await fetch(`${catalogApi}/api/v1/admin/users/${user.id}/access`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ allowedPlatforms: next.length ? next : ['marketfront'] }),
    });
    if (res.ok) {
      setNotice(`Akses platform '${user.email}' diperbarui.`);
      loadAll();
    }
  };

  const createMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    const res = await fetch(`${catalogApi}/api/v1/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name,
        email,
        password,
        role: 'team_admin',
        allowedPlatforms: newPlatforms,
      }),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      setNotice(j.message || 'Gagal menambah anggota tim');
      return;
    }
    setName('');
    setEmail('');
    setPassword('');
    setNotice(`Anggota Team Compastian '${j.user?.email}' berhasil ditambahkan.`);
    loadAll();
  };

  const deleteMember = async (user: AdminUser) => {
    if (user.id === currentUserId) return;
    const res = await fetch(`${catalogApi}/api/v1/admin/users/${user.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setNotice(`Akun '${user.email}' dihapus.`);
      loadAll();
    }
  };

  return (
    <section className="glass card" style={{ marginTop: 18 }}>
      <div className="card-head" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="card-title">🛡 Super Global Admin — Akun &amp; Akses Team Compastian</h2>
          <div className="mono" style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
            Atur izin login lintas-platform untuk setiap anggota tim &amp; akun marketplace
          </div>
        </div>
        <span className="badge mono" style={{ color: '#6ee7b7', borderColor: 'rgba(16,185,129,0.35)' }}>
          {users.length} akun terdaftar
        </span>
      </div>

      {notice && (
        <div style={{ marginBottom: 12, padding: '8px 12px', borderRadius: 10, border: '1px solid rgba(255,176,32,0.35)', background: 'rgba(255,106,26,0.1)', fontSize: 12, color: '#fde68a' }}>
          {notice}
        </div>
      )}

      {/* Add new Team Compastian member */}
      <form onSubmit={createMember} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, marginBottom: 14, padding: 12, borderRadius: 14, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.025)' }}>
        <input required placeholder="Nama anggota tim" value={name} onChange={(e) => setName(e.target.value)} className="ctrl-input" />
        <input required type="email" placeholder="email@compastian.com" value={email} onChange={(e) => setEmail(e.target.value)} className="ctrl-input" />
        <input required type="password" minLength={6} placeholder="Password (min 6)" value={password} onChange={(e) => setPassword(e.target.value)} className="ctrl-input" />
        <button type="submit" className="btn-primary">+ Tambah Team</button>
        <div style={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: 11.5, color: '#cbd5e1', paddingTop: 4 }}>
          <span className="mono" style={{ color: '#ffb020' }}>Allow Akses:</span>
          {platforms.map((p) => (
            <label key={p.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={newPlatforms.includes(p.key)}
                onChange={() =>
                  setNewPlatforms((prev) =>
                    prev.includes(p.key) ? prev.filter((k) => k !== p.key) : [...prev, p.key],
                  )
                }
              />
              {p.label.split(' ')[0]}
            </label>
          ))}
        </div>
      </form>

      <div className="table-scroll" style={{ maxHeight: 340 }}>
        <table>
          <thead>
            <tr>
              <th>Akun</th>
              <th>Role</th>
              <th>Izin Akses Platform</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <div style={{ color: '#fff', fontWeight: 600 }}>{u.name}</div>
                  <div className="mono" style={{ fontSize: 11, color: '#9ca3af' }}>{u.email}</div>
                </td>
                <td>
                  <span className="badge mono" style={{ textTransform: 'uppercase', color: u.role === 'super_admin' ? '#6ee7b7' : u.role === 'team_admin' ? '#ffb020' : '#cbd5e1' }}>
                    {u.role}
                  </span>
                </td>
                <td>
                  {u.role === 'super_admin' ? (
                    <span className="mono" style={{ fontSize: 11.5, color: '#6ee7b7' }}>SEMUA PLATFORM (*)</span>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {platforms.map((p) => {
                        const on = u.allowedPlatforms.includes(p.key);
                        return (
                          <button
                            key={p.key}
                            type="button"
                            onClick={() => togglePlatform(u, p.key)}
                            className="badge mono"
                            style={{
                              cursor: 'pointer',
                              fontSize: 10,
                              color: on ? '#fff' : '#64748b',
                              borderColor: on ? 'rgba(255,106,26,0.7)' : 'rgba(255,255,255,0.08)',
                              background: on ? 'rgba(255,106,26,0.22)' : 'transparent',
                            }}
                          >
                            {on ? '✓ ' : ''}{p.key}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </td>
                <td>
                  {u.id !== currentUserId && u.role !== 'super_admin' ? (
                    <button
                      type="button"
                      className="badge mono"
                      style={{ cursor: 'pointer', color: '#fda4af', borderColor: 'rgba(244,63,94,0.3)' }}
                      onClick={() => deleteMember(u)}
                    >
                      Hapus
                    </button>
                  ) : (
                    <span className="mono" style={{ fontSize: 11, color: '#64748b' }}>—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
