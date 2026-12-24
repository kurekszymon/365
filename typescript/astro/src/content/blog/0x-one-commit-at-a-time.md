---
title: "0x: one commit at a time"
description: "what I learned through forcing myself to think of programming every day"
pubDate: "Dec 31, 2026"
tags: ["365", "easywed"]
draft: true
---

Last year I was playing one of my favorite games a little bit too much.

It's an MMORPG, so you can basically do whatever you want. Powerlevel, explore the lore, dig into some secrets and unsolved mysteries (highly recommend some you could find on fanpages, like [469 by Antonio Stradivarius](https://tibiasecrets.com/article160), or [Serpentine Tower by Meadek](https://tibiasecrets.com/article141)) - for me the most interesting thing was completing a bestiary.

Bestiary is not something unique to this game, and for those who don't know it's basically an encyclopedia in which you unlock entries by repeatedly killing a monster. Every monster has 3 stages, and depending on the difficulty, you'd need to kill between 25 and 5000 creatures of the same type. Seems boring, but I found it somewhat fascinating.

Every day before work, I found myself playing this game just to progress with the bestiary. When I got to the top 100, I had already unlocked all the harmless, trivial and easy monsters, so each entry started to be more tedious and time-consuming.

![top 100 bestiary on Antica](../../assets/0x-one-commit-at-a-time/top100-bestiary.png)

I thought to myself that if I spent this hour focusing on programming-related activities I would be even better than I was. And so I decided that before playing a game I would make at least one commit.

The rules are simple:

- it doesn't have to be big,
- it just has to make me sit down and think about what I want to do

It can be anything: a project change, some API / programming language I want to try, writing a blog post, or reading something interesting that I want to save somewhere I can find (because my note-taking is really shitty).

---

On December 9th 2025 I started doing just that. Every day, a little change just to check out what I read about on twitter, or what caught my eye and I found interesting. Just to feed my curiosity, and get this one thing done before playing a game.

