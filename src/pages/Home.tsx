import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Home.css';

interface Tweet {
  _id: string;
  content: string;
  author: { _id: string; username: string; displayName: string };
  likes: string[];
  likeCount: number;
  retweetCount: number;
  createdAt: string;
}

const Home: React.FC = () => {
  const { user, logout } = useAuth();
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [tweetContent, setTweetContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [activePage, setActivePage] = useState('home');
  const [searchTerm, setSearchTerm] = useState('');
  const [following, setFollowing] = useState<string[]>([]);
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

  const fetchTweets = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/tweets?page=1&limit=50`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });
      setTweets(res.data.data || []);
    } catch (err) {
      console.error('Error fetching tweets:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTweet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tweetContent.trim()) return;
    try {
      const res = await axios.post(`${API_URL}/tweets`, { content: tweetContent }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      });
      setTweets([res.data.data, ...tweets]);
      setTweetContent('');
    } catch (err) {
      console.error('Error creating tweet:', err);
    }
  };

  const handleLike = async (tweetId: string) => {
    try {
      await axios.post(`${API_URL}/tweets/${tweetId}/like`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      });
      fetchTweets();
    } catch (err) {
      console.error('Error liking tweet:', err);
    }
  };

  const handleDelete = async (tweetId: string) => {
    try {
      await axios.delete(`${API_URL}/tweets/${tweetId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      });
      setTweets(tweets.filter((t) => t._id !== tweetId));
    } catch (err) {
      console.error('Error deleting tweet:', err);
    }
  };

  const handleFollow = async (userId: string) => {
    try {
      await axios.post(`${API_URL}/users/${userId}/follow`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      });
      setFollowing([...following, userId]);
    } catch (err) {
      console.error('Error following user:', err);
    }
  };

  const handleUnfollow = async (userId: string) => {
    try {
      await axios.post(`${API_URL}/users/${userId}/unfollow`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      });
      setFollowing(following.filter((id) => id !== userId));
    } catch (err) {
      console.error('Error unfollowing user:', err);
    }
  };

  const handleRetweet = async (tweetId: string) => {
    try {
      await axios.post(`${API_URL}/tweets/${tweetId}/retweet`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      });
      fetchTweets();
    } catch (err) {
      console.error('Error retweeting:', err);
    }
  };

  useEffect(() => {
    fetchTweets();
    if (user?.following) {
      setFollowing(user.following as string[]);
    }
  }, [user]);

  const filteredTweets = tweets.filter(t =>
    t.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.author.displayName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const userTweets = tweets.filter((t) => t.author._id === user?._id);

  const TweetItem = ({ tweet }: { tweet: Tweet }) => (
    <div style={{ padding: '1rem', borderBottom: '1px solid #2f3336', display: 'flex', gap: '1rem' }}>
      <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#1da1f2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#fff' }}>
        {tweet.author.displayName?.charAt(0)}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <strong>{tweet.author.displayName}</strong>
            <span style={{ color: '#71767b', marginLeft: '0.5rem' }}>@{tweet.author.username}</span>
          </div>
          {user?._id !== tweet.author._id && (
            <button 
              onClick={() => following.includes(tweet.author._id) ? handleUnfollow(tweet.author._id) : handleFollow(tweet.author._id)} 
              style={{ 
                background: following.includes(tweet.author._id) ? '#2f3336' : '#1da1f2', 
                color: '#fff', 
                border: 'none', 
                padding: '0.5rem 1rem', 
                borderRadius: '20px', 
                cursor: 'pointer', 
                fontWeight: 'bold', 
                fontSize: '0.9rem' 
              }}
            >
              {following.includes(tweet.author._id) ? 'Following' : 'Follow'}
            </button>
          )}
          {user?._id === tweet.author._id && (
            <button 
              onClick={() => handleDelete(tweet._id)} 
              style={{ background: 'none', border: 'none', color: '#1da1f2', cursor: 'pointer', fontSize: '1.2rem' }}
            >
              ⋯
            </button>
          )}
        </div>
        <p style={{ marginTop: '0.5rem', marginBottom: '0.5rem' }}>{tweet.content}</p>
        <div style={{ display: 'flex', gap: '2rem', color: '#71767b', fontSize: '0.9rem' }}>
          <button onClick={() => handleLike(tweet._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>❤️ {tweet.likeCount}</button>
          <button onClick={() => handleRetweet(tweet._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>🔄 {tweet.retweetCount}</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="twitter-container">
      <aside className="sidebar">
        <div className="logo">𝕏</div>
        <nav className="nav-menu">
          <button onClick={() => setActivePage('home')} className={`nav-item ${activePage === 'home' ? 'active' : ''}`} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', width: '100%', textAlign: 'left', padding: '0.75rem 1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span className="icon">🏠</span><span>Home</span>
          </button>
          <button onClick={() => setActivePage('explore')} className={`nav-item ${activePage === 'explore' ? 'active' : ''}`} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', width: '100%', textAlign: 'left', padding: '0.75rem 1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span className="icon">🔍</span><span>Explore</span>
          </button>
          <button onClick={() => setActivePage('profile')} className={`nav-item ${activePage === 'profile' ? 'active' : ''}`} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', width: '100%', textAlign: 'left', padding: '0.75rem 1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span className="icon">👤</span><span>Profile</span>
          </button>
        </nav>
        <button className="tweet-btn">Post</button>
        <div className="user-profile">
          <div className="user-info">
            <div className="user-avatar">{user?.displayName?.charAt(0) || 'U'}</div>
            <div>
              <div className="user-name">{user?.displayName}</div>
              <div className="user-handle">@{user?.username}</div>
            </div>
          </div>
          <button onClick={logout} className="logout-btn" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>⋯</button>
        </div>
      </aside>

      <main className="main-feed">
        {activePage === 'home' && (
          <>
            <header className="feed-header"><h2>Home</h2></header>
            <div className="compose-tweet">
              <div className="compose-avatar">{user?.displayName?.charAt(0) || 'U'}</div>
              <form onSubmit={handleTweet} className="compose-form">
                <textarea value={tweetContent} onChange={(e) => setTweetContent(e.target.value)} placeholder="What's happening!?" className="compose-textarea" maxLength={280} />
                <div className="compose-footer">
                  <button type="submit" disabled={!tweetContent.trim()} className="post-btn">Post</button>
                </div>
                <div className="char-count">{tweetContent.length}/280</div>
              </form>
            </div>
            <div className="tweets-feed">
              {loading ? <div style={{ padding: '2rem', textAlign: 'center', color: '#71767b' }}>Loading...</div> : tweets.length === 0 ? <div style={{ padding: '2rem', textAlign: 'center', color: '#71767b' }}>No tweets yet</div> : tweets.map((tweet) => <TweetItem key={tweet._id} tweet={tweet} />)}
            </div>
          </>
        )}

        {activePage === 'explore' && (
          <>
            <header className="feed-header"><h2>Explore</h2></header>
            <div style={{ padding: '1rem' }}>
              <input type="text" placeholder="Search tweets or users..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', backgroundColor: '#2f3336', borderRadius: '20px', border: 'none', color: '#fff', fontSize: '1rem' }} />
              {filteredTweets.length === 0 ? <div style={{ color: '#71767b', textAlign: 'center', padding: '2rem' }}>No results found</div> : filteredTweets.map(tweet => <TweetItem key={tweet._id} tweet={tweet} />)}
            </div>
          </>
        )}

        {activePage === 'profile' && (
          <>
            <header className="feed-header"><h2>Profile</h2></header>
            <div style={{ padding: '1rem' }}>
              <div style={{ marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid #2f3336' }}>
                <h2 style={{ marginBottom: '0.5rem' }}>{user?.displayName}</h2>
                <p style={{ color: '#71767b', marginBottom: '1rem' }}>@{user?.username}</p>
                <div style={{ display: 'flex', gap: '2rem', color: '#71767b' }}>
                  <div><strong style={{ color: '#fff' }}>{userTweets.length}</strong> Posts</div>
                  <div><strong style={{ color: '#fff' }}>{user?.followingCount || 0}</strong> Following</div>
                  <div><strong style={{ color: '#fff' }}>{user?.followerCount || 0}</strong> Followers</div>
                </div>
              </div>
              {userTweets.length === 0 ? <div style={{ color: '#71767b', textAlign: 'center', padding: '2rem' }}>No tweets yet</div> : userTweets.map(tweet => <TweetItem key={tweet._id} tweet={tweet} />)}
            </div>
          </>
        )}
      </main>

      <aside className="right-sidebar">
        <div className="search-box">
          <input type="text" placeholder="Search Twitter" className="search-input" disabled style={{ cursor: 'not-allowed', opacity: '0.5' }} />
        </div>
      </aside>
    </div>
  );
};

export default Home;
