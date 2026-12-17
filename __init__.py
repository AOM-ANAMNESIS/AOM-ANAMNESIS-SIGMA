"""AOM ANAMNESIS SIGMA — an explicit 1 → 0 schedule for ComfyUI."""
import re

import torch
from comfy_api.latest import ComfyExtension, io

WEB_DIRECTORY = "./js"
DEFAULT = (
    "1.0000, 0.9890, 0.9750, 0.9550, 0.9280, 0.8920, 0.8450, 0.7850, "
    "0.7150, 0.6750, 0.6300, 0.5750, 0.5200, 0.4300, 0.3400, 0.0000"
)


def parse_schedule(text):
    parts = [x.strip() for x in text.split(",")]
    if not 5 <= len(parts) <= 51:
        raise ValueError("Use 5–51 comma-separated values for 4–50 steps.")
    if not all(re.fullmatch(r"(?:0(?:\.[0-9]{1,4})?|1(?:\.0{1,4})?)", x) for x in parts):
        raise ValueError("Use decimal values from 0 to 1 with at most four decimal places.")
    values = [float(x) for x in parts]
    if values[0] != 1 or values[-1] != 0:
        raise ValueError("The first sigma must be 1 and the last sigma must be 0.")
    if any(x <= y for x, y in zip(values, values[1:])):
        raise ValueError("Each sigma must be smaller than the previous one.")
    return values


class AOMAnamnesisSigma(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="AOMAnamnesisSigma",
            display_name="AOM ANAMNESIS SIGMA",
            category="AOM/ANAMNESIS",
            description="Node by AOM Anamnesis. Edit a descending H3 sigma schedule. Connect SIGMAS to SamplerCustomAdvanced.",
            inputs=[io.String.Input("sigmas", default=DEFAULT, multiline=False)],
            outputs=[io.Sigmas.Output()],
        )

    @classmethod
    def execute(cls, sigmas):
        return io.NodeOutput(torch.tensor(parse_schedule(sigmas), dtype=torch.float32, device="cpu"))


class AOMExtension(ComfyExtension):
    async def get_node_list(self):
        return [AOMAnamnesisSigma]


async def comfy_entrypoint():
    return AOMExtension()
