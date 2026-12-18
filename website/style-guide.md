# Style guide

This guide describes how to write the English docs in `docs/`. Follow it when you write by hand and when you write with Claude Code or another tool.

For anything this guide doesn't cover, follow the [Google developer documentation style guide](https://developers.google.com/style). To translate the docs into Japanese, see [`i18n/ja/README.md`](i18n/ja/README.md) (in Japanese).

## Principles

- **Write for people who are new to robotics.** Explain a term when you first use it, or link to the [Glossary](docs/overview/glossary.mdx).
- **Keep sentences short.** Write one idea per sentence. Short sentences are easier to read and to translate.
- **Be accurate.** Don't guess numbers. Power, current, torque, and safety information can damage equipment or hurt people when it's wrong. If a value isn't known yet, say so.

## Voice and tone

- Address the reader as "you". Use "we" only for Enactic, for example "We don't manufacture the robots."
- Write steps in the imperative: "Connect the power supply", not "You should connect the power supply". Don't write "please" in steps.
- Use the present tense and the active voice.
- Use common contractions such as "don't", "isn't", and "can't". In `:::warning` and `:::danger`, write "Do not" and "Never" for emphasis.
- Write "for example", "that is", and "and so on" instead of "e.g.", "i.e.", and "etc."

## Punctuation and capitalization

- Use the serial comma: "the arms, grippers, and lifter".
- Write headings and page titles (`title` and `sidebar_label` in the front matter) in sentence case: "Set the motor ID", not "Set the Motor ID". Keep the capitalization of names and of the text on screens and buttons, such as "Connect OpenArm KER".
- End a list item with a period if it's a complete sentence.
- Write names as their owners write them:

  | Write | Don't write |
  |---|---|
  | DAMIAO | Damiao, DaMiao |
  | MISUMI | MiSUMi, Misumi |
  | ROS 2 | ROS2 |
  | CAN FD | CAN-FD, CANFD |
  | MuJoCo | Mujoco |
  | GitHub | Github |

## Numbers and units

Follow the International System of Units (SI) and ISO 80000-1, with one exception for `%`.

| Rule | Write | Don't write |
|---|---|---|
| Put a space between a number and its unit. This includes `°C`. | 24 V, 6.0 kg, 2.3 MP, 25 °C | 24V, 6.0kg, 25°C |
| Don't put a space before `%` and the plane angle units `°`, `′`, and `″`. | 70%, 90° | 70 %, 90 ° |
| Write the unit of torque as `N·m`. | 20 N·m | 20 Nm |
| Write a unit, not a bare prefix or a circuit notation. | 1 Mbps, 120 Ω | 1M, 120R |
| Write a range with a hyphen (`-`), not an en dash (`–`), and write the unit once. Write "to" if a value is negative. | 24-48 V, -10 to 40 °C | 24 V-48 V, 24–48 V, -10-40 °C |

Don't change units in code blocks, inline code, CSS, and program output, because they must match the code.

## Markdown and MDX

- **Heading IDs:** every heading has an explicit ID. Don't change an existing ID. See [Heading IDs](README.md#heading-ids).
- **Links:** link to another page with a relative path to its file, such as `../hardware/openarm-2.0/motor.mdx#detailed-specifications`, not with a URL of docs.openarm.dev. The build then checks the link.
- **Inline code:** use it for commands, file names, paths, parameters, and values that you type, such as `can0`.
- **Code blocks:** give the language, such as ` ```bash `. Write the commands so that the reader can copy and run them.
- **Images:** use `<BlockImage>` and describe the image in `alt`.
- **Admonitions:**
  - `:::danger`: a risk of injury.
  - `:::warning`: a risk of damage to equipment or data.
  - `:::note`: information that the reader needs to know but that isn't part of the steps.
  - `:::tip`: optional advice, such as another way to do a step.

  Don't use `:::info`, because it's hard to tell from `:::note`. Don't put what belongs in the body, such as steps, prerequisites, tables, and headings, in an admonition. A reader who skips admonitions must still be able to follow the page.

## Safety

- In a warning, say what can happen and what to do to avoid it.
- Give exact values and conditions instead of vague words such as "high voltage".
- Link to the [Safety Guide](docs/overview/safety-guide.mdx) when a page involves power, motion, or assembly.
