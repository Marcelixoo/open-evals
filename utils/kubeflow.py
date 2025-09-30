import glob
from pathlib import Path

from kfp import components


def load_component_spec(pipeline: str, component_name: str):
    """
    Load kubeflow component from a given name
    :param pipeline: Often referred as the pipeline you want to run
    :param component_name
    :return: pipeline component
    """
    pipeline_components_dir = f'{Path(__file__).parents[1] / "pipelines"}'
    component_fn = glob.glob(
        f"{pipeline_components_dir}/{pipeline}/components/{component_name}/component_metadata/*.yaml"
    )[0]
    return components.load_component_from_file(component_fn)
