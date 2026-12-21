import html
import json
import re
import sys
import time
from datetime import datetime
from pathlib import Path
from subprocess import check_output, CalledProcessError

sources = {
    'coffee': 'https://www.agrolink.com.br/cotacoes/sp/franca',
    **{key: f'https://www.cepea.org.br/br/indicador/{key}.aspx'
       for key in ('soja', 'milho', 'boi-gordo')},
}


def latest(key, page):
    if key != 'coffee':
        indicator = 2 if key == 'soja' else 1
        page = page.split(f'id="imagenet-indicador{indicator}"', 1)[1].split('</table>', 1)[0]
    values = []
    for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>', page, re.S | re.I):
        cells = [html.unescape(re.sub('<[^>]+>', '', cell)).strip()
                 for cell in re.findall(r'<td\b[^>]*>(.*?)</td>', row, re.S | re.I)]
        if key == 'coffee':
            if len(cells) < 6 or cells[1:3] != ['Café Arábica Tipo 6 Duro Sc 60Kg', 'Franca (SP)']:
                continue
            date, price = cells[5], cells[3]
        elif len(cells) >= 2:
            date, price = cells[:2]
        else:
            continue
        if re.fullmatch(r'\d+(?:\.\d{3})*,\d{2}', price):
            day = datetime.strptime(date, '%d/%m/%y' if len(date) == 8 else '%d/%m/%Y')
            value = float(price.replace('.', '').replace(',', '.'))
            if value > 0:
                values.append((day.date().isoformat(), value))
    date, price = max(values)
    return dict(date=date, price=price)


if __name__ == '__main__':
    output = Path(sys.argv[1])
    data = json.loads(output.read_text()) if output.exists() else {}
    failed = []
    for key, url in sources.items():
        if key != 'coffee':
            time.sleep(5)
        try:
            page = check_output(['curl', '-fsSL', '--max-time', '25', '--proto', '=https', url])
            quote = latest(key, page.decode('utf-8'))
            if quote['date'] >= data.get(key, {}).get('date', ''):
                data[key] = quote
        except (CalledProcessError, OSError, ValueError, IndexError) as error:
            print(key, error)
            failed.append(key)
    output.write_text(json.dumps(data, indent=2, sort_keys=True) + '\n')
    sys.exit(bool(failed))
