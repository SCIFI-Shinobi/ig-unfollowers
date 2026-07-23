import json

# Extract from following.json (uses 'title')
with open('following.json', 'r', encoding='utf-8') as f:
    following_data = json.load(f)
following_users = set()
for r in following_data.get('relationships_following', []):
    if 'title' in r and r['title']:
        following_users.add(r['title'])

# Extract from followers_1.json (uses 'value')
with open('followers_1.json', 'r', encoding='utf-8') as f:
    followers_data = json.load(f)
followers_users = set()
for r in followers_data:
    for sld in r.get('string_list_data', []):
        if 'value' in sld:
            followers_users.add(sld['value'])

print(f"Following (from JSON): {len(following_users)}")
print(f"Followers (from JSON): {len(followers_users)}")

not_following_back = following_users - followers_users
print(f"\nNot following back (JSON) ({len(not_following_back)}):")
for u in not_following_back:
    print(u)
