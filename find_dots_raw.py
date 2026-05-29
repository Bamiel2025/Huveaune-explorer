
from PIL import Image
import os

def find_brightest(image_path):
    img = Image.open(image_path)
    img = img.convert('RGB')
    width, height = img.size
    pixels = img.load()

    # We'll just look for highly saturated pixels
    dots = []
    for y in range(0, height, 2):
        for x in range(0, width, 2):
            r, g, b = pixels[x, y]
            # Saturation check (rough)
            if max(r, g, b) - min(r, g, b) > 100:
                dots.append((x, y, r, g, b))
    
    # Cluster them
    clusters = []
    for x, y, r, g, b in dots:
        found = False
        for c in clusters:
            if abs(x - c['x']) < 50 and abs(y - c['y']) < 50:
                c['points'].append((x, y, r, g, b))
                found = True
                break
        if not found:
            clusters.append({'x': x, 'y': y, 'points': [(x, y, r, g, b)]})
    
    results = []
    for c in clusters:
        avg_x = sum(p[0] for p in c['points']) / len(c['points'])
        avg_y = sum(p[1] for p in c['points']) / len(c['points'])
        avg_r = sum(p[2] for p in c['points']) / len(c['points'])
        avg_g = sum(p[3] for p in c['points']) / len(c['points'])
        avg_b = sum(p[4] for p in c['points']) / len(c['points'])
        results.append({
            "top": round(avg_y / height * 100, 2),
            "left": round(avg_x / width * 100, 2),
            "r": int(avg_r), "g": int(avg_g), "b": int(avg_b)
        })
    
    return results

if __name__ == "__main__":
    image_path = "images/carte_huveaune_clean.jpg"
    res = find_brightest(image_path)
    for r in res:
        print(f"Color({r['r']},{r['g']},{r['b']}) at top: {r['top']}%, left: {r['left']}%")
