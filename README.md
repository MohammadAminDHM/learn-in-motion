# Learn, In Motion

An interactive library of English-language engineering field guides. Backend Engineering covers fundamentals through whole systems; Platform Engineering and Frontend Engineering have independent curricula, and GPU Infrastructure is its own focused course. Each lesson advances one step at a time through an animated system diagram.

**Live site:** https://backend-in-motion.vercel.app/

## What is inside

- Backend Engineering: 54 lessons across 10 chapters
- GPU Infrastructure: a standalone six-chapter, thirteen-lesson course with separate progress, GPU-specific diagrams, learning objectives, glossary, references, and a quick knowledge check per lesson
- Platform Engineering and Frontend Engineering: independent courses with separate progress
- Step-by-step isometric diagrams and concise explanations
- Interactive traffic, failure, replay, and pause controls
- Rearrange diagram components with a mouse, touch, or keyboard, and reset their positions
- Searchable course navigation and local progress tracking
- Responsive layout and light/dark themes

The diagrams and metrics are illustrative teaching scenarios, not measurements from a live backend. Some lessons use bespoke scenes; others use reusable visual components with lesson-specific steps and content.

## Run locally

This is a static site with no build step. Serve this directory with any static file server, for example:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Project structure

- `index.html` is the static entry point. It loads the scripts in dependency order.
- `src/course/` contains the curriculum and lesson details.
- `src/diagram/` contains scene definitions, SVG rendering, and component arrangement.
- `src/ui/` contains course state, navigation, shortcuts, and announcements.
- `src/styles/` contains the site stylesheet and both palettes.
- `tests/` contains the Node test suite.

Run the suite from the repository root with `node --test`.

## Deployment

The `main` branch is connected to Vercel. Commits to `main` deploy automatically to the live site; other branches receive preview deployments.

## Site owner

[@amirpvry on GitHub](https://github.com/amirpvry) · [amirmahdi.alipooor@gmail.com](mailto:amirmahdi.alipooor@gmail.com)

## Project context

The visual direction was inspired by [Designed to Scale](https://designed-to-scale.vercel.app/). Backend, In Motion has its own curriculum, interface, and diagrams. The project was developed with AI assistance.
