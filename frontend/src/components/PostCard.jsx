import { useState } from "react";
import { commentOnPost, likePost } from "../api";

function timeAgo(dateValue) {
  const diff = Date.now() - new Date(dateValue).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return mins + " min ago";
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours + " hours ago";
  const days = Math.floor(hours / 24);
  return days + " days ago";
}

function initials(username) {
  return (username || "U").slice(0, 2).toUpperCase();
}

export default function PostCard({ post, onChange }) {
  const [openComments, setOpenComments] = useState(false);
  const [showLikes, setShowLikes] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [busy, setBusy] = useState(false);

  async function toggleLike() {
    try {
      const data = await likePost(post.id);
      onChange(data.post);
    } catch (err) {
      alert(err.message);
    }
  }

  async function sendComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;

    setBusy(true);
    try {
      const data = await commentOnPost(post.id, commentText.trim());
      setCommentText("");
      setOpenComments(true);
      onChange(data.post);
    } catch (err) {
      alert(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="post-card">
      <div className="post-user">
        <div className="post-avatar">{initials(post.username)}</div>
        <div>
          <strong>@{post.username}</strong>
          <p>{timeAgo(post.createdAt)}</p>
        </div>
      </div>

      {post.text && <p className="post-text">{post.text}</p>}
      {post.image && (
        <img
          className="post-image"
          src={(import.meta.env.VITE_API_URL || "") + post.image}
          alt="Post attachment"
        />
      )}

      <div className="post-stats">
        <button type="button" onClick={() => setShowLikes((v) => !v)}>
          {post.likeCount} {post.likeCount === 1 ? "like" : "likes"}
        </button>
        <button type="button" onClick={() => setOpenComments((v) => !v)}>
          {post.commentCount} {post.commentCount === 1 ? "comment" : "comments"}
        </button>
      </div>

      {showLikes && (
        <p className="liked-by">
          {post.likedUsernames.length
            ? "Liked by " + post.likedUsernames.join(", ")
            : "No likes yet"}
        </p>
      )}

      <div className="post-actions">
        <button
          type="button"
          className={post.likedByMe ? "liked" : ""}
          onClick={toggleLike}
        >
          {post.likedByMe ? "Liked" : "Like"}
        </button>
        <button type="button" onClick={() => setOpenComments((v) => !v)}>
          Comment
        </button>
      </div>

      {openComments && (
        <div className="comment-box">
          {post.comments.length === 0 && <p className="muted">No comments yet</p>}
          {post.comments.map((comment) => (
            <p key={comment.id} className="comment-line">
              <strong>@{comment.username}</strong> {comment.text}
            </p>
          ))}

          <form onSubmit={sendComment} className="comment-form">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
            />
            <button type="submit" disabled={busy}>
              Send
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
