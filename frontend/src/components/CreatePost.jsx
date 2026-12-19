import { useEffect, useRef, useState } from "react";
import { createPost } from "../api";

export default function CreatePost({ onPosted }) {
  const fileRef = useRef(null);
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function pickImage(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  function clearImage() {
    setImage(null);
    setPreview("");
    if (fileRef.current) fileRef.current.value = "";
  }

  async function submitPost() {
    setError("");

    if (!text.trim() && !image) {
      setError("Add some text or an image first");
      return;
    }

    const form = new FormData();
    form.append("text", text.trim());
    if (image) form.append("image", image);

    setBusy(true);
    try {
      const data = await createPost(form);
      setText("");
      clearImage();
      onPosted(data.post);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const canPost = Boolean(text.trim() || image) && !busy;

  return (
    <section className="create-box">
      <div className="create-head">
        <h2>Create Post</h2>
        <div className="create-tabs">
          <span className="chip active">All Posts</span>
          <span className="chip">Promotions</span>
        </div>
      </div>

      <p className="hint-banner">Share a post with text, an image, or both.</p>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What's on your mind?"
        rows={3}
      />

      {preview && (
        <div className="preview-wrap">
          <img src={preview} alt="Selected" />
          <button type="button" onClick={clearImage}>
            Remove
          </button>
        </div>
      )}

      {error && <p className="form-error">{error}</p>}

      <div className="create-actions">
        <div className="icon-row">
          <button type="button" onClick={() => fileRef.current.click()} title="Add image">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#1a73e8" strokeWidth="1.8">
              <path d="M4 8h3l2-2h6l2 2h3v11H4V8z" />
              <circle cx="12" cy="13" r="3.2" />
            </svg>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={pickImage}
          />
        </div>
        <button
          type="button"
          className={canPost ? "post-btn ready" : "post-btn"}
          onClick={submitPost}
          disabled={!canPost}
        >
          {busy ? "Posting..." : "Post"}
        </button>
      </div>
    </section>
  );
}
