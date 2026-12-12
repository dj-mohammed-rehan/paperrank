# PaperRank

Live: https://dj-mohammed-rehan.github.io/paperrank/

PaperRank tells a student what a subject's past question papers actually asked, and in what
proportion. You give it the last few years of papers for one subject, as PDFs or photos of printed
pages. It pulls out every question, tags each one to a topic from that subject's syllabus, and ranks
the topics by how often and how heavily they were asked. Every rank opens to the exact questions
behind it, so the number on screen can always be checked against the paper it came from. It then
turns the ranking into a study plan for the days left before the exam.

## How it works

1. Upload past papers. PDFs are read from their text layer; scanned pages and phone photos go
   through OCR in the browser, after the image is resized down so the file stays small. Nothing is
   uploaded to a server, the whole analysis runs in the tab.
2. Questions are extracted. Each numbered question and its a, b, c parts become separate rows with
   the marks printed on the paper and the module it sat in.
3. Each question is tagged to a topic with a confidence score. Tagging matches the question against
   a topic map for the subject, where every topic owns a list of weighted phrases and a list of terms
   that disqualify it. Overlapping phrases are not counted twice.
4. Topics are ranked on three numbers: how many questions hit the topic, how many marks it carried,
   and how recently it was asked, with older sessions weighted down. The three weights are on screen
   as sliders and the formula is printed above the table. Changing a weight reorders the ranking.
5. The ranking becomes a study plan. You set the exam date and hours per day, and the hours go out
   in proportion to each topic's score, with the last day kept for a full mock paper.

## The demo data

The site opens on a finished demo, so a visitor needs to upload nothing to see what it does. That
demo is seven real Visvesvaraya Technological University papers for Data Structures and Applications,
codes 18CS32, 21CS32 and BCS304, running from Dec 2019/Jan 2020 to Dec 2024/Jan 2025, 178 questions
in all. They were collected from public sources, cdn.vtuquestionpapers.in and bldeacet.ac.in, and
each one is linked from the page. They are not any college's internal papers.

## Limits

- Topic tagging is keyword based, not a language model. It is deterministic and every tag shows the
  phrases that matched, but a question phrased unusually can land on the wrong topic.
- Any question tagged below 60 percent confidence is held out of the ranking and listed in a separate
  "Needs a human look" section with a topic dropdown, rather than guessed at and counted quietly.
- The study plan assumes even coverage of a topic across the hours given to it. It does not know which
  parts of a topic a student already knows.
- It counts what past papers asked. It does not predict the next paper.

## Run it locally

The site is five static files, index.html, app.css, core.js, app.js and demo.json, with no build step
and no backend. Clone the repo and serve the folder: `python3 -m http.server 8000`, then open
http://localhost:8000.

## Built by

Mohammed Rehan, Bengaluru, for Merry Shipmas 2026.
