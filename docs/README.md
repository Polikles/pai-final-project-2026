# Project Documentation

- [Final project brief](assignment.md) covers the course requirements and submission formats.
- [Submission guide](submission.md) links to the app, thumbnail, and finished video and includes the AI disclosure.
- [Experiment](experiment.md) describes the research question, prior prediction, simulation, and local setup.
- [Sources](sources.md) records where the project's references and data come from.
- [Architecture decision records](adr/README.md) capture decisions that shape the project.
- [AI use log](ai-notes.md) records assistance and student contributions for the submission disclosure.

## Repository workflow

- Keep all repository content and commit messages in English. Use the root README for the project description and keep working documentation here.
- Make small, focused commits using [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/). Use messages such as `docs: record the evaluation plan`.
- The [Pages workflow](../.github/workflows/pages.yml) runs the tests and Stanford checker on pushes to `main`, then publishes only the standalone `index.html` and the video. Regenerate `index.html` after changing the [app or simulation data](experiment.md#reproduce-locally). Submit the project separately through the Stanford course form.
- Record the research question, initial prediction, data and evaluation plan as they are agreed. Keep source names, URLs, and applicable licenses in `docs/sources.md`.
- Update the relevant documentation alongside changes to the model, evaluation, or submission materials.
