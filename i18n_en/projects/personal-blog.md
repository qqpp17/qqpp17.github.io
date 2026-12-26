## Background

I wanted a long-lived personal homepage to present my experience, coursework projects and technical writing, and to serve as a frontend exercise at the same time: no React/Vue framework, no npm build chain — plain HTML / CSS / JavaScript only, so GitHub Pages can host it directly.

## Live Demo

![Live demo](/img/projects/personal-blog-demo.gif)

A site tour: the dotted word-globe hero and tagline reveal, the experience timeline, the honors certificate lightbox, the projects grid, and the light theme.

## Technical Approach

- Static site generated with Hugo, custom templates and design system, without touching any theme source code
- Hero dot-matrix globe: ~6,000 land points form the world map outline; converted to spherical unit vectors and rotated frame by frame on Canvas, drawing only points facing the viewer with brightness increasing with depth
- Blurred text reveal: the headline keyword starts with an 11px blur and eases to sharpness over 2.2s when the button or the word is clicked
- Design system: pure black background, electric blue accent, 1px hairline dividers, 760px mobile breakpoint
- GitHub Actions build and deploy to Pages on every push

## Takeaways

- Understood the spherical-to-2D projection math, plus Canvas DPR handling and performance trade-offs
- Learned to reuse one visual language across many pages with CSS variables and grids
- Built the habit of small commits, automatic deploys and verifying in production
