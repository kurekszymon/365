---
title: "0x: one commit at a time"
description: "what I learned through forcing myself to think of programming every day"
pubDate: "Dec 31, 2026"
tags: ["365", "easywed"]
draft: true
---

## tl;dr

- Started 2026 with ambitions to learn C++ to be better at the WASM project I was assigned to at work
- Learned a ton, was thinking about programming and doing something programming-related every day of 2026 alongside a full-time job and other responsibilities
- Throughout the year I was slowly getting more curious about the whole AI/LLM hype that at first I was reluctant about
- Got easywed. into two startup programmes, and realized how hard marketing is
- Went from Ask mode to Agent mode to Auto mode, and got Claude Code Architect certified - bit to help my company get a Partner status, bit for myself
- Almost all my coding is done by AI now, unless it's faster to edit the file myself. Still figuring out how to utilize agents well, how to solve the code review bottleneck, and what engineers will even do in a few years
- Started this page and began posting, lol! Nice to have you here :)

## Why

Last year I was playing one of my favorite games a little bit too much.

It's an MMORPG, so you can basically do whatever you want. Powerlevel, explore the lore, dig into some secrets and unsolved mysteries (highly recommend some you could find on fanpages, like [469 by Antonio Stradivarius](https://tibiasecrets.com/article160), or [Serpentine Tower by Meadek](https://tibiasecrets.com/article141)) - for me the most interesting thing was completing a bestiary.

Bestiary is not something unique to this game, and for those who don't know it's basically an encyclopedia in which you unlock entries by repeatedly killing a monster. Every monster has 3 stages, and depending on the difficulty, you'd need to kill between 25 and 5000 creatures of the same type. Seems boring, but I found it somewhat fascinating.

Every day before work, I found myself playing this game just to progress with the bestiary. When I got to top 100, I had already unlocked all the harmless, trivial and easy monsters, so each entry started to be more tedious and time consuming.

![top 100 bestiary on Antica](../../assets/0x-one-commit-at-a-time/top100-bestiary.png)

I thought to myself that if I spent this hour focusing on programming related activities I would be even better than I was. And so I decided that before playing a game I would make at least one commit.

Rules are simple:

- it doesn't have to be big,
- it just has to make me sit down and think about what I want to do

It can be anything: a project change, some API / programming language I want to try, writing a blog post, or reading something interesting that I want to save somewhere I can find (because my notetaking is really shitty).

## December and January

