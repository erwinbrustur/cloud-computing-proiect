# Live auctions

A single-page web app for online auctions: users browse auctions by category, place bids and list their own items for auction. Vue 3 web app, Express REST API, Cloud Firestore and Firebase Authentication. Individual assignment for the TIC course.

## Features

| Feature | Interface | Since |
| --- | --- | --- |
| None yet | | |

## Requirements

- Node.js 22 or newer, npm
- Git and GitHub CLI (`gh`)
- A Firebase project with Firestore and Authentication (e-mail and password)

## Setup

The packages appear with the first roadmap items; see `AGENTS.md` for the commands.

## Configuration

| Setting | Meaning | Default |
| --- | --- | --- |
| None yet | | |

## Run

To be described by the first increments.

## Test

To be described by the first increments.

## Development workflow

Every change goes through the phases in `AGENTS.md`, with the skills in `.agents/skills/` (from [agent-assisted-development-workflow](https://github.com/or-mihai-or-gheorghe/agent-assisted-development-workflow)). The files of a task are in `work/<slug>/` while it is open and in `work/done/<slug>/` after it is finished.

Claude Code finds the skills through `.claude/skills`, a symbolic link to `.agents/skills`. On Windows, clone with Developer Mode on and `git config --global core.symlinks true`, so the link is created as a link.
