import requests
import re
import html

def decode_secret_message(url):
    page = requests.get(url).text

    data = re.findall(r'<td[^>]*>(.*?)</td>', page, re.S)

    points = []

    for i in range(3, len(data), 3):
        x = int(re.sub(r'<.*?>', '', data[i]).strip())
        char = html.unescape(re.sub(r'<.*?>', '', data[i+1]).strip())
        y = int(re.sub(r'<.*?>', '', data[i+2]).strip())

        points.append((x, char, y))

    max_x = max(p[0] for p in points)
    max_y = max(p[2] for p in points)

    grid = [[" "] * (max_x + 1) for _ in range(max_y + 1)]

    for x, char, y in points:
        grid[y][x] = char

    for row in grid[::-1]:
        print("".join(row))


url = "https://docs.google.com/document/d/e/2PACX-1vSvM5gDlNvt7npYHhp_XfsJvuntUhq184By5xO_pA4b_gCWeXb6dM6ZxwN8rE6S4ghUsCj2VKR21oEP/pub"
decode_secret_message(url)