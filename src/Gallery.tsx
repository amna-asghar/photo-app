import { useEffect, useState, type ChangeEvent } from "react";
import { uploadData, list, getUrl } from "aws-amplify/storage";
import { fetchAuthSession } from "aws-amplify/auth";

export default function Gallery() {
  const [urls, setUrls] = useState<string[]>([]);
  const [status, setStatus] = useState("");

  async function loadImages() {
    const { identityId } = await fetchAuthSession();
    const result = await list({ path: `photos/${identityId}/` });
    const links = await Promise.all(
      result.items.map(async (item) =>
        (await getUrl({ path: item.path })).url.toString(),
      ),
    );
    setUrls(links);
  }

  useEffect(() => {
    loadImages().catch((e) => setStatus("Error: " + String(e)));
  }, []);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setStatus("Uploading...");
      const { identityId } = await fetchAuthSession();
      await uploadData({
        path: `photos/${identityId}/${Date.now()}-${file.name}`,
        data: file,
        options: { contentType: file.type },
      }).result;
      setStatus("Uploaded");
      await loadImages();
    } catch (err) {
      setStatus("Error: " + String(err));
    }
  }

  return (
    <section>
      <h2>Photo gallery</h2>
      <input type="file" accept="image/*" onChange={onFile} />
      <p>{status}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {urls.map((u) => (
          <img key={u} src={u} alt="uploaded" width={150} />
        ))}
      </div>
    </section>
  );
}
