
from PIL import Image
import os
import math

def get_dist(c1, c2):
    return math.sqrt(sum((a - b) ** 2 for a, b in zip(c1, c2)))

def find_dots(image_path):
    img = Image.open(image_path)
    img = img.convert('RGB')
    width, height = img.size
    pixels = img.load()

    # Define target colors (standard vibrant colors)
    targets = [
        {"name": "Jaune (1)", "r": 255, "g": 255, "b": 0},
        {"name": "Orange (2)", "r": 255, "g": 165, "b": 0},
        {"name": "Bleu (3)", "r": 0, "g": 0, "b": 255},
        {"name": "Vert (4)", "r": 0, "g": 255, "b": 0},
        {"name": "Rouge (5)", "r": 255, "g": 0, "b": 0}
    ]

    results = []

    for t in targets:
        target_rgb = (t['r'], t['g'], t['b'])
        best_points = []
        min_dist = 100 # Start with a reasonable threshold
        
        # First pass: find all points within a threshold
        threshold = 150 
        for y in range(0, height, 2): # Step 2 for speed
            for x in range(0, width, 2):
                r, g, b = pixels[x, y]
                dist = get_dist((r, g, b), target_rgb)
                if dist < threshold:
                    best_points.append((x, y, dist))
        
        if best_points:
            # Sort by distance to find the most "pure" color area
            best_points.sort(key=lambda p: p[2])
            # Take the top 100 best matching pixels and average them
            top_points = best_points[:200]
            avg_x = sum(p[0] for p in top_points) / len(top_points)
            avg_y = sum(p[1] for p in top_points) / len(top_points)
            
            results.append({
                "name": t['name'],
                "top": round(avg_y / height * 100, 2),
                "left": round(avg_x / width * 100, 2)
            })
        else:
            results.append({
                "name": t['name'],
                "error": "Not found"
            })
    
    return results

if __name__ == "__main__":
    image_path = "images/carte_huveaune_clean.jpg"
    if os.path.exists(image_path):
        res = find_dots(image_path)
        for r in res:
            if "error" in r:
                print(f"{r['name']}: {r['error']}")
            else:
                print(f"{r['name']}: top: {r['top']}%, left: {r['left']}%")
    else:
        print(f"File not found: {image_path}")
