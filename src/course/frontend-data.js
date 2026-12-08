const frontendKnowledge = {
  chapters: [
    'HTML & Document Structure',
    'CSS, Layout & Responsive UI',
    'How the Browser Renders Pixels',
    'JavaScript, Events & DOM State',
    'Network, Caching & Web Vitals'
  ],
  topics: [
    // 01. HTML & Document Structure (0 -> 20)
    {
      topic_id: 'fe-html-dom-tree',
      chapter: 'HTML & Document Structure',
      title: 'HTML & the Document Tree (DOM)',
      level: 'Beginner',
      summary: 'See how nested HTML tags form a parent-child tree in memory that JavaScript can find, read, and change.',
      points: [
        'HTML tags nest inside each other like folders: parents wrap children, and neighbors are siblings.',
        'The browser stores this hierarchy as the DOM (Document Object Model), where every tag and text piece is a node.',
        'JavaScript reads or updates the page by finding a node with document.querySelector() and changing its properties.'
      ],
      example: 'document.querySelector("h1").textContent',
      next_step_action: 'Open DevTools Elements, select a tag, and run $0.children in the Console to see its child nodes.'
    },
    {
      topic_id: 'fe-html-semantics-a11y',
      chapter: 'HTML & Document Structure',
      title: 'Semantic HTML & Accessibility',
      level: 'Beginner',
      summary: 'Use meaningful tags like header, nav, main, and button so keyboards, screen readers, and search engines understand your page.',
      points: [
        'Generic <div> tags carry no meaning; semantic tags tell browsers and assistive tools what each area does.',
        'A real <button> gives you Tab focus, Enter/Space activation, and screen-reader announcements for free.',
        'Clear heading levels (h1 → h2 → h3) let users jump through a page quickly.'
      ],
      example: '<button> vs <div onclick>',
      next_step_action: 'Navigate a page using only Tab, Shift+Tab, and Enter to spot missing buttons or focus outlines.'
    },
    {
      topic_id: 'fe-html-forms-validation',
      chapter: 'HTML & Document Structure',
      title: 'Forms, Inputs & Built-in Validation',
      level: 'Beginner',
      summary: 'Collect user input reliably with linked labels, the right input types, and native browser checks before JavaScript runs.',
      points: [
        'Pairing <label for="..."> with an input makes clicking the label focus the field and helps screen readers.',
        'Input types like email, number, and url show the right mobile keyboard and validate formats.',
        'Attributes like required and minlength catch simple mistakes before sending data to a server.'
      ],
      example: '<input type="email" required>',
      next_step_action: 'Build a small form using type="email" and required, and test what the browser blocks on submit.'
    },

    // 02. CSS, Layout & Responsive UI (20 -> 40)
    {
      topic_id: 'fe-css-cascade-specificity',
      chapter: 'CSS, Layout & Responsive UI',
      title: 'The Cascade & Specificity',
      level: 'Beginner',
      summary: 'Learn how the browser picks one winning style when multiple CSS rules target the same element.',
      points: [
        'CSS scores matching rules by specificity (ID > class > tag) and uses source order to break ties.',
        'Keeping selectors simple (mostly single classes) avoids hard-to-debug specificity battles.',
        'Inherited properties like color and font-family flow down automatically to child elements.'
      ],
      example: 'p < .card p < #hero p',
      next_step_action: 'Inspect a styled element in DevTools Styles to see which rules won and which were crossed out.'
    },
    {
      topic_id: 'fe-css-box-flexbox-grid',
      chapter: 'CSS, Layout & Responsive UI',
      title: 'Box Model, Flexbox & Grid',
      level: 'Beginner',
      summary: 'Master how every element takes up space and how Flexbox and Grid align rows, columns, and full page layouts.',
      points: [
        'Every element is a box made of content, padding, border, and margin.',
        'box-sizing: border-box makes width include padding and border so sizes stay predictable.',
        'Use Flexbox for 1D rows or columns, and CSS Grid for 2D layouts with rows and columns together.'
      ],
      example: 'display: grid; gap: 16px;',
      next_step_action: 'Lay out a navigation bar with Flexbox and a card gallery with CSS Grid.'
    },
    {
      topic_id: 'fe-css-responsive-design',
      chapter: 'CSS, Layout & Responsive UI',
      title: 'Responsive Design & Fluid Units',
      level: 'Intermediate',
      summary: 'Design layouts once so they adapt cleanly from small phones to wide desktop monitors.',
      points: [
        'Start with mobile-friendly defaults, then add @media rules as screen width grows.',
        'Relative units like %, rem, vw, and clamp() scale smoothly instead of breaking at fixed pixel widths.',
        'Prevent sideways scrolling by letting images and containers shrink with max-width: 100%.'
      ],
      example: 'clamp(1rem, 2.5vw, 1.5rem)',
      next_step_action: 'Resize your browser from 375 px to 1280 px and fix any elements that overflow or wrap awkwardly.'
    },

    // 03. How the Browser Renders Pixels (40 -> 60)
    {
      topic_id: 'fe-render-critical-path',
      chapter: 'How the Browser Renders Pixels',
      title: 'The Browser Rendering Pipeline',
      level: 'Beginner',
      summary: 'Watch how the browser combines structure and styles into geometry, painted pixels, and GPU layers on screen.',
      points: [
        'The browser combines the DOM and CSS styles into a Render Tree, skipping hidden items like display: none.',
        'Layout measures exact box sizes and x/y coordinates; Paint fills colors, text, and shadows into layers.',
        'Composite stacks those painted layers on the GPU to show the finished frame on your monitor.'
      ],
      example: 'Render Tree → Layout → Paint → Layers',
      next_step_action: 'Open DevTools Performance on a page load and compare how long Layout and Paint take.'
    },
    {
      topic_id: 'fe-render-reflow-repaint',
      chapter: 'How the Browser Renders Pixels',
      title: 'Reflow, Repaint & Smooth Motion',
      level: 'Intermediate',
      summary: 'See why changing sizes or positions forces expensive recalculation while transform and opacity animate smoothly.',
      points: [
        'Changing width, height, or top/left triggers Layout (reflow), shifting nearby elements.',
        'Changing colors or shadows skips Layout and only triggers Paint (repaint).',
        'Animating transform and opacity runs on the GPU compositor without Layout or Paint.'
      ],
      example: 'transform: translateX(40px)',
      next_step_action: 'Animate a card with transform instead of left/top and compare smoothness.'
    },
    {
      topic_id: 'fe-render-frame-budget',
      chapter: 'How the Browser Renders Pixels',
      title: 'The 16.6 ms Frame Budget',
      level: 'Intermediate',
      summary: 'At 60 frames per second, scripts, style, layout, and paint must all finish inside 16.6 ms to avoid stutter.',
      points: [
        'A 60 Hz display refreshes every 16.6 ms, expecting a finished frame each tick.',
        'JavaScript, style checks, layout, and paint all share that same main-thread window.',
        'If work runs past 16.6 ms, frames are dropped and scrolling or animations visibly stutter.'
      ],
      example: '1000 ms ÷ 60 fps = 16.6 ms',
      next_step_action: 'Record a scroll in DevTools Performance and look for red frame warnings over 16.6 ms.'
    },

    // 04. JavaScript, Events & DOM State (60 -> 80)
    {
      topic_id: 'fe-loop-event-loop',
      chapter: 'JavaScript, Events & DOM State',
      title: 'The Event Loop & Queues',
      level: 'Beginner',
      summary: 'Understand how single-threaded JavaScript runs code, Promises, timers, and screen paints without freezing the page.',
      points: [
        'JavaScript runs one function at a time on the Call Stack; long sync loops block clicks and paints.',
        'Finished Promises wait in the Microtask queue and run immediately after the current function finishes.',
        'Timers (setTimeout) and user clicks wait in the Task queue, letting the browser paint between turns.'
      ],
      example: 'sync → Promise → paint → timer',
      next_step_action: 'Split work over 50 ms into small chunks or move pure CPU math to a Web Worker.'
    },
    {
      topic_id: 'fe-dom-event-delegation',
      chapter: 'JavaScript, Events & DOM State',
      title: 'Event Bubbling & Delegation',
      level: 'Beginner',
      summary: 'Attach one click listener to a parent container and handle any child button, even items added later.',
      points: [
        'When you click a button, the event bubbles up through its parent elements.',
        'One listener on the parent list can check event.target.closest("button") to see what was clicked.',
        'New rows work automatically without adding or cleaning up dozens of separate listeners.'
      ],
      example: 'list.onclick → target.closest()',
      next_step_action: 'Replace per-row listeners in a list with one delegated listener on the container.'
    },
    {
      topic_id: 'fe-dom-state-batching',
      chapter: 'JavaScript, Events & DOM State',
      title: 'Client State & Batching DOM Updates',
      level: 'Intermediate',
      summary: 'Keep data in JavaScript state instead of reading from HTML, and group DOM updates to avoid layout thrashing.',
      points: [
        'Store app truth in a plain JavaScript object, then update only the DOM parts that changed.',
        'Reading sizes (offsetHeight) right after writing styles inside a loop forces repeated reflows.',
        'Read all measurements first, then write changes together or build elements in a DocumentFragment.'
      ],
      example: 'state.count += 1 → update DOM',
      next_step_action: 'Build multiple list items inside a DocumentFragment and append them once.'
    },

    // 05. Network, Caching & Web Vitals (80 -> 100)
    {
      topic_id: 'fe-net-fetch-abort',
      chapter: 'Network, Caching & Web Vitals',
      title: 'Fetching Data & Race Conditions',
      level: 'Beginner',
      summary: 'Fetch API data safely, show loading and error states, and prevent old slow replies from overwriting newer results.',
      points: [
        'Always check response.ok because fetch() only rejects when the network drops, not on 404 or 500.',
        'Show clear loading, empty, and error UI so users are never stuck staring at a blank box.',
        'When users type fast, cancel earlier requests with AbortController or ignore stale responses by request ID.'
      ],
      example: 'fetch(url, { signal: ac.signal })',
      next_step_action: 'Wire an AbortController to a search box so fast typing cancels the previous request.'
    },
    {
      topic_id: 'fe-net-cache-races',
      chapter: 'Network, Caching & Web Vitals',
      title: 'Browser Caching (Fast Repeat Loads)',
      level: 'Intermediate',
      summary: 'Avoid re-downloading unchanged files by letting the browser reuse local copies and validate updates cheaply.',
      points: [
        'On the first visit, the browser downloads the asset (200 OK) and saves a copy in its local cache.',
        'With Cache-Control: max-age, repeat visits load the saved file in 0 ms without touching the server.',
        'Once expired, ETag asks the server if the file changed—getting a tiny 304 Not Modified if it stayed the same.'
      ],
      example: 'Cache-Control: max-age=3600',
      next_step_action: 'Open the DevTools Network tab and reload a page to spot 200, memory/disk cache, and 304 responses.'
    },
    {
      topic_id: 'fe-perf-loading-vitals',
      chapter: 'Network, Caching & Web Vitals',
      title: 'Script Loading & Core Web Vitals',
      level: 'Advanced',
      summary: 'Load pages fast and keep them stable with defer/lazy loading, measured by LCP, INP, and CLS.',
      points: [
        'LCP (Largest Contentful Paint) measures loading speed: how fast the biggest hero image or headline appears (aim ≤ 2.5s).',
        'INP (Interaction to Next Paint) measures responsiveness: how quickly the screen reacts after a click or tap (aim ≤ 200ms).',
        'CLS (Cumulative Layout Shift) measures stability: catching sudden layout jumps from unsized images or late banners (aim ≤ 0.1).'
      ],
      example: 'LCP ≤ 2.5s · INP ≤ 200ms · CLS ≤ 0.1',
      next_step_action: 'Add width/height to images (fixes CLS), mark scripts defer (helps LCP), and avoid long JS tasks (helps INP).'
    }
  ]
};
