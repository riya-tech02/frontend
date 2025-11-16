export interface User {
  _id: string;
  username: string;
  email: string;
  displayName: string;
  bio?: string;
  profilePicture?: string;
  coverPhoto?: string;
  followers: string[];
  following: string[];
  followerCount: number;
  followingCount: number;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface Tweet {
  _id: string;
  author: User;
  content: string;
  media?: Media[];
  likes: string[];
  likeCount: number;
  commentCount: number;
  retweetCount: number;
  originalTweet?: Tweet;
  isRetweet: boolean;
  mentions: string[];
  hashtags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Media {
  type: 'image' | 'video';
  url: string;
  thumbnailUrl?: string;
}

export interface Comment {
  _id: string;
  tweet: string;
  author: User;
  content: string;
  likes: string[];
  likeCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  _id: string;
  sender: User;
  receiver: User;
  content: string;
  read: boolean;
  createdAt: string;
}

export interface Notification {
  _id: string;
  recipient: string;
  sender: User;
  type: 'like' | 'comment' | 'follow' | 'retweet' | 'mention';
  tweet?: Tweet;
  comment?: Comment;
  read: boolean;
  createdAt: string;
}

export interface APIResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  pagination?: Pagination;
  unreadCount?: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}