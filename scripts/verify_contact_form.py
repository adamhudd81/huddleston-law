from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parent.parent
files = [root / 'index.html', root / 'contact.html']

errors = []
for file_path in files:
    html = file_path.read_text(encoding='utf-8')
    if 'handleSubmit' in html:
        errors.append(f'{file_path.name}: legacy JavaScript submit handler still present')

    form_matches = re.findall(r'<form[^>]*>', html, re.IGNORECASE)
    if not form_matches:
        errors.append(f'{file_path.name}: no form found')
        continue

    form_tag = form_matches[0]
    if 'name="contact"' not in form_tag:
        errors.append(f'{file_path.name}: form is missing name="contact"')
    if 'method="POST"' not in form_tag:
        errors.append(f'{file_path.name}: form is missing method="POST"')
    if 'data-netlify="true"' not in form_tag:
        errors.append(f'{file_path.name}: form is missing data-netlify="true"')
    if 'netlify-honeypot="bot-field"' not in form_tag:
        errors.append(f'{file_path.name}: form is missing netlify-honeypot="bot-field"')
    if 'action="/' not in form_tag and 'action="/contact.html"' not in form_tag and 'action="/index.html"' not in form_tag:
        errors.append(f'{file_path.name}: form action is missing or invalid')
    if 'name="form-name"' not in html:
        errors.append(f'{file_path.name}: hidden form-name field is missing')
    if 'name="bot-field"' not in html:
        errors.append(f'{file_path.name}: hidden bot-field field is missing')

    if 'mailto:info@huddlestonlaw.net' not in html:
        errors.append(f'{file_path.name}: email link is missing')

if errors:
    print('Contact form verification failed:')
    for err in errors:
        print('-', err)
    sys.exit(1)

print('Contact form verification passed.')
