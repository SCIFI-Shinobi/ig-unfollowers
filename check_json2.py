import json

def analyze_following():
    with open('following.json', 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    titles = set()
    values = set()
    
    for r in data.get('relationships_following', []):
        if 'title' in r and r['title']:
            titles.add(r['title'])
            
        for sld in r.get('string_list_data', []):
            if 'value' in sld:
                values.add(sld['value'])
                
    print(f"following.json -> Unique titles: {len(titles)}, Unique values: {len(values)}")
    return titles, values

def analyze_followers():
    with open('followers_1.json', 'r', encoding='utf-8') as f:
        data = json.load(f)
        
    titles = set()
    values = set()
    
    for r in data:
        if 'title' in r and r['title']:
            titles.add(r['title'])
            
        for sld in r.get('string_list_data', []):
            if 'value' in sld:
                values.add(sld['value'])
                
    print(f"followers_1.json -> Unique titles: {len(titles)}, Unique values: {len(values)}")
    return titles, values

ft, fv = analyze_following()
fot, fov = analyze_followers()

print("App follows extractUsernames pattern which looks for 'value'")
print(f"App following count: {len(fv)}")
print(f"App followers count: {len(fov)}")

