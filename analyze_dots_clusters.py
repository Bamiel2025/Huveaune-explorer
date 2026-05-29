
from PIL import Image
import os
import math

def get_dist(c1, c2):
    return math.sqrt(sum((a - b) ** 2 for a, b in zip(c1, c2)))

def find_clusters(image_path):
    img = Image.open(image_path)
    img = img.convert('RGB')
    width, height = img.size
    pixels = img.load()

    # Define target colors
    targets = [
        {"name": "Jaune (1)", "r": 255, "g": 220, "b": 0, "tol": 50},
        {"name": "Orange (2)", "r": 255, "g": 140, "b": 0, "tol": 50},
        {"name": "Bleu (3)", "r": 0, "g": 100, "b": 255, "tol": 60},
        {"name": "Vert (4)", "r": 0, "g": 180, "b": 0, "tol": 60},
        {"name": "Rouge (5)", "r": 220, "g": 0, "b": 0, "tol": 50}
    ]

    results = []

    for t in targets:
        target_rgb = (t['r'], t['g'], t['b'])
        matching_points = []
        
        for y in range(0, height, 4): # Coarse grid
            for x in range(0, width, 4):
                r, g, b = pixels[x, y]
                dist = get_dist((r, g, b), target_rgb)
                if dist < t['tol']:
                    matching_points.append((x, y))
        
        if matching_points:
            # We might have multiple clusters if there are many dots of same color
            # But here we expect one main dot.
            # To avoid picking up the whole map, we'll try to find the "densest" cluster.
            # For simplicity, we'll just take the centroid of ALL matching points
            # BUT we'll filter out outliers first if needed.
            
            avg_x = sum(p[0] for p in matching_points) / len(matching_points)
            avg_y = sum(p[1] for p in matching_points) / len(matching_points)
            
            # Second pass: refine centroid by looking only at points near the average
            refined_points = []
            refine_dist = 100 # pixels
            for y in range(max(0, int(avg_y - refine_dist)), min(height, int(avg_y + refine_dist))):
                for x in range(max(0, int(avg_x - refine_dist)), min(width, int(avg_x + refine_dist))):
                    r, g, b = pixels[x, y]
                    dist = get_dist((r, g, b), target_rgb)
                    if dist < t['tol']:
                        refined_points.append((x, y))
            
            if refined_points:
                avg_x = sum(p[0] for p in refined_points) / len(refined_points)
                avg_y = sum(p[1] for p in refined_points) / len(refined_points)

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
    res = find_clusters(image_path)
    for r in res:
        if "error" in r:
            print(f"{r['name']}: {r['error']}")
        else:
            print(f"{r['name']}: top: {r['top']}%, left: {r['left']}%")
