import json

def get_users(filename, key=None):
    with open(filename, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # recursive extraction like app.js
    usernames = set()
    def traverse(obj):
        if isinstance(obj, list):
            for item in obj:
                traverse(item)
        elif isinstance(obj, dict):
            if 'string_list_data' in obj and isinstance(obj['string_list_data'], list):
                for item in obj['string_list_data']:
                    if 'value' in item:
                        usernames.add(item['value'])
            for k, v in obj.items():
                if k != 'string_list_data':
                    traverse(v)
    
    traverse(data)
    return usernames

following = get_users('following.json')
followers = get_users('followers_1.json')

print(f"app.js following count: {len(following)}")
print(f"app.js followers count: {len(followers)}")

# Let's also parse the text from the prompt (or followers.txt / following.txt)
def get_txt_users(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        lines = [line.strip() for line in f if line.strip()]
    
    # Extract only usernames. Based on the pattern, it seems to be:
    # username
    # display name
    # So every odd line (0-indexed) or similar, but let's just find the intersection
    # Actually, the user's followers.txt has 415 lines (about 207 users if pairs).
    return set(lines)

following_txt = get_txt_users('following.txt')
followers_txt = get_txt_users('followers.txt')

print(f"Lines in following.txt: {len(following_txt)}")
print(f"Lines in followers.txt: {len(followers_txt)}")

# Find which users from JSON are NOT in the text files
# We need to assume the text file has exact usernames.
# Let's convert all to lowercase
following_lower = {u.lower() for u in following}
following_txt_lower = {u.lower() for u in following_txt}

json_only = following_lower - following_txt_lower
print(f"Users in following.json but not in following.txt: {len(json_only)}")
if len(json_only) > 0 and len(json_only) < 20:
    print(list(json_only))
