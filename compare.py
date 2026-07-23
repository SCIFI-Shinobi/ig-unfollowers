def get_lines(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        # Lowercase everything and strip whitespace to do a robust comparison
        return [line.strip().lower() for line in f if line.strip()]

following = get_lines('following.txt')
followers = get_lines('followers.txt')

# Remove common headers like 'following', 'followers', 'search', 'search', etc.
ignore = {'following', 'followers', 'search'}
following_set = set(following) - ignore
followers_set = set(followers) - ignore

print(f"Total lines following: {len(following_set)}")
print(f"Total lines followers: {len(followers_set)}")

unfollowers = following_set - followers_set
print(f"\nLines in Following but not in Followers ({len(unfollowers)}):")
for u in sorted(unfollowers):
    print(u)
