# hiomgupta.github.io

A static HTML/CSS/JavaScript version of the owner's published Framer portfolio.
The original page markup, typography, styles, SVG artwork, images, and video
were reused to retain the desktop design, rather than approximating it with a
new template. No React, Framer runtime, paid exporter, build step, or analytics
service is required.

## Preview

Open `index.html` directly, or use Node.js for a local HTTP preview:

```powershell
node scripts\serve.mjs
```

Visit <http://127.0.0.1:4173>. No dependency installation is needed.
On Windows, use `npm.cmd start` if PowerShell blocks `npm.ps1`.

## Publish on GitHub Pages

1. Upload this folder's contents to your GitHub repository, including `assets`,
   `about`, `articles`, and `.nojekyll`. Keep `index.html` at the repository root.
2. In **Settings > Pages > Build and deployment**, choose **Deploy from a branch**.
3. Select your branch (usually `main`) and **/ (root)**, then save.

All local URLs are relative, so both a user site (`username.github.io`) and a
project site (`username.github.io/repository/`) work without changing a base URL.
`package.json`, `scripts`, and this README are development/documentation files;
the public website does not load them.

## Pages and editing

- `index.html`: hero, showreel, work, photography gallery, contact, and footer.
- `about/index.html`: biography, resume link, and career ladder.
- `articles/*/index.html`: the five case studies originally hosted on Framer.
- `assets/css/home.css`, `about.css`, `article.css`: original exported styles.
- `assets/css/site.css`: mobile layouts, lightweight animations, accessibility,
  and contact styles. Make additional style changes here.
- `assets/js/site.js`: mobile reference scaling, work expansion, gallery controls,
  and email-draft composition.
- `assets/media`: downloaded original images, fonts, and video; these do not
  depend on the Framer CDN. Verify that your original font/asset licenses permit
  redistribution and self-hosting before making the repository public.

Media is organized by usage:

- `assets/media/home/hero`: homepage portrait.
- `assets/media/home/work`: project thumbnails, also reused in some case studies.
- `assets/media/home/tinkers`: photography and experiments.
- `assets/media/case-studies/<project>`: case-study illustrations and screenshots.
- `assets/media/shared/portraits`: the About portrait, also used in Tinkers.
- `assets/media/fonts`: locally hosted fonts and their language subsets.
- `assets/media/videos/showreel.mp4`: the supplied showreel, after the hero and
  before My Work.
- `assets/media/archive`: the previous Framer video, preserved but not loaded.

Image filenames describe the project or section and end in their responsive
width, such as `harvest-hub-1024w.png`. Keep all variants when replacing an image,
and update both `src` and `srcset` if its name changes. Shared images are stored
once; every page using them points to the same file.

Search the HTML for the visible project title or `data-framer-name` to find a
section. The generated Framer class names remain intentionally: replacing them
would risk changing the original design. The content is ordinary editable HTML.
The original desktop proportions are preserved at widths of 1200px and above;
tablet/phone layouts adapt the same design instead of clipping it.
Below 720px, the navigation and side-by-side hero use scaled desktop proportions.
The hero intentionally keeps the large empty area above it from the supplied
mobile reference. Project cards show the image first, followed by compact text
and an outlined button. Navigation is Work, Gallery, About, Contact on all pages
and screen sizes; Gallery links to the existing GitHub Pages gallery.

My Work appears before Tinkers and initially shows four projects. The outlined
**Load More** button reveals the remaining projects in place, then disappears.
Keyboard focus moves to the first newly revealed project without scrolling.
The additional projects are grouped in `#more-work` in `index.html`; add further
projects inside that group. Without JavaScript, all projects remain visible and
the Load More button stays hidden.

Harvest Hub and Galaxy Canvas AI still link to their existing GitHub Pages
case studies. Change those anchors in `index.html` to update their destinations.
The original gallery and Google Drive resume links also remain external.

## Contact: email drafts, not automatic delivery

The contact email is clickable. **Write a message** opens a small composer in the
same visual style. **Open email draft** opens the visitor's default email app
with their message, name, and reply address. The visitor must send it there;
the website never claims a message was sent. An email app must be configured.
Without JavaScript, the email link and a basic `mailto:` form remain available.

GitHub Pages cannot send email or run a backend. Automatic form submission will
need a separately configured form service or serverless endpoint. None is
configured or contacted by this version, and no secret/API key belongs in this
public repository.

## Checks

```powershell
npm.cmd run check
```

Checks local resource/link targets, fragment IDs, external asset dependencies,
responsive image files, syntax, and email-composer/work-expansion tests without installing
packages. Browser validation additionally covers
desktop/mobile layouts, local images/fonts, gallery controls, video, and contact.
