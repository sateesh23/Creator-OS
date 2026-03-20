// Twitter API client stub
export async function fetchTwitterProfile(accessToken: string) {
    return { followers_count: 0, following_count: 0, tweet_count: 0 };
}
export async function fetchTwitterTweets(accessToken: string, limit = 20) {
    return [];
}