I started 9th of December 2025, and on 1st of January I created [365](https://github.com/kurekszymon/365). A repo I've committed to every day since. And oh boy, was it worth it.

![github contribution chart](../../assets/shared/github-contribution.png)

At first it didn't look like much. I wanted to give Bun a try, because of their [single-file executable](https://bun.com/docs/compiler/executables). I have a weird love for the single file entry, and it felt like _57MB Hello World_ magic. Started to port my existing project I'd built in C++, then rebuilt in Go, to TypeScript.

![57 MB magic](../../assets/0x-one-commit-at-a-time/57MB-magic.png)

I would drop Bun after [their agentic migration to Rust](https://bun.com/blog/bun-in-rust) later in 2026, but that's beside the point.

![rewrite bun in rust PR](../../assets/0x-one-commit-at-a-time/rewrite-bun-in-rust.png)

End of 2025 I realized that everything feels like magic if you don't understand it enough.

I thought that the engineer that designed the system I worked on through 2025 was a genius, I couldn't understand how they got a C++ WASM app to communicate over something called `InterTabCommunication` between two instances of the app. I imagined some super complex, custom written C++ protocol to solve this unimaginably hard (for me) problem.

And when you are working to make your target platform better and within deadlines, there is a tradeoff between understanding and delivery, so I didn't have the time to properly investigate it on my own.

After that I needed to make some changes to a WebRTC + Java Backend project and stumbled upon this sprinkle of magic, which is [BroadcastChannel](https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel).

The whole year I thought I was just following some genius's footsteps and then poof - it's just a builtin Web API. I felt so dumb and so empowered at the same time. You don't need a genius. You need someone who knows what to look for. _Even if it's something obscure_.

<!-- ![some bc img]() -->

And so I started to dig into Web APIs:

- BroadcastChannel
- WebRTC
- WebGL
- Canvas
- OffscreenCanvas
- localStorage
- IndexedDB
- etc.

...and also to better align with my work profile

- C++ and emscripten

Work projects change, and once again I was left without a reason to study for work.

But hey, besides all that I was able to score my first OSS contributions to [electron/electron](https://github.com/electron/electron/commit/24526ccd390664a005a93dd464cc774e6a868977) and [electron/packager](https://github.com/electron/packager/commit/13d93d35415b37045121fb42cd15a75d23e60a68), giving it a go to better understand so-called InterProcessCommunication and stuff around desktop apps and webviews. I think it's cool.

## February - March

I spent my time checking out Rust: reading [the Rust Book](https://doc.rust-lang.org/book/), doing rustlings, trying out code editors since I was annoyed with VS Code and even trying to write my own in Rust!

Not because I'm good enough to write my own editor, but because it was right around the [Opus 4.6 release](https://www.anthropic.com/news/claude-opus-4-6).

![claude opus 4.6 release headline](../../assets/0x-one-commit-at-a-time/claude-opus-4.6.png)

I remember sitting on the train to Warsaw for the WarsawJS conference, with [Zed](https://zed.dev) open and just being amazed by how good this model was. At the same time I was vibing my code editor, creating _this page_ (still manually, with Astro, since my attention span back then limited me to only one agent) and writing my first blog post [git got good](/01-git-got-good).

I was comparing Rust to C++ I worked with in 2025, learned some new data structures, and even made a working ~~code~~ text editor.

That's when I decided to put real time into learning to work with agents. Until then I was either too ignorant, or the models weren't good enough, to even consider it.

_Opus 4.6 changed me, for sure_.

As a sidenote, after trying multiple code editors, like aforementioned Zed, Neovim or Cursor, I decided to finally stick with VSCode. I'm really proficient with it, and spending time to learn different editors felt like a waste of time, especially since all of them are similar but very different. I will probably write a post about it in the future, and if I do I'll link it here.

In March I also tried diving more into backend, trying to reproduce PostHog's session replays with rrweb and Fastify. Touched some Java and PHP and since we started to plan the wedding, and my spatial imagination is worse than a 7-year-old's - I started to create easywed. and that's what taught me the most this year.

## April - October (being the product owner?)

easywed. started on 21st of March with a PRD written by Claude and a TanStack Start init. All I wanted was to see how much room we'd have for the dancefloor, given the wedding hall and the amount of guests we'd invite.

Two weeks later I deleted the planner AI wrote for me and wrote it again myself. Then I added a database and invites, so we could both edit the plan. Then CSV and PDF exports, so we could share it with other people. And along the way dietary preferences, kids and age groups, because someone has to know who's vegetarian (of course we didn't mark everyone correctly).

<!-- ![early planner screenshot]() -->

Not everything survived. I spent late April and early May on an invitation designer: two sides, free hand dragging, inline edits, undo / redo. On 3rd of June I removed the whole feature. I thought it could be a separate product that doesn't necessarily correspond well with easywed., but a while later I dropped the idea - I just didn't find it interesting enough, and my taste in nice things is... not great, to say the least.

It was such a great journey. We had so much fun planning our wedding with a tool I had total control over, pushing changes when my wife was preparing tea so we could work without this thing that annoyed us. I was proud enough to show it to family, friends, and even recruiters who wanted me to work on different projects.

As a person who always seeks an opportunity to make their own product, I thought to myself - this is it. That's what I was looking for ever since I started programming.

So I went to wedding planners, offered it for free, even tailored it to what I saw on their Instagram stories and... nothing! A few likes, a few DMs, no answer.

I think that if a person doesn't need to invest anything in your product - it has no value to them. So I changed my strategy. easywed. would be free for couples, or for anyone on the internet, and I'd build a CRM for wedding venues, since they still run on outdated Excel sheets and pieces of paper.

On 15th of August I released v1. A day later I started the CRM: tenants, venue subdomains, a venue menu couples can pick dishes from.

![easywed v1 landing page](../../assets/0x-one-commit-at-a-time/easywed-landing-page.png)

In September I picked up [Remotion](https://www.remotion.dev) and started to make videos. Teasers, walkthroughs, a _chill wed_ series of reels, all in Polish, since I wanted to first target the Polish wedding market, posted on Instagram and TikTok. And then wedding planners started to sign up on their own. Even the ones who never replied when I reached out months earlier. Social media has a real influence, even if you don't like it.

I felt like easywed. was gaining momentum. I applied for startup programmes at PostHog and Web Summit and got accepted to both (I wrote about [the analytics part](/02-no-analytics-easywed) and [the tech bro part](/03-living-like-a-tech-bro-easywed) already). It really felt amazing.

Between August and October I shipped 11 releases, from v1 to v1.3.3. The last one went out on 16th of October.

And then life happened. Efforts on easywed. were paused, because I was low on time and resources to continue. Not everything is lost though. The idea is there, progress was made, and I don't think it needs much to be up and running again. The Web Summit crew offered that we could join next year, so our entry isn't lost - that's class, and I really appreciate it.

Being the only dev, infra guy, marketer and salesperson on this project showed me how much effort running a product takes:

- Marketing is hard.
- Recording videos is hard.
- Creating content is hard.
- A set of checks before deployment... helps. Bonus points if it's interactive, so it needs your input before anything goes out.
- Maintaining two versions is hard. I kept the CRM on main and released from a branch / tag, only because of how GitHub counts contributions. Next time it's `stable` on main and feature branches that rebase off of it - probably why it's common practice in the first place.

And in numbers: 894 commits between March and October, at least one every single day. 726 of them, so about 81%, went to easywed. and its videos. The rest was the exploring in march (Java, PHP, vvscode (Rust code editor mentioned before), the session replay rebuild), this blog, a few side projects in May and MomChat (on-device AI model for mothers to not share their kids info with AI companies) in October.

![commits to projects between March and October](../../assets/0x-one-commit-at-a-time/commits-easywed-march-oct.png)

## October - December

Is a period where I had much less time to work on my projects - started going to university to finally get my masters because of all the FOMO I felt throughout the years, trying more electronics and microcontrollers with ESP32 and checking out On-device AI models from Apple.

Bit chiller end of year if you ask me, but I focused more on making this page more readable, adding some features and thinking about posting more. All the personal stuff that made October and November less productive than I wanted I will skip

## Going forward

2026 was done in `365` which was both great and exhausting. To give myself more room and learning space I'll aim for `52w`, and do 1 post/write-up/article a week.

Having a week per post _will be_ challenging, but at least I can do more one day and nothing the next? We'll see how it goes.

I plan for everything to be available here on this page.
