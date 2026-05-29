
from PIL import Image

def analyze():
    img = Image.open('images/carte_huveaune_clean.jpg')
    img = img.convert('RGB')
    width, height = img.size
    pixels = img.load()

    targets = [
        { 'name': 'Jaune (1)', 'r': 255, 'g': 220, 'b': 0, 'tol': 80 },
        { 'name': 'Orange (2)', 'r': 255, 'g': 140, 'b': 0, 'tol': 80 },
        { 'name': 'Bleu (3)', 'r': 0, 'g': 100, 'b': 255, 'tol': 100 },
        { 'name': 'Vert (4)', 'r': 0, 'g': 180, 'b': 0, 'tol': 100 },
        { 'name': 'Rouge (5)', 'r': 220, 'g': 0, 'b': 0, 'tol': 80 }
    ]

    for t in targets:
        points = []
        for y in range(height):
            for x in range(width):
                r, g, b = pixels[x, y]
                dist = ((r - t['r'])**2 + (g - t['g'])**2 + (b - t['b'])**2)**0.5
                if dist < t['tol']:
                    points.append((x, y))
        
        if points:
            avg_x = sum(p[0] for p in points) / len(points)
            avg_y = sum(p[1] for p in points) / len(points)
            print(f"{t['name']}: top: {round(avg_y/height*100, 2)}%, left: {round(avg_x/width*100, 2)}%")
        else:
            print(f"{t['name']}: Not found")

analyze()
