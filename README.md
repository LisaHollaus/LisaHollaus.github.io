# My Portfolio repository

Preview on [LisaHollaus.github.io](https://lisahollaus.github.io/)

## Adding a portfolio project

Add one object to `data/projects.json`; the page creates the card and, when an image is supplied, its enlarged-image popup. Include English and German text for the title, category, description, and tools. Use `"group": "featured"` or `"group": "more"`.

Optional fields:

- `"image"` and `"imageAlt"` add a project image and popup. Put the image in `images/`.
- `"action"` adds a link with a bilingual label. Set `"external": true` for a new tab or `"download": true` for a download.

Each project needs a unique lowercase `"id"` using only letters, numbers, and hyphens. No HTML template changes are needed when adding a project.
