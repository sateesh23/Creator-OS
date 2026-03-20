// YouTube API client stub
export async function fetchYouTubeChannel(accessToken: string) {
    return { subscribers: 0, videoCount: 0, viewCount: 0 };
}
export async function fetchYouTubeVideos(accessToken: string, limit = 20) {
    return [];
}
