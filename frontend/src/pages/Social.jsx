import { useEffect, useState } from "react";
import { getActivity, getPosts } from "../api";
import BottomNav from "../components/BottomNav";
import CreatePost from "../components/CreatePost";
import Header from "../components/Header";
import PostCard from "../components/PostCard";
import { useAuth } from "../context/AuthContext";

const FILTERS = [
  { id: "latest", label: "All Post" },
  { id: "likes", label: "Most Liked" },
  { id: "comments", label: "Most Commented" },
];

export default function Social() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("latest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activity, setActivity] = useState({
    postedToday: false,
    likesToday: 0,
    commentsToday: 0,
  });

  async function loadFeed(nextPage, replace) {
    setLoading(true);
    setError("");
    try {
      const data = await getPosts({ page: nextPage, search: query, sort });
      setPosts((prev) => (replace ? data.posts : [...prev, ...data.posts]));
      setHasMore(data.hasMore);
      setPage(nextPage);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadActivity() {
    try {
      const data = await getActivity();
      setActivity(data);
    } catch (err) {}
  }

  useEffect(() => {
    loadFeed(1, true);
    loadActivity();
  }, [query, sort]);

  function updatePost(updated) {
    setPosts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    loadActivity();
  }

  function addPost(newPost) {
    setPosts((prev) => [newPost, ...prev]);
    loadActivity();
  }

  function runSearch(e) {
    e.preventDefault();
    setQuery(search.trim());
  }

  const likeGoal = Math.min(activity.likesToday + activity.commentsToday, 15);
  const pointsLeft =
    (activity.postedToday ? 0 : 100) + Math.max(0, 15 - likeGoal) * 5;

  return (
    <div className="app-shell">
      <Header />

      <form className="search-row" onSubmit={runSearch}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search promotions, users, posts..."
        />
        <button type="submit" aria-label="Search">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="6" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
        </button>
      </form>

      <section className="reward-card">
        <div className="reward-top">
          <div>
            <h3>Daily Social Rewards</h3>
            <p>Complete tasks to earn bonus points</p>
          </div>
          <span className="pts-left">+{pointsLeft} Pts Left</span>
        </div>

        <div className="reward-item">
          <div>
            <strong>Publish Your 1st Post</strong>
            <p>Share a post today and get +100 Points!</p>
          </div>
          <span className={activity.postedToday ? "pill done" : "pill"}>
            {activity.postedToday ? "Done" : "+100 Pts"}
          </span>
        </div>

        <div className="reward-item">
          <div>
            <strong>Like & Comment on Posts</strong>
            <p>+5 Pts per post · Like & comment</p>
          </div>
          <span className="count-pill">{likeGoal} / 15</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: (likeGoal / 15) * 100 + "%" }} />
        </div>
      </section>

      <CreatePost onPosted={addPost} />

      <div className="filter-row">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={sort === item.id ? "chip active" : "chip"}
            onClick={() => setSort(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && <p className="form-error feed-error">{error}</p>}

      <div className="feed">
        {!loading && posts.length === 0 && (
          <p className="empty-feed">No posts yet. Be the first to share something.</p>
        )}

        {posts.map((post) => (
          <PostCard key={post.id} post={post} onChange={updatePost} />
        ))}

        {hasMore && (
          <button
            type="button"
            className="load-more"
            onClick={() => loadFeed(page + 1, false)}
            disabled={loading}
          >
            {loading ? "Loading..." : "Load more"}
          </button>
        )}
      </div>

      <p className="signed-in">Signed in as @{user.username}</p>
      <BottomNav />
    </div>
  );
}
