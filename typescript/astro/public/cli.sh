#!/usr/bin/env bash
# Read kurek.sh in the terminal.
# Remembers the last run and the posts it saw in ~/.kurek.sh, sends nothing anywhere.

site=https://kurek.sh
seen=~/.kurek.sh

width=$(stty size 2>/dev/null | cut -d' ' -f2)
if [ "${width:-0}" -lt 1 ] || [ "$width" -gt 80 ]; then width=80; fi

# One menu entry per line.
shopt -u checkwinsize
COLUMNS=1

read_post() {
  local text
  text=$(curl -fsSL "$site/$1.txt") || { echo "Couldn't load that post."; return; }
  fold -s -w "$width" <<<"$text" | env -u COLUMNS less
}

# Takes lines of posts.txt: id|date|tags|title
pick_post() {
  local ids=() titles=() id date tags title
  while IFS='|' read -r id date tags title; do
    ids+=("$id")
    titles+=("$date  $title")
  done <<<"$1"

  echo
  PS3="number to read, q to go back: "
  select title in "${titles[@]}"; do
    if [ "$REPLY" = q ]; then break; fi
    if [ -n "$title" ]; then read_post "${ids[REPLY - 1]}"; fi
    REPLY= # print the menu again
  done
}

pick_tag() {
  local tags=() tag
  while read -r tag; do
    tags+=("$tag")
  done < <(cut -d'|' -f3 <<<"$posts" | tr ',' '\n' | sed '/^$/d' | sort -u)

  echo
  PS3="number to pick, q to go back: "
  select tag in "${tags[@]}"; do
    if [ "$REPLY" = q ]; then break; fi
    if [ -n "$tag" ]; then
      pick_post "$(awk -F'|' -v tag="$tag" 'index("," $3 ",", "," tag ",")' <<<"$posts")"
      PS3="number to pick, q to go back: "
      echo
    fi
    REPLY=
  done
}

posts=$(curl -fsSL "$site/posts.txt") || { echo "Couldn't reach $site"; exit 1; }

options=("all posts" "tags")
if [ -f "$seen" ]; then
  days=$((($(date +%s) - $(head -n 1 "$seen")) / 86400))
  case $days in
    0) ago="today" ;;
    1) ago="1 day ago" ;;
    *) ago="$days days ago" ;;
  esac

  new=$(awk -F'|' 'NR == FNR { old[$1]; next } !($1 in old)' "$seen" - <<<"$posts")
  echo
  if [ -n "$new" ]; then
    echo "last ran: $ago - new posts: $(wc -l <<<"$new" | tr -d ' ')"
    options=("read new" "${options[@]}")
  else
    echo "last ran: $ago - no new posts"
  fi
  echo
fi
{ date +%s; cut -d'|' -f1 <<<"$posts"; } >"$seen"

PS3="number to pick, q to quit: "
select option in "${options[@]}"; do
  if [ "$REPLY" = q ]; then break; fi
  case $option in
    "read new") pick_post "$new" ;;
    "all posts") pick_post "$posts" ;;
    "tags") pick_tag ;;
  esac
  PS3="number to pick, q to quit: "
  echo
  REPLY=
done
