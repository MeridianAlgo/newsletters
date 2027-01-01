# Writing Smart Cents Weekly

How an issue is put together. Edit this file to change how the next one is written.

## The file

Each issue is one file, `drafts/smart-cents-weekly-week-NN.md`. NN is the highest
Smart Cents Weekly `week` in `manifest.json` plus one. It starts like this:

```
---
week: 20
date: 2027-01-02
headline: Stocks Slip in a Short Week as Oil Climbs
description: One plain sentence saying what happened, shown on the website.
category: Market Analysis
topics: sp500, oil, jobs-report, fed
---
```

`topics` are 4 to 8 short tags. Check the last six issues' topics, headlines and
descriptions first. An ongoing story can come back, but only for what changed this week.

## What goes in

Cover Monday to Friday of the week that just ended. 1,000 to 1,600 words. Open with
"Hey there!" and two or three sentences on the week. Then `##` sections, in this order:

1. **The week in markets.** What the S&P 500, Nasdaq and Dow did and why. Oil, gold,
   bitcoin and Treasury yields if they moved.
2. **The big story.** The one company, deal or event that mattered most.
3. **The economy and the Fed.** Data released this week, and what it means for a reader's
   rent, loans, savings or job.
4. **Earnings.** One line per company, as a list.
5. **Worth knowing.** Three to six short items, as a list.
6. **One money idea.** A personal finance idea tied to the week's news, with a worked
   example in dollars.
7. **Finance riddle.** A question and its answer.
8. **Next week.** Data, earnings and Fed events, with dates.

Give each section a heading that says what happened, not just its name. Leave a section
out if the week had nothing for it.

## How it reads

Readers are smart and new to this, often students. Explain a term the first time it
appears, in a few words.

- Plain words and real numbers. Short sentences, but not all the same length.
- No emoji in headings or text.
- No slogans, no "it's not X, it's Y", no lists of three for rhythm, no rhetorical
  questions outside the riddle, no dashes used as punctuation.
- No hype words such as soar, plunge, skyrocket, game changer or landmark.
- No advice to buy, sell or hold anything, and no price predictions of our own.
- Say who made a forecast and when.

## Facts

Every number, date, quote and name needs a source you opened and read. Use the primary
source where there is one: BLS, BEA, the Federal Reserve, the Treasury, a company's own
results. Use two sources for index closes and weekly moves. Check that a figure is for
this week, this year and the right period, and whether it was revised.

If you can't confirm something, leave it out. Don't mention in the issue that it's missing.
Put the sources in the pull request, not in the issue.
