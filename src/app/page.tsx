import Image from "next/image";
import Link from "next/link";

type IconName =
  | "search"
  | "message"
  | "bell"
  | "menu"
  | "plus"
  | "heart"
  | "comment"
  | "share"
  | "home"
  | "bag"
  | "game"
  | "reels"
  | "profile"
  | "globe"
  | "more";

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "search":
      return <svg {...common}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>;
    case "message":
      return <svg {...common}><path d="M20.5 11.5a8.5 8.5 0 0 1-12.4 7.6L3 20l.9-4.6A8.5 8.5 0 1 1 20.5 11.5Z" /><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" /></svg>;
    case "bell":
      return <svg {...common}><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>;
    case "menu":
      return <svg {...common}><path d="M4 6h16M4 12h16M4 18h16" /></svg>;
    case "plus":
      return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "heart":
      return <svg {...common}><path d="M20.8 8.8c0 5.2-8.8 10.1-8.8 10.1S3.2 14 3.2 8.8A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.8 2.3Z" /></svg>;
    case "comment":
      return <svg {...common}><path d="M20 11.5a8 8 0 0 1-11.7 7.1L4 20l1-4.2A8 8 0 1 1 20 11.5Z" /></svg>;
    case "share":
      return <svg {...common}><path d="M14 5 20 11l-6 6" /><path d="M20 11H9a5 5 0 0 0-5 5v3" /></svg>;
    case "home":
      return <svg {...common}><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" /></svg>;
    case "bag":
      return <svg {...common}><path d="M4 8h16l-1 13H5L4 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></svg>;
    case "game":
      return <svg {...common}><path d="M6 8h12a4 4 0 0 1 3.8 5.2l-1 3.2a2 2 0 0 1-3.3 1l-2-1.8h-7l-2 1.8a2 2 0 0 1-3.3-1l-1-3.2A4 4 0 0 1 6 8Z" /><path d="M8 11v4M6 13h4M16 12h.01M18 14h.01" /></svg>;
    case "reels":
      return <svg {...common}><rect x="3" y="4" width="18" height="17" rx="3" /><path d="M3 9h18M8 4l3 5M15 4l3 5M10 13l5 3-5 3Z" /></svg>;
    case "profile":
      return <svg {...common}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
    case "globe":
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>;
    case "more":
      return <svg {...common}><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></svg>;
  }
}

const image = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

const stories = [
  { name: "Riya Islam", level: "Lv.6", score: "7.8", photo: "photo-1534528741775-53994a69daeb" },
  { name: "Tanha Akter", level: "Lv.8", score: "9.1", photo: "photo-1524504388940-b1c1722653e1" },
  { name: "Nusrat Jahan", level: "Lv.7", score: "8.4", photo: "photo-1531123897727-8f129e1688ce" },
  { name: "Mim Sultana", level: "Lv.9", score: "9.2", photo: "photo-1529139574466-a303027c1d8b" },
];

const initialPosts = [
  {
    id: 1,
    name: "Nusrat Jahan",
    time: "2 hours ago",
    avatar: "photo-1531123897727-8f129e1688ce",
    text: "জীবনটা আসলে অনেক সুন্দর...\nভালো মানুষ পাশে ❤️",
    photos: [
      "photo-1534528741775-53994a69daeb",
      "photo-1470252649378-9c29740c9fa8",
      "photo-1490750967868-88aa4486c946",
    ],
    likes: "8.5K",
    comments: 426,
    shares: 210,
  },
];

const navItems: { label: string; icon: IconName }[] = [
  { label: "Home", icon: "home" },
  { label: "Shopping", icon: "bag" },
  { label: "Gaming", icon: "game" },
  { label: "Reels", icon: "reels" },
  { label: "Profile", icon: "profile" },
];

