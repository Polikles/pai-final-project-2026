# Final Project Brief

The Stanford Probability for AI final project is optional and ungraded. Completing it adds a gold star linking to the project on the course certificate and can make up one missed section. The deadline is **Monday, December 21, 2026**, when the course closes. The course materials specify the date only.

## What the project should show

1. Frame a question and explain who would care about the answer. Record an initial prediction and a confidence level before looking at the data.
2. Describe the data, including its exact source, sample size, and any exclusions. Label simulated data explicitly.
3. Explain the probabilistic model in plain language. Define its parameters and show how they were estimated or why they were chosen.
4. Describe the evaluation. If the model learns from data, set aside a locked test set before exploring the data and open it once, at the end. Report its size and when it was opened.
5. Present the results, the uncertainty around them, and what failed or limited the conclusion. Revisit the initial prediction.

## What to submit

| Deliverable | Format and content |
| --- | --- |
| Thumbnail | One 16:9 image, at least 640 × 360 pixels. The starter template recommends exporting to PNG or JPG. |
| Video | Up to 60 seconds. Record it on the course page or upload an MP4, WebM, or MOV file up to 250 MB. Cover why the question matters, the main probability idea, and the result. Students under 18 skip the video. |
| PDF or React app | Choose one. Both formats should explain the question, data, model, evaluation, results, and uncertainty. |

For the **PDF**, export at most two pages. The starter template suggests including the title and author, using a font size of at least 11 pt, and showing one or two figures with captions. Give units for reported quantities and cite the data and other sources.

For the **React app**, use `app/App.tsx` or `app/App.jsx` with a default-exported React component. Bundle JSON data and images locally, import assets from the app, and give files distinct names. The app must run without network access and may import only local files and `react`, `recharts`, `styled-components`, `react-icons/fa`, `sweetalert2`, and `katex`. The limits are 1 MB of code and 5 MB of data and images combined. Cite the data in the app itself.

Use the starter bundle's `AGENTS.md` as the website reference for file types, prohibited APIs and markup, and accessibility. It specifies at least 16 px for text, at least 3:1 contrast, keyboard access and labels for controls, and text alternatives for pictures. From the bundle root, run `node tools/check.mjs` to validate the app. Review accessibility separately because that checker focuses on the upload rules. For a local preview, run `npm install` once and then `npm run dev` in a Linux checkout or WSL. Upload the `app/` folder in the website section of the form.

## How to submit

1. Select **Open the submit form** on the course page. [Stanford Final Project](https://pai.stanford.edu/pai1/finalproject)
2. Add the thumbnail, video if applicable, and either the PDF or the app. The form validates each upload and previews the app.
3. Disclose which AI tools you used, what they did, and which work and decisions were your own. The course allows AI assistance at every stage.
4. Submit through the form. Stanford initially keeps submissions private and publishes eligible projects in its showcase after an automatic safety check. Projects by students under 18 stay private. The development repository can stay private.

The starter bundle on the course page provides the thumbnail template, `video/VIDEO-SCRIPT.md`, `writeup/WRITEUP-TEMPLATE.md`, and the sample app and checker.
