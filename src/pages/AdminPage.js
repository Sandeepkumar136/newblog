// src/pages/AdminPage.js
import React, { useEffect, useState } from 'react';
import { LoginForm, LogoutButton, useCurrentUser } from '../components/Auth';
import BlogForm from '../components/BlogFom';
import { databases, DB_ID, COLLECTION_ID } from '../appwrite';

export default function AdminPage() {
  const { user, ready, setUser } = useCurrentUser();
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');

  async function load() {
    setErr('');
    try {
      const res = await databases.listDocuments(DB_ID, COLLECTION_ID);
      const docs = (res.documents || []).sort((a, b) =>
        String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
      );
      setList(docs);
    } catch (e) {
      setErr(e?.message || 'Load failed');
    }
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(id) {
    if (!window.confirm('Delete this blog?')) return;
    try {
      await databases.deleteDocument(DB_ID, COLLECTION_ID, id);
      await load();
    } catch (e) {
      alert(e?.message || 'Delete failed');
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 16 }}>
      <h2>Admin Blog</h2>

      {!ready ? <div>Loading...</div> : null}
      {ready && !user ? (
        <LoginForm onAuth={(me) => setUser(me)} />
      ) : null}

      {ready && user ? (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>Logged in as {user.email}</div>
            <LogoutButton onLogout={() => window.location.reload()} />
          </div>

          <h3 style={{ marginTop: 16 }}>{editing ? 'Edit blog' : 'Add new blog'}</h3>
          <BlogForm
            me={user}
            editingDoc={editing}
            onSaved={() => { setEditing(null); load(); }}
            onCancel={() => setEditing(null)}
          />

          <h3 style={{ marginTop: 24 }}>All blogs</h3>
          {err && <div style={{ color: 'red' }}>{err}</div>}
          <div style={{ display: 'grid', gap: 8 }}>
            {list.map(doc => (
              <div key={doc.$id} style={{ border: '1px solid #eee', padding: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{doc.heading}</div>
                    <div style={{ color: '#555' }}>{doc.subtitle}</div>
                    <div style={{ fontSize: 12, color: '#888' }}>{new Date(doc.$createdAt).toLocaleString()}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => setEditing(doc)}>Edit</button>
                    <button onClick={() => handleDelete(doc.$id)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