Due to my weird love of having an executable out of a program, I wanted to give Bun a try. They have a [single-file executable](https://bun.com/docs/compiler/executables) feature, that basically packs your program alongside the runtime and lets you ship JS code as a file that anyone can run, without all the hassle of having node etc.

![57 MB magic](../../assets/0x-one-commit-at-a-time/57MB-magic.png)

It's great! A bit wasteful, since you need 57 MB disk space just to say _Hello World_, but it's way easier than doing it in other languages:

```sh
bun build [...] --compile --outfile bin/kurek.sh
```

First point of the list - ✅[^checkmark]. Ported my app from Go to TypeScript, used TDD to form my opinion if it does make sense or not (definitely good to have the desired output described when working with AI) and checked out Bun.

I would later drop Bun after [their agentic migration to Rust](https://bun.com/blog/bun-in-rust), but that's beside the point, and at the start I was really happy with it. Made many things really simple with no extra deps, like a swiss knife.

![rewrite bun in rust PR](../../assets/0x-one-commit-at-a-time/rewrite-bun-in-rust.png)

[^checkmark]: it's not an AI checkmark, I promise I pasted it here myself

---

The end of 2025 was really stressful for me at work. I was a part of a WASM (C++/React) project at work and we wanted to make the January release with an in-call AI agent that would help troubleshoot issues based on the things discussed in the call and past sessions.

Due to the nature of a shared codebase between platforms, some things that would be normally _easy_, like invoking `window.open` on the JS side, are not as easy since you need to go through the C++ layer to pass those events, so each client can do what it needs to. I'm not a C++ dev, although after a full year of working in this project it was probably the first time in my life when I felt like a real software engineer.

The codebase I worked on used something called `InterTabCommunication`, which felt like magic to me. At work you have deadlines, and you rarely get a chance to dig into every part of the system, so I never looked inside. To me it was a facade for some super complex C++ code that let browser tabs talk to each other. Written by a genius, I presume.

At the same time, I needed to fix some things in a Java/Angular WebRTC application, where the `Disconnected` signal from the call participant was not received on the other end. Or so it seemed like, because the event was in fact received, but the application code didn't know what tab to close. Sounds similar, right?

Turns out for both cases it was just a BroadcastChannel, a built-in Web API that lets tabs talk to each other, not some genius writing. I felt so dumb..

..and empowered at the same time. That's when I realized you don't need to be a genius, just need to be aware of things you could use. On January 1st, I created [365](https://github.com/kurekszymon/365) to track my progress every day and dedicated the next month to learn and check out different Web APIs. Canvas, WebRTC, WebGPU, BroadcastChannel, iframes - you name it.

---

I'm a huge fan of VS Code. It was the editor in which I started to program. In November 2025 I found a bug in it, and I [raised a pr](https://github.com/microsoft/vscode/pull/278371) to fix it. It was a big thing for me! Contributing to one of the biggest TS projects _and_ my favorite editor? How cool is that?!

It was never merged. They [fixed it internally](https://github.com/microsoft/vscode/commit/d7c3e6f0766ad7a2b326412d056bc956b4b21294) on Jan 9. I was devastated.

Decided I will try some other editors, so that I can switch off of VS Code. Does that make me a sore loser? Maybe.

I went off to the first alternative that came to my mind, which was this new, all shiny [Zed](https://zed.dev) that was gaining popularity. Problem is - I am really proficient with VS Code. I know all the shortcuts, I can find my way in documents, I don't need to touch the pad to do anything in this editor. With Zed however it was not as easy.

The biggest issue by far for me was the [lack of a unified command palette](https://github.com/zed-industries/zed/issues/15896) - an issue opened since Aug 7, 2024. It's really something I commonly use in VSCode - I don't know the keybind for specific palettes, I always press `cmd p` and start typing what I need like `> {command}` or `:420` to go to a specific line number, or simply `fileName.ts` to just quickly jump between the files without the need to open or click on the file explorer.

I wanted to make a switch, but my muscle memory didn't.

In March, on the train to the WarsawJS conference - I was building my own code editor instead. Idea was to match what I'm used to in VSCode, but built on top of the GPUI framework powering Zed.

Not because I'm good enough to write my own editor in rust (a language I just started to read about), but because it was right around the [Opus 4.6 release](https://www.anthropic.com/news/claude-opus-4-6), and I wanted to check if Opus can.

![claude opus 4.6 release headline](../../assets/0x-one-commit-at-a-time/claude-opus-4.6.png)

I remember being amazed by how good this model was. It blew me away.

The only AI provider I had at that time was Github Copilot. I wasn't a vibe coder to pay for Claude Code at that time, I was a serious dev that just wants to ask AI about problems he's facing, why would I need Claude Code? Considering how wide spread it is now, and how much I personally use it - I guess people only learn from their own mistakes.

With the Opus agent being busy in Zed with the code editor I was doing some other project _and_ using Opus in VS Code. Opus in Zed was so much more accurate, implemented code that actually worked and both of them were hooked up to the same Github Copilot subscription. I needed to know why. That's how I _accidentally_ learned about how much a system prompt can change. Still, even with Opus doing better in Zed, I was way more effective in VS Code.

That's also the time in which I didn't understand how people can manage working with two agents in two seperate projects at the same time. So much information at once. I know how to juggle, but juggling context between agents is whole different story.

The time I spent in the train with coding agents resulted in a somewhat usable ~~code~~ text editor. It also made me more aware of how complex code editors really are, and how many things we take for granted while using them.

Month of commits I'd never have made if I'd only allow myself to work on things that are comfortable or sure to succeed.

Back to VS Code, I guess.

---

Early this year my wife and I started planning our wedding. We went to see the venue, a gigantic empty hall, and the manager walked us through it:

> Here we'll put the tables, there we'll put the drinks so guests will have this much space for dancing.

Great. But my spatial imagination is worse than a 7-year-old's, and I don't understand things until I see them. So I wrote a simple program to put everything onto a canvas.

Tables done. Now I _actually_ see how much space we'll have for dancing. But what if I add a guest list, so we can seat friends and family? What if I add dietary preferences, so we can pass them down to the kitchen?

![wedding venue planned with easywed.](../../assets/0x-one-commit-at-a-time/easywed-wed.png)

That's how `easywed.` started. Between March and October I made 894 commits, out of which 680 to easywed, and 46 to easywed-video. It accounts for 81% of all my commits over that time.[^claude]

I already wrote some posts about this project [here](/02-no-analytics-easywed) and [there](/03-living-like-a-tech-bro-easywed), so I won't be duplicating that. It was the first project I thought of as a product, and the first where I owned the full stack.

And I don't mean backend and frontend. I mean _full_ stack:

- backend (started easy with supabase, free plan for auth and db)
- frontend (to try TanStack start - thanks to that I was able to [fix a doc](https://github.com/TanStack/router/pull/7008) in it)
- deployments / setting up domains and email (pretty easy with cloudflare)
- marketing (creating posts, writing captions, reaching out to a car-sharing company for potential collaboration[^traficar])
- reaching out to potential users
- and many more less visible ones

A habit built on _it doesn't have to be big_ turned into a product. That's the most beautiful thing I've ever done in my career, and seeing users organically sign up for it is really something else.

[^claude]: according to claude, including merge commits

[^traficar]: car-sharing company collaboration, because it's common in Poland to deliver your own supplies, like beverages and alcohol to a wedding venue - having more visibility could benefit both brands

---

Starting university and various life events led to pausing the easywed project, to which I want to go back next year. The `365` streak needed to keep going though. On one hand I had new responsibilities and didn't have time, on the other hand I didn't want to lose what I worked for up to that point, so I was stuck with only minimal commits (or changes, as I used to call them) to the `365` repo.

Some of them were related to university, some of them to smaller projects I wanted to try - like a "smart" lamp that would dim from 100% to 0% over a specified amount of time, or a chat for mums that will use on-device AI models so that Sam Altman doesn't know their kids have green poop.

It's also when this blog got a few improvements and features, because if you don't know what to do, it's always good to focus on your website, right? Right?!

After an exhausting year it felt both good and bad to _cheat_ like that at the end of it. It's technically not cheating, it's only the agreement I defined at the start of this article - it doesn't have to be big, just has to make me think about what I wanted to do - and yet it felt like cheating.

I think it's easy to stick to your commitment when things go well (even as far as committing on your wedding day), and it's just harder when it's not going your way. If you stick to it though, you will be happy you did.

This post may be a bit chaotic, but 2026 as a whole was chaotic for me. Besides work and other responsibilities I was able to commit to the `365` repo every day, getting through far more things than I initially anticipated.

<!-- update github contrib -->

![github contribution chart for 2026](../../assets/shared/github-contribution.png)

---

Looking back at 365, it started as a place for me to get better at programming by doing it before playing a game. I was curious to learn more about the field, read and try out new things to broaden my skillset in general. As the year progressed, and all-around AI capabilities with it, I started to use and read about it more than I initially wanted.

When the term vibecoding was introduced in 2025 I despised it thinking its output should never be merged without supervision. Models changed, priorities changed, and my exposure to it changed too. AI was on everyone's lips this year so everything to be said about it was already said. Now we have software factories all around the industry and even I've factorised a repo at work, so I can focus on more important things. [Crazy Train by Ozzy Osbourne playing in the background]

Forcing myself to do a change per day was good at the start, great when it was needed for easywed. and shitty when everything else goes to hell.

Contribution graph also proves to me what I already thought is true (it's probably true for most humans) - when I'm interested in something - work feels natural and grinding feels nice. When interest wears off, people - or me - would do the minimum just to get going.

In 2027 I want to give me slightly more space, so instead of going for a commit every day, I want to do 52 posts like this one. I think in the times we live in, it's good to work on the ability to communicate or getting the idea across better, so that's my main motivation there. Also I edited this post so many times before publishing that I thought I will publish it today on 24th of December, regardless of what I think of it. I will have 52 more chances to redeem myself, amirite.

If you managed to read this through then maybe it wasn't that bad! Thank you :)

PS: I did come back to play my game again late 2026, so it wasn't a complete trade-off after all. My bestiary is still going strong, but I'm not top 100 anymore, so need to work on that.
