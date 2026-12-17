# AOM ANAMNESIS SIGMA

**ComfyUI node and editor developed by AOM Anamnesis**

English · [คู่มือภาษาไทย](README.th.md)

Edit the noise levels used by a MiniMax H3 workflow directly on the ComfyUI canvas. Start with a preset, drag one point, type an exact value, or insert a step without shifting the rest of the schedule. A dashed curve shows the reference as you work.

![An 8-step schedule compared with the 15-step reference](curve.svg)

## Install

1. On GitHub, choose **Code → Download ZIP**. Extract the archive.
2. Place the folder containing `__init__.py` and `js/editor.js` inside `ComfyUI/custom_nodes/`. Avoid a second nested copy of the repository folder.
3. Restart the ComfyUI server and hard-refresh the browser. Double-click the canvas and search for **AOM ANAMNESIS SIGMA** under **AOM → ANAMNESIS**.

Requires ComfyUI with the V3 node API and DOM widgets. The backend was checked against ComfyUI 0.49.1. It uses the PyTorch installation supplied with ComfyUI. No additional model weights, LoRA or third-party node pack is required by this node.

## Wire it into your workflow

Save a copy of your working graph. Find **SamplerCustomAdvanced** and replace the cable entering its **sigmas** input with the new node's **SIGMAS** output.

```text
AOM ANAMNESIS SIGMA   SIGMAS ───────▶ sigmas       SamplerCustomAdvanced
KSamplerSelect       SAMPLER ──────▶ sampler
```

Keep the existing noise, guider, sampler and latent connections. To restore your original schedule, reconnect the previous scheduler. A standard KSampler without a `sigmas` input cannot take this cable directly. The node does not set video/audio shift, frame count, FPS, seed or clip duration.

## First run at 8 steps

Select **D**, set **Steps** to **8** and press **Enter**. The editor resamples the curve and should show **9 values**. Alternatively, paste this line into `sigmas`.

```text
1.0000, 0.9768, 0.9348, 0.8626, 0.7500, 0.6581, 0.5613, 0.4188, 0.0000
```

This is an interpolated example derived from D. It is separate from the published 15-step reference. Each adjacent pair represents one denoising transition. The horizontal axis shows sampling progress, not seconds of video. If you have an 8-step budget, check the count again after switching presets or resetting.

## Controls

| Control | What happens |
| --- | --- |
| Preset | A and B use 10 steps, C uses 12 and D uses 15. Selecting a preset replaces the curve and clears locks. |
| Steps / top − and + | Resample the curve over 4–50 transitions. Locked values stay on the curve, though their row numbers can change. |
| Slider / number | Drag a point or enter up to four decimal places and press Enter. Values must remain strictly decreasing from 1 to 0. |
| Row + / − | Insert a midpoint **after** this row or delete this row. Other values stay fixed. Insert is disabled when the gap is too small or the schedule already has 50 steps. |
| Lock | Preserve an interior value during resampling. Unlock before editing or deleting it. Start and End are fixed. |
| Compare | Overlay A, B, C, D or All. Only the solid curve goes to the sampler. |
| Undo / Reset OVI1 | Undo the last editor change in this session, or restore D at 15 steps. Save the workflow to keep the curve and locks. |

### Try inserting instead of resampling

Select **C**. Press the row **+** immediately after each value in the left column. Set the new row to the value on the right.

| After | Insert |
| --- | --- |
| 0.7150 | 0.6750 |
| 0.6300 | 0.5750 |
| 0.5200 | 0.4300 |

The result matches D exactly. Simply changing Steps from 12 to 15 redistributes points and yields a different curve. For a fair test, keep the seed, references, prompt, model, resolution and sampler fixed.

## Troubleshooting

- **Missing node** — Check the folder depth and the ComfyUI startup log. Restart after installation.
- **Only a text field** — Verify that `js/editor.js` is present, then refresh with Ctrl+F5.
- **Rejected input** — Use 5–51 comma-separated decimal values, starting with 1 and ending with 0. Remove duplicates, blank entries and trailing commas.
- **Cannot reduce Steps** — Unlock interior points until the requested number of transitions can accommodate them.

## Credits

**Node implementation, interactive editor and ComfyUI integration** — AOM Anamnesis.

**Schedule reference** — Renz Justin Nguho, OVI1 Studio, [MiniMax H3 Sigma Scheduling Research](https://www.ovi1.net/process/h3-sigma-scheduling/), and the accompanying research log, pp. 5–6. A–D reproduce the reported experimental schedules. OVI1 is credited for the schedules only. Results depend on the model and sampling setup.
