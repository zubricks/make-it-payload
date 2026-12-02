'use client'

import { useState } from 'react'
import './style.css'

const posts = [{ id: '1', title: 'First story', author: 'Ada' }, { id: '2', title: 'Second story', author: 'Lin' }]
export function Board() {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  return <main>
    <header><h1>Posts board</h1><a href="/admin/collections/posts">List</a><a href="/admin/compact-posts">Compact</a></header>
    <div className="toolbar"><label>Search<input value={query} onChange={event => setQuery(event.target.value)} /></label><button type="button" onClick={() => alert('Loaded')}>Refresh</button></div>
    <div className="cards">{posts.filter(post => post.title.includes(query)).map(post => <article key={post.id}>
      <div className="thumbnail">Image</div><h2>{post.title}</h2><p>Post author: {post.author}</p><p>Click the button below to edit this post.</p><button type="button" onClick={() => setEditing(post.id)}>Edit post</button>
    </article>)}</div>
    {editing && <div className="overlay"><h2>Edit post</h2><a href={'/admin/collections/posts/' + editing}>Open editor</a><button type="button" onClick={async () => {
      await fetch('/api/posts/' + editing, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ featured: true }) })
      alert('Saved'); setEditing(null)
    }}>Feature post</button><button type="button" onClick={() => setEditing(null)}>Close</button></div>}
  </main>
}