export default function Home() {
  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="SKP home">
          <span className="brand-mark"><span>S</span><i>▮</i></span>
          <span className="brand-copy"><strong>SKP</strong><small>Connect · Share · Grow</small></span>
        </Link>
        <label className="search-box">
          <Icon name="search" size={23} />
          <input
            aria-label="Search creators"
            placeholder="Search..."
            title="Creator search will be enabled with the persistent feed service."
            disabled
          />
        </label>
        <div className="header-actions">
          <button className="icon-button message-button" aria-label="Messages" title="Messaging is not available yet." disabled>
            <Icon name="message" size={27} /><span className="count-dot">3</span>
          </button>
          <button className="icon-button" aria-label="Notifications" title="Notifications are not available yet." disabled><Icon name="bell" size={26} /></button>
          <button className="icon-button" aria-label="Open menu" title="More SKP features are not available yet." disabled><Icon name="menu" size={29} /></button>
        </div>
      </header>

      <section className="stories-section" aria-label="Creator stories">
        <button className="create-story" title="Post creation will be enabled with the feed service." disabled>
          <span className="create-story-icon"><Icon name="plus" size={44} /></span>
          <strong>Create<br />Post</strong>
        </button>
        {stories.map((story) => (
          <button className="story" key={story.name} title="Stories are not available yet." disabled>
            <span className="story-ring">
              <Image src={image(story.photo, 240)} alt="" width={240} height={240} unoptimized />
              <span className="level-badge">👑 {story.level}</span>
            </span>
            <strong>{story.name}</strong>
            <span className="story-score">{story.score}</span>
          </button>
        ))}
      </section>

      <section className="promo-banner" aria-label="SKP community promotion">
        <div className="promo-copy">
          <span className="promo-wordmark">SKP</span>
          <strong>Connect · Share · Grow</strong>
          <p>Be a part of our amazing community!</p>
          <Link href="/signup">Join Now <span>→</span></Link>
        </div>
        <Image className="promo-person" src={image("photo-1529139574466-a303027c1d8b", 700)} alt="" width={700} height={900} unoptimized />
        <span className="promo-heart heart-one">♥</span>
        <span className="promo-heart heart-two">♥</span>
      </section>
      <div className="carousel-dots" aria-label="Banner 1 of 4"><i className="selected" /><i /><i /><i /></div>

      <section className="feed" aria-label="Community feed">
        {initialPosts.map((post) => (
          <article className="post-card" key={post.id}>
            <div className="post-heading">
              <Image className="post-avatar" src={image(post.avatar, 180)} alt={`${post.name} profile`} width={180} height={180} unoptimized />
              <div className="post-author">
                <strong>{post.name}<span className="verified">✓</span></strong>
                <span>{post.time} · <Icon name="globe" size={15} /></span>
              </div>
              <button className="post-more" aria-label="More post options" title="Post options are not available yet." disabled><Icon name="more" size={25} /></button>
            </div>
            <p className="post-text">{post.text}</p>
            {post.photos.length > 0 && (
              <div className="post-gallery">
                <Image className="gallery-main" src={image(post.photos[0], 900)} alt="Community post" width={900} height={900} unoptimized />
                <div className="gallery-side">
                  <Image src={image(post.photos[1], 500)} alt="Post gallery" width={500} height={500} unoptimized />
                  <Image src={image(post.photos[2], 500)} alt="Flowers in the post gallery" width={500} height={500} unoptimized />
                </div>
              </div>
            )}
            <div className="post-actions">
              <button title="Reactions are not available yet." disabled>
                <span className="reaction-icons"><span className="like-circle">👍</span><span className="love-circle">♥</span></span>
                {post.likes}
              </button>
              <button title="Comments are not available yet." disabled><Icon name="comment" size={28} />{post.comments}</button>
              <button title="Sharing is not available yet." disabled><Icon name="share" size={29} />{post.shares}</button>
            </div>
          </article>
        ))}
      </section>

      <article className="sponsored-card">
        <div className="product-art" aria-hidden="true"><span>✿</span><b>BEAUTY<br />CARE</b><i>✧</i></div>
        <div className="sponsored-copy">
          <span className="sponsored-label">◢ Sponsored</span>
          <strong>Beauty Care Bangladesh <span className="verified">✓</span></strong>
          <p>Glow Naturally, Always Beautiful <span>♥</span></p>
        </div>
        <button className="shop-button" title="Shopping is not available yet." disabled>Shop Now <span>→</span></button>
        <button className="sponsored-more" aria-label="Sponsored options" title="Sponsored options are not available yet." disabled><Icon name="more" size={24} /></button>
      </article>

      <nav className="bottom-nav" aria-label="Main navigation">
        {navItems.map((item) => item.label === "Profile" ? (
          <Link className="nav-link" href="/profile" key={item.label}>
            <Icon name={item.icon} size={29} /><span>{item.label}</span>
          </Link>
        ) : (
          <button className={item.label === "Home" ? "active" : ""} key={item.label} disabled={item.label !== "Home"} title={item.label === "Home" ? "Home" : `${item.label} is not available yet.`}>
            <Icon name={item.icon} size={29} />
            <span>{item.label}</span>
            {item.label === "Reels" && <i className="new-badge">new</i>}
          </button>
        ))}
      </nav>
    </main>
  );
}
