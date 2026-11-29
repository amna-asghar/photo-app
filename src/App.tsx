import { useEffect, useState } from "react";
import { Amplify } from "aws-amplify";
import { generateClient } from "aws-amplify/data";
import { fetchAuthSession } from "aws-amplify/auth";
import Gallery from "./Gallery";
import { get } from "aws-amplify/api";
import { Authenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";
import outputs from "../amplify_outputs.json";
import type { Schema } from "../amplify/data/resource";

Amplify.configure(outputs);
const existingConfig = Amplify.getConfig();
const restApis =
  (
    outputs as {
      custom?: { API?: Record<string, { endpoint: string; region?: string }> };
    }
  ).custom?.API ?? {};
Amplify.configure({
  ...existingConfig,
  API: {
    ...existingConfig.API,
    REST: restApis,
  },
});
const client = generateClient<Schema>();

function Photos() {
  const [photos, setPhotos] = useState<Array<Schema["Photo"]["type"]>>([]);
  const [caption, setCaption] = useState("");

  useEffect(() => {
    const sub = client.models.Photo.observeQuery().subscribe({
      next: ({ items }) => setPhotos([...items]),
    });
    return () => sub.unsubscribe();
  }, []);

  async function addPhoto() {
    if (!caption.trim()) return;
    await client.models.Photo.create({ caption } as never);
    setCaption("");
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

function RestTest() {
  const [result, setResult] = useState("");

  async function callApi() {
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      const { body } = await get({
        apiName: "photoRestApi",
        path: "/photos/count",
        options: {
          headers: { Authorization: token ?? "" },
        },
      }).response;
      setResult(JSON.stringify(await body.json()));
    } catch (e) {
      setResult("Error: " + String(e));
    }
  }

  return (
    <section>
      <button onClick={callApi}>Call REST API</button>
      <p>{result}</p>
    </section>
  );
}
function App() {
  return (
    <Authenticator socialProviders={["google"]}>
      {({ signOut }) => (
        <main>
          <h1>My Photo App</h1>
          <button onClick={signOut}>Sign out</button>
          <Photos />
          <RestTest />
          <Gallery />
        </main>
      )}
    </Authenticator>
  );
}

export default App;
