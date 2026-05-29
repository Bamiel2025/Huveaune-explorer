
from PIL import Image
import os
import math

def get_dist(c1, c2):
    return math.sqrt(sum((a - b) ** 2 for a, b in zip(c1, c2)))

def find_all_dots(image_path):
    img = Image.open(image_path)
    img = img.convert('RGB')
    width, height = img.size
    pixels = img.load()

    # Define target colors
    # I'll use broader tolerances and try to find the best match for each
    targets = [
        {"name": "Jaune (1)", "r": 250, "g": 220, "b": 50},
        {"name": "Orange (2)", "r": 250, "g": 150, "b": 50},
        {"name": "Bleu (3)", "r": 50, "g": 100, "b": 250},
        {"name": "Vert (4)", "r": 50, "g": 200, "b": 50},
        {"name": "Rouge (5)", "r": 230, "g": 50, "b": 50}
    ]

    # Map of all pixels that match ANY target
    all_matching = []
    for y in range(0, height, 1):
        for x in range(0, width, 1):
            r, g, b = pixels[x, y]
            for i, t in enumerate(targets):
                dist = get_dist((r, g, b), (t['r'], t['g'], t['b']))
                if dist < 60:
                    all_matching.append({"x": x, "y": y, "target_idx": i, "dist": dist})

    # Group into clusters
    results = []
    for i, t in enumerate(targets):
        points = [p for p in all_matching if p['target_idx'] == i]
        if points:
            # Sort by distance to get the most "pure" ones
            points.sort(key=lambda p: p['dist'])
            # Take top 100
            top = points[:100]
            avg_x = sum(p['x'] for p in top) / len(top)
            avg_y = sum(p['y'] for p in top) / len(top)
            results.append({
                "name": t['name'],
                "top": round(avg_y / height * 100, 2),
                "left": round(avg_x / width * 100, 2)
            })
        else:
            results.append({"name": t['name'], "error": "Not found"})
    
    return results

if __name__ == "__main__":
    image_path = "images/carte_huveaune_clean.jpg"
    res = find_all_dots(image_path)
    for r in res:
        if "error" in r:
            print(f"{r['name']}: {r['error']}")
        else:
            print(f"{r['name']}: top: {r['top']}%, left: {r['left']}%")
