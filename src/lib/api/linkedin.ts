// LinkedIn API client stub
export async function fetchLinkedInProfile(accessToken: string) {
    return { followers: 0, connections: 0 };
}
export async function fetchLinkedInPosts(accessToken: string, limit = 20) {
    return [];
}
