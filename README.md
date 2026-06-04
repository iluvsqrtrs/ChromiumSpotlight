# Helium Spotlight

A quick-launch search bar for your browser, kind of like Spotlight on a Mac but right inside Chrome.

## What It Does

Press `Ctrl + Space` and a search box pops up in the middle of your screen. Type anything – a website name, a search query, or even shortcuts you set up yourself. Hit Enter and you're there.

No more fumbling with tabs or remembering where you bookmarked that thing last week.

## How to Use It

### Opening the Search Bar
- Press **Ctrl + Space** on any webpage
- The bar appears centered on your screen
- Start typing right away

### Closing It
- Press **Escape**
- Click anywhere outside the search box
- Or just hit Enter after typing something

### Searching
Type normally and Helium figures out what you want:
- Type `github.com` → goes straight to GitHub
- Type `best pizza near me` → searches Google
- Type a shortcut like `yt cats` → searches YouTube for "cats"

### Setting Up Shortcuts (Keywords)
1. Click the Helium icon in your toolbar
2. Go to the **Keywords** tab
3. Add a shortcut:
   - **Key**: Something short like `yt` or `amz`
   - **Name**: What it's for, like "YouTube" or "Amazon"
   - **URL**: The search URL with `{query}` where your search goes
     - For YouTube: `https://www.youtube.com/results?search_query={query}`
     - For Amazon: `https://www.amazon.com/s?k={query}`

Now type `yt` followed by a space, then whatever you want to find on YouTube.

### Quick Bookmarks
Got sites you visit every day? Add them as bookmarks:
1. Open settings, go to **Bookmarks**
2. Enter a name and the full URL
3. They show up as clickable buttons under the search bar

You can have up to 5 visible at once. Click one to open it.

## Making It Look Nice

The **Appearance** tab lets you tweak how everything looks:

- **Background Color**: Pick any color for the search box
- **Overlay Opacity**: How dark the background gets when the bar is open
- **Blur**: Soften the background behind the bar
- **Size**: Make the whole box bigger or smaller
- **Text Size**: Adjust how large the text is
- **Position**: Move it around if center isn't your thing (though center works great)
- **Open in New Tab**: Decide if searches open in a new tab or replace the current one

Everything updates live as you change it.

## Why This Exists

I got tired of:
- Reaching for the address bar every time
- Switching tabs just to search something
- Forgetting which tab has the thing I need

Helium stays out of the way until you need it, then it's right there. Fast, simple, no fuss.

## Files Included

- `manifest.json` – Tells Chrome what this extension does
- `content.js` – The brains behind the search bar
- `popup.js` & `popup.html` – The settings window
- `overlay.css` – Makes everything look good
- `icon.png` – The little icon in your toolbar

## A Few Notes

- Your settings sync across Chrome if you're signed in
- Works on pretty much any website
- If something feels stuck, press Escape twice – that usually fixes it

That's about it. Enjoy!
