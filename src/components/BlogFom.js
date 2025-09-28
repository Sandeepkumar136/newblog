// src/components/BlogForm.js
import React, { useEffect, useState } from 'react';
import { databases, DB_ID, COLLECTION_ID, ID, Permission, Role } from '../appwrite';
import { emptySection } from '../utils/Section';

export default function BlogForm({ me, editingDoc, onSaved, onCancel }) {
  // Controlled inputs
  const [title, setTitle] = useState(editingDoc?.heading ?? editingDoc?.title ?? '');
  const [subtitle, setSubtitle] = useState(editingDoc?.subtitle || '');
  const [sections, setSections] = useState(() => {
    if (editingDoc?.sectionsJson) {
      try { return JSON.parse(editingDoc.sectionsJson); } catch { return []; }
    }
    return [];
  });
  const [newType, setNewType] = useState('miniHeading');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  // Sync when entering/exiting edit mode
  useEffect(() => {
    if (editingDoc?.$id) {
      setTitle(editingDoc.heading ?? editingDoc.title ?? '');
      setSubtitle(editingDoc.subtitle || '');
      try { setSections(editingDoc.sectionsJson ? JSON.parse(editingDoc.sectionsJson) : []); }
      catch { setSections([]); }
      setNewType('miniHeading');
    } else {
      // back to create mode
      setTitle('');
      setSubtitle('');
      setSections([]);
      setNewType('miniHeading');
    }
  }, [editingDoc]);

  function addSection() {
    setSections(prev => [...prev, emptySection(newType)]);
  }

  function updateSection(idx, updater) {
    setSections(prev => prev.map((s, i) => (i === idx ? updater(s) : s)));
  }

  function removeSection(idx) {
    setSections(prev => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      // Only keys that exist in the collection schema
      const payload = {
        heading: title,
        subtitle,
        sectionsJson: JSON.stringify(sections),
        authorId: me?.$id || '' // keep only if 'authorId' exists in schema
      };

      let result;
      let message;

      if (editingDoc?.$id) {
        result = await databases.updateDocument(DB_ID, COLLECTION_ID, editingDoc.$id, payload);
        message = 'Blog updated';
      } else {
        // Public read; restrict updates/deletes to current user if available
        const perms = [Permission.read(Role.any())];
        if (me?.$id) {
          perms.push(Permission.update(Role.user(me.$id)));
          perms.push(Permission.delete(Role.user(me.$id)));
        }
        result = await databases.createDocument(DB_ID, COLLECTION_ID, ID.unique(), payload, perms);
        message = 'Blog added';
      }

      alert(message); // simple confirmation

      // Clear fields ONLY after creating a new post
      if (!editingDoc?.$id) {
        setTitle('');
        setSubtitle('');
        setSections([]);
        setNewType('miniHeading');
      }

      onSaved?.(result);
    } catch (error) {
      setErr(error?.message || 'Save failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
      <input
        placeholder="Heading"
        value={title}
        onChange={e => setTitle(e.target.value)}
        required
      />
      <input
        placeholder="Subtitle"
        value={subtitle}
        onChange={e => setSubtitle(e.target.value)}
        required
      />

      <div style={{ border: '1px solid #eee', padding: 12 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
          <select value={newType} onChange={e => setNewType(e.target.value)}>
            <option value="miniHeading">Mini Heading</option>
            <option value="miniSubtitle">Mini Subtitle</option>
            <option value="paragraph">Paragraph</option>
            <option value="rowList">Row List</option>
            <option value="gridList">Grid List</option>
          </select>
          <button type="button" onClick={addSection}>Add section</button>
        </div>

        {sections.map((sec, idx) => (
          <div key={idx} style={{ borderTop: '1px dashed #ddd', paddingTop: 8, marginTop: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{sec.type}</strong>
              <button type="button" onClick={() => removeSection(idx)}>Remove</button>
            </div>

            {['miniHeading', 'miniSubtitle', 'paragraph'].includes(sec.type) && (
              <textarea
                rows={sec.type === 'paragraph' ? 4 : 2}
                placeholder={sec.type === 'paragraph' ? 'Paragraph text' : 'Text'}
                value={sec.text || ''}
                onChange={e => updateSection(idx, s => ({ ...s, text: e.target.value }))}
              />
            )}

            {sec.type === 'rowList' && (
              <div style={{ display: 'grid', gap: 8 }}>
                <input
                  placeholder="Row list heading"
                  value={sec.heading || ''}
                  onChange={e => updateSection(idx, s => ({ ...s, heading: e.target.value }))}
                />
                {(sec.items || []).map((it, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8 }}>
                    <input
                      style={{ flex: 1 }}
                      placeholder={`Row item ${i + 1}`}
                      value={it}
                      onChange={e =>
                        updateSection(idx, s => {
                          const items = [...(s.items || [])];
                          items[i] = e.target.value;
                          return { ...s, items };
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateSection(idx, s => {
                          const items = [...(s.items || [])];
                          items.splice(i, 1);
                          return { ...s, items };
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => updateSection(idx, s => ({ ...s, items: [...(s.items || []), ''] }))}
                >
                  Add row item
                </button>
              </div>
            )}

            {sec.type === 'gridList' && (
              <div style={{ display: 'grid', gap: 8 }}>
                <input
                  placeholder="Grid list heading"
                  value={sec.heading || ''}
                  onChange={e => updateSection(idx, s => ({ ...s, heading: e.target.value }))}
                />
                {(sec.items || []).map((it, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8 }}>
                    <input
                      style={{ flex: 1 }}
                      placeholder={`Grid item ${i + 1}`}
                      value={it}
                      onChange={e =>
                        updateSection(idx, s => {
                          const items = [...(s.items || [])];
                          items[i] = e.target.value;
                          return { ...s, items };
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateSection(idx, s => {
                          const items = [...(s.items || [])];
                          items.splice(i, 1);
                          return { ...s, items };
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => updateSection(idx, s => ({ ...s, items: [...(s.items || []), ''] }))}
                >
                  Add grid item
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button type="submit" disabled={busy}>{editingDoc ? 'Update' : 'Publish'}</button>
        {onCancel && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
      {err && <div style={{ color: 'red' }}>{err}</div>}
    </form>
  );
}
