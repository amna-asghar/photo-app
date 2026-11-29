import { useEffect, useState } from 'react';
import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/data';
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import outputs from '../amplify_outputs.json';
import type { Schema } from '../amplify/data/resource';

Amplify.configure(outputs);
const client = generateClient<Schema>();

function Photos() {
  const [photos, setPhotos] = useState<Array<Schema['Photo']['type']>>([]);
  const [caption, setCaption] = useState('');

  useEffect(() => {
    const sub = client.models.Photo.observeQuery().subscribe({
      next: ({ items }) => setPhotos([...items]),
    });
    return () => sub.unsubscribe();
  }, []);

  async function addPhoto() {
    if (!caption.trim()) return;
    await client.models.Photo.create({ caption });
    setCaption('');
  }

  return (
    <section>
      <input
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        placeholder="Photo caption"
      />
      <button onClick={addPhoto}>Add</button>
      <ul>
        {photos.map((p) => (
          <li key={p.id}>{p.caption}</li>
        ))}
      </ul>
    </section>
  );
}

function App() {
  return (
    <Authenticator socialProviders={['google']}>
      {({ signOut }) => (
        <main>
          <h1>My Photo App</h1>
          <button onClick={signOut}>Sign out</button>
          <Photos />
        </main>
      )}
    </Authenticator>
  );
}

export default App;