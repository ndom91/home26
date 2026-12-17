import type { ReactNode } from 'react'
import { ScreenshotLink } from '../components/mdx/screenshot-link'
import { repoSlug } from './repo-slug.ts'
import { stars } from './stars.generated.ts'

export { repoSlug }

export type ProjectStatus = 'live' | 'wip' | 'archived'

export type Project = {
  title: string
  blurb: ReactNode
  repo?: string
  demo?: string
  docs?: string
  /** Imported asset URL. Omit for the compact, text-only card variant. */
  image?: string
  status: ProjectStatus
  tags: string[]
  /** Renders larger in the grid (spans extra columns). */
  featured?: boolean
  /** Filled in by `getProjects()` from the generated star map. */
  stars?: number
}

const projects: Project[] = [
  {
    title: 'Voxel-Wöllstadt',
    blurb:
      'I turned open geodata into a 3D model of Ober-Wöllstadt, half a meter per voxel. The buses follow the local timetable, the weather matches the village, and the floodlights come on before home games.',
    repo: 'https://github.com/ndom91/voxel-ow',
    demo: 'https://voxel-woellstadt.de',
    status: 'live',
    tags: ['Three.js', 'Python', 'Open Data'],
  },
  {
    title: 'llama-dash',
    blurb:
      'llama-dash turns a self-hosted local inference box into an observable, policy-controlled AI gateway: one UI for model state, request history, API keys, routing rules, proxy metrics, and client setup.',
    repo: 'https://github.com/ndom91/llama-dash',
    demo: 'https://llama-dash.dev',
    status: 'live',
    featured: true,
    tags: ['TanStack', 'Local LLM', 'Observability'],
  },
  {
    title: 'AgentPot',
    blurb:
      'A self-hosted honeypot for AI agents. Point a client at a decoy model API or MCP server and replay the session to see exactly which prompts and tool arguments it sent.',
    repo: 'https://github.com/ndom91/AgentPot',
    status: 'live',
    tags: ['AI Agents', 'MCP', 'Security'],
  },
  {
    title: 'domino-wire',
    blurb:
      'Domino Wire brings reporting from different publishers together, groups articles into stories, and links related stories into narratives. Compare coverage, follow how events unfold, and find stories you may have missed.',
    repo: 'https://github.com/ndom91/domino-news',
    demo: 'https://dominowire.com',
    status: 'live',
    tags: ['News', 'RSS', 'Aggregator'],
  },
  {
    title: 'ESP32 e-ink Homelab Dashboard',
    blurb: 'ESPHome-based LVGL UI for displaying homelab stats on a 5.79" e-ink display.',
    repo: 'https://github.com/ndom91/crowpanel-homelab-dashboard',
    status: 'live',
    tags: ['ESP32', 'Smart Home'],
  },
  {
    title: 'open-plan-annotator',
    blurb:
      "A fully local agentic coding plugin that intercepts plan mode and opens an annotation UI in your browser. Mark up the plan, send structured feedback to the agent, and receive a revised version — iterate as many times as you need until you're ready to approve.",
    repo: 'https://github.com/ndom91/open-plan-annotator',
    status: 'live',
    featured: true,
    tags: ['Agent Plugin', 'TypeScript'],
  },
  {
    title: 'next-auth (Auth.js)',
    blurb: (
      <>
        Core-team at the go-to Next.js authentication library. Self-hostable, bring your own
        database, or don't! Inactive after transfering the project to{' '}
        <ScreenshotLink url="https://better-auth.com">better-auth</ScreenshotLink> in 2025.
      </>
    ),

    repo: 'https://github.com/nextauthjs/next-auth',
    docs: 'https://authjs.dev',
    status: 'archived',
    tags: ['Next.js', 'Authentication'],
  },
  {
    title: 'ai-window-name',
    blurb: (
      <>
        <ScreenshotLink url="https://github.com/ndom91/tmux-ai-window-name">tmux</ScreenshotLink>{' '}
        and <ScreenshotLink url="https://github.com/ndom91/herdr-ai-tab-name">herdr</ScreenshotLink>{' '}
        plugins which leverage a local LLM to automatically rename your tmux/herdr
        windows/panes/workspaces based on what you're working on in them. Never get lost jumping
        around your multiplexer again.
      </>
    ),
    repo: 'https://github.com/ndom91/tmux-ai-window-name',
    status: 'live',
    tags: ['tmux', 'herdr', 'LLM'],
  },
  {
    title: 'ha-voice-rocm',
    blurb:
      "AMD (ROCm) oriented local voice LLM collection. This is an ever growing collection of various TTS and STT models, each of which is also wrapped in a slim Open Home Foundation Wyoming API layer to make it easy to consume said models in Home Assistant's voice assistant pipeline.",
    repo: 'https://github.com/ndom91/ha-voice-rocm',
    status: 'live',
    tags: ['Python', 'Home Assistant'],
  },
  {
    title: 'artificialliabilities',
    blurb:
      'Tracking the balance sheet behind the AI build-out: GPU pricing, credit, and capex risk, with source-level provenance.',
    repo: 'https://github.com/ndom91/ai-infra-monitoring',
    demo: 'https://artificialliabilities.com',
    status: 'live',
    tags: ['AI', 'Economics', 'Data Vis'],
  },
  {
    title: 'hn2',
    blurb:
      'A clean Material You-style Hacker News reader for Android, with a home-screen widget to keep the front page one glance away. New version of the much-loved, but unmaintained Materialistic app.',
    repo: 'https://github.com/ndom91/android-hn',
    demo: 'https://github.com/ndom91/android-hn/releases/latest/download/hn2-debug.apk',
    status: 'live',
    tags: ['Android', 'Hacker News'],
  },
  {
    title: 'briefkasten',
    blurb:
      'Self-hosted bookmarking and RSS reader web app. Originally written years ago in React, the latest deployed iteration is a SvelteKit rewrite.',
    repo: 'https://github.com/ndom91/briefkasten',
    demo: 'https://briefkastenhq.com',
    status: 'archived',
    tags: ['Svelte'],
  },
  {
    title: 'domino-frame-web',
    blurb:
      'Frontend for a custom digital frame project I built for my grandparents. The device consists of a custom wooden picture frame, LCD display, Raspberry Pi, and some power electronics. The web app allows family members to login and manage our families deployed frames and their media.',
    repo: 'https://github.com/ndom91/domino-frame-web',
    status: 'archived',
    tags: ['Frame', 'Next.js'],
  },
  {
    title: 'domino-frame',
    blurb:
      'Golang client for a custom digital frame project I built for my grandparents. The device consists of a custom wooden picture frame, LCD display, Raspberry Pi, and some power electronics. Runs on the Raspberry Pi and syncs media from thebucket configured for that frame as well as runs the slideshow UI.',
    repo: 'https://github.com/ndom91/domino-frame',
    status: 'archived',
    tags: ['Frame', 'Go'],
  },
  {
    title: 'calendar-led-strip',
    blurb:
      'Sync your GCal events to any WLED strip for a visual indicator of your daily schedule. See photo in linked repo below for my example use-case.',
    repo: 'https://github.com/ndom91/calendar-led-strip',
    status: 'live',
    tags: ['wled', 'eletronics'],
  },
  {
    title: 'airescue.dev',
    blurb:
      'This project is the result of a domain bought on a whim. After it sat dormant for a few months, I decided to do something with it. The result is a marketing page for a hypothetical consulting firm specializing in helping out where, "you shipped fast. [So] we\'ll make it last."',
    demo: 'https://airescue.dev',
    status: 'live',
    tags: ['Landing Page', 'Marketing'],
  },
  {
    title: 'jellyfin-random-macos-screensaver',
    blurb:
      'Play a random Jellyfin TV show or movie as your MacOS screensaver. Configurable to play with or without audio, with or without subtitles, and will begin playing at a random point in the media anywhere between 2% and 30% of the way through.',
    repo: 'https://github.com/ndom91/jellyfin-random-macos-screensaver',
    status: 'live',
    featured: true,
    tags: ['Swift', 'Jellyfin'],
  },
  {
    title: 'react-timezone-select',
    blurb:
      'An extremely usable and dynamic React timezone selector. Optionally available as a headless hook.',
    repo: 'https://github.com/ndom91/react-timezone-select',
    demo: 'https://ndom91.github.io/react-timezone-select/',
    status: 'live',
    tags: ['React', 'Component'],
  },
  {
    title: 'svelte-infinite',
    blurb: 'Svelte 5 infinite loader and virtualized list component.',
    repo: 'https://github.com/ndom91/svelte-infinite',
    demo: 'https://svelte-5-infinite.vercel.app',
    status: 'live',
    tags: ['Svelte', 'Component'],
  },
  {
    title: 'pebble-plain',
    blurb:
      'Plain support application for the new era of Pebble smart watches, the Pebble Time 2 and Round 2.',
    repo: 'https://github.com/ndom91/pebble-plain',
    demo: 'https://apps.repebble.com/77adb361a9aa4038b0f9cecf',
    status: 'live',
    tags: ['Pebble', 'Smartwatch'],
  },
]

export function getProjects(): Project[] {
  return projects.map((project) => {
    const slug = repoSlug(project.repo)
    const starCount = slug ? stars[slug] : undefined
    return starCount === undefined ? project : { ...project, stars: starCount }
  })
}
