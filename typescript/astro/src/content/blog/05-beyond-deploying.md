---
title: "05: beyond deploying"
description: "why you can't open a website on your company's laptop"
pubDate: "Dec 13, 2026"
tags: ["TIL", "web"]
---

In March I wanted to play with [Better Stack's](https://betterstack.com/) uptime monitoring and needed a deployed domain to do that. Bought this one, deployed a sample React page, which evolved into checking out Astro and eventually into this website.

As I started writing posts and sharing them with people, I realized my website couldn't be properly opened on my company's network.

> [!WARNING]
> Web Page Blocked - In accordance to the IT Security Policies the web page you are trying to access is blocked on the Corporate firewall.
>
> User: me  
> URL: kurek.sh/  
> Category: games

_Category games_? How does it even infer that? I thought it was because of the `.sh` country domain and so I shared the Cloudflare Pages deployment (_{slug}.pages.dev_) instead, and since it was hosted on Cloudflare's domain - it worked.

Recently it got me thinking though - I started to write more posts and add improvements, so that the site started to look like a personal website overall. So why couldn't I open it after all this time?

Turns out it's not what's on the page, but what URL filters _think_ is on the page. Most of the time you can just change it.

![Palo Alto urlfiltering for kurek.sh](../../assets/05-beyond-deploying/palo-alto-games.png)

With a quick Google search I found:

- https://urlfiltering.paloaltonetworks.com/
- https://www.fortiguard.com/webfilter
- https://sitereview.zscaler.com/, and others

So it's not even that you can edit it in one place and ensure everything will be fine, you have to request a change from every provider separately.

Luckily my needs were only limited to Palo Alto Networks, so after creating an account I was able to request a category change with a simple UI:

![Palo Alto Change category page](../../assets/05-beyond-deploying/palo-alto-change-site.png)

It was accepted and processed within minutes!

![Palo Alto accepted](../../assets/05-beyond-deploying/palo-alto-personal.png)

And on the next day my corporate Mac was able to open my page, yay!

With all the stuff web development involves, that's just another one to consider. Deploying your page is not enough: if your users sit behind corporate networks they may never see it, and they will probably never tell you.

PS: I still don't know why it was games in the first place.
