# How to update your site

You don't need to code. You fill in a form, press save, and the site updates itself in a few minutes.

## Set up once

1. Go to https://app.pagescms.org and sign in with your GitHub account.
2. Install the Pages CMS app on GitHub when it asks, and give it access to this repo only.
3. Open the repo, then open **My portfolio**.

## Add an animation clip

1. In **My portfolio**, open **Animation clips**.
2. To fill a "Clip coming soon" tile, open that clip. To add another clip, add an item to the list.
3. Add the video one of two ways:
   - **Short clip, no sound:** upload an .mp4 under 25 MB in **Video file**. It loops by itself on the page.
   - **Longer clip, or one with sound:** upload it to YouTube as **Public** or **Unlisted**, not Private, and paste the link into **YouTube link**.
4. Press save.

The first clip in the list is shown biggest, so put your best one first.

## Add a new tab

1. In **My portfolio**, open **More tabs** and add an item.
2. Type the **Tab name**, and pick what the top of the page shows while the tab is open.
3. Under **Clips**, add at least one clip, the same way as an animation clip. A tab with no clips stays hidden.
4. Press save. To remove a tab, delete its item and save.

## Change something else

- **Rigging clips:** works the same way as animation clips. Remove every entry to hide the tab.
- **Video editing:** the videos in the Video editing tab. YouTube Shorts fit best.
- **Experience:** your jobs. Write months like 2022-06. Leave the end month empty if you still work there.
- **Tools, intro line, email, LinkedIn:** in the same form.

## If a change doesn't show up

Wait five minutes and refresh the page. If it still isn't there, open the repo on GitHub and click the **Actions** tab. A red mark means the update was stopped, and the message inside says which entry to fix. The site keeps showing the last good version until then.

## Without Pages CMS

On GitHub, open `content/site.json`, click the pencil, change the text between the quotes, and press **Commit changes**.
