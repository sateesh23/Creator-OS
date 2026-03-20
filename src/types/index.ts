// ── Creator OS — Type System ──

export interface User {
    id: string;
    display_name: string | null;
    avatar_url: string | null;
    niche: string | null;
    target_audience: string | null;
    content_tone: string | null;
    hook_style: string;
    content_pillars: string[];
    onboarding_completed: boolean;
    plan: string;
    created_at: string;
}

export type PlatformType = 'instagram' | 'youtube' | 'linkedin' | 'twitter';

export interface Platform {
    id: string;
    user_id: string;
    platform: PlatformType;
    platform_username: string | null;
    platform_user_id: string | null;
    access_token: string | null;
    refresh_token: string | null;
    token_expires_at: string | null;
    followers_count: number;
    following_count: number;
    posts_count: number;
    avg_engagement_rate: number;
    last_synced_at: string | null;
    is_connected: boolean;
    created_at: string;
}

export interface PlatformPost {
    id: string;
    platform_id: string;
    user_id: string;
    post_external_id: string | null;
    post_type: string | null;
    caption: string | null;
    thumbnail_url: string | null;
    post_url: string | null;
    views: number;
    likes: number;
    likes_count: number;
    comments: number;
    comments_count: number;
    shares: number;
    saves: number;
    engagement_rate: number;
    is_outlier: boolean;
    published_at: string | null;
    posted_at: string | null;
    fetched_at: string;
}

export interface Watchlist {
    id: string;
    user_id: string;
    name: string;
    platform: string | null;
    description: string | null;
    competitor_ids: string[];
    created_at: string;
}

export interface Competitor {
    id: string;
    user_id: string;
    watchlist_id: string | null;
    platform: string | null;
    competitor_username: string | null;
    competitor_display_name: string | null;
    competitor_external_id: string | null;
    avatar_url: string | null;
    followers_count: number;
    avg_engagement_rate: number;
    notes: string | null;
    last_synced_at: string | null;
    created_at: string;
}

export interface CompetitorPost {
    id: string;
    competitor_id: string;
    user_id: string;
    post_external_id: string | null;
    post_type: string | null;
    caption: string | null;
    thumbnail_url: string | null;
    post_url: string | null;
    views: number;
    likes: number;
    likes_count: number;
    comments: number;
    comments_count: number;
    shares: number;
    engagement_rate: number;
    is_outlier: boolean;
    hook_text: string | null;
    emotional_trigger: string | null;
    published_at: string | null;
    fetched_at: string;
}

export type IdeaStatus = 'idea' | 'scripting' | 'ready' | 'scheduled' | 'published';
export type HookType = 'negative' | 'curiosity';

export interface Idea {
    id: string;
    user_id: string;
    title: string;
    description: string | null;
    hook: string | null;
    hook_type: HookType | null;
    platform: string | null;
    content_type: string | null;
    pillar: string | null;
    content_pillar: string | null;
    status: IdeaStatus;
    ai_score: number;
    emotional_trigger: string | null;
    source_competitor_post_id: string | null;
    source_competitor: string | null;
    sort_order: number;
    created_at: string;
    updated_at: string;
}

export interface Script {
    id: string;
    idea_id: string;
    user_id: string;
    hook: string | null;
    voiceover: string | null;
    voiceover_script: string | null;
    broll_notes: string | null;
    cta: string | null;
    version: number;
    ai_generated: boolean;
    estimated_duration_seconds: number | null;
    created_at: string;
    updated_at: string;
}

export type ScheduledPostStatus = 'scheduled' | 'posted' | 'failed';

export interface ScheduledPost {
    id: string;
    user_id: string;
    platform_id: string;
    idea_id: string | null;
    caption: string | null;
    scheduled_at: string | null;
    status: ScheduledPostStatus;
    posted_at: string | null;
    created_at: string;
}

export interface AIConversation {
    id: string;
    user_id: string;
    title: string | null;
    messages: AIMessage[];
    context_type: string;
    created_at: string;
    updated_at: string;
}

export interface AIMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp?: string;
}

export interface Notification {
    id: string;
    user_id: string;
    type: string | null;
    title: string | null;
    message: string | null;
    link: string | null;
    is_read: boolean;
    created_at: string;
}

// ── Constants ──
export const PLATFORMS: PlatformType[] = ['instagram', 'youtube', 'linkedin', 'twitter'];

export const PLATFORM_LABELS: Record<PlatformType, string> = {
    instagram: 'Instagram',
    youtube: 'YouTube',
    linkedin: 'LinkedIn',
    twitter: 'Twitter',
};

export const IDEA_STATUSES: IdeaStatus[] = ['idea', 'scripting', 'ready', 'scheduled', 'published'];

export const IDEA_STATUS_LABELS: Record<IdeaStatus, string> = {
    idea: 'Idea',
    scripting: 'Scripting',
    ready: 'Ready',
    scheduled: 'Scheduled',
    published: 'Published',
};

export const EMOTIONAL_TRIGGERS = [
    'Curiosity', 'Fear of Missing Out', 'Surprise', 'Controversy',
    'Aspiration', 'Nostalgia', 'Urgency', 'Social Proof', 'Humor',
];

export const CONTENT_TYPES: Record<string, string[]> = {
    instagram: ['Reel', 'Carousel', 'Story', 'Post'],
    youtube: ['Short', 'Long-form Video', 'Community Post'],
    twitter: ['Tweet', 'Thread'],
    linkedin: ['Post', 'Article', 'Carousel'],
};
