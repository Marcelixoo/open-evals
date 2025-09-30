import re
import json
import math

from dataclasses import dataclass, asdict

from typing import Any, List
from collections import defaultdict

import numpy as np
import pandas as pd


@dataclass
class Configuration:
    
    @property
    def config_as_dict(self):
        """Returns the configuration as a dictionary."""
        return asdict(self)
    
    
def is_numeric(value):
    """
    Check if the given string contains a numeric value.

    Args:
        value (str): The string to check.

    Returns:
        bool: True if the string is numeric, False otherwise.
    """
    if value is None:
        return False

    if isinstance(value, (int, float)):
        return True

    if isinstance(value, str):
        value = value.strip()
        try:
            float(value)
            return True
        except ValueError:
            return False

    return False


def chunks(
    input_list: List[Any], num_chunks: int = None, chunk_size: int = None
) -> List[List[Any]]:
    """Divide a list into chunks. All chunks have the same number of elements, except the last one, which can be
    smaller because it contains the remaining elements after the division."""
    if num_chunks:
        if not 0 < num_chunks <= len(input_list):
            raise ValueError(
                "Number of chunks need to be larger than 0 and "
                "smaller/same as the length of the input list."
            )

        chunk_size = int(math.ceil(len(input_list) / num_chunks))

    return [
        input_list[i : i + chunk_size] for i in range(0, len(input_list), chunk_size)
    ]


def chunks_evenly(input_list: List[Any], num_chunks: int) -> List[List[Any]]:
    """Divide a list into evenly sized chunks. So each chuck size is the same +/- 1 if it is not add up."""
    if not 0 < num_chunks <= len(input_list):
        raise ValueError(
            "Number of chunks need to be larger than 0 and smaller/same as the length of the input list."
        )
    bounds = np.linspace(0, len(input_list), num_chunks + 1)
    return [
        input_list[int(round(lo)) : int(round(hi))]
        for lo, hi in zip(bounds[:-1], bounds[1:])
    ]


def generate_dataframe_chunks(df: pd.DataFrame, chunk_size: int):
    num_chunks = len(df) // chunk_size

    for i in range(num_chunks):
        start = i * chunk_size
        end = start + chunk_size
        yield df[start:end]

    # Handle the remaining rows if the length of df is not divisible by chunk_size
    if len(df) % chunk_size != 0:
        yield df[num_chunks * chunk_size :]


def default_to_regular(default_dict):
    """
    converts default dictionary to regular dictionary recursively
    """
    if isinstance(default_dict, defaultdict):
        default_dict = {k: default_to_regular(v) for k, v in default_dict.items()}
    return default_dict


def rescale_array(array: np.ndarray):
    """
    Rescales a NumPy array with values in the interval -1 and 1 to 0-1.

    Args:
    array: The NumPy array to be rescaled.

    Returns:
    The rescaled NumPy array.
    """
    min_value = array.min()
    max_value = array.max()
    return (array - min_value) / (max_value - min_value)


def parse_api_content(raw: str) -> dict:
    """
    Given a string containing a JSON snippet wrapped in Markdown fences (```json ...```),
    strip out the fences, fix any trailing commas, and return the parsed Python dict.
    """
    # If already a dict or list, return as is
    if isinstance(raw, (dict, list)):
        return raw

    # If not string, try converting to string
    if not isinstance(raw, str):
        raw = str(raw)

    # 1. Extract the part between ```json and ```
    #    The regex below grabs everything between the first "```json" and the next "```"
    # m = re.search(r"```json\s*(.*?)\s*```", raw, re.DOTALL)
    m = re.search(r"```json\s*(.*?)(?:```|$)", raw, re.DOTALL)
    json_part = m.group(1) if m else raw

    # 2. Remove any trailing commas before a closing } or ]
    #    e.g. turns '{"a":1,}' → '{"a":1}'
    json_part = re.sub(r",\s*([}\]])", r"\1", json_part)

    # 3. Load as JSON
    return json.loads(json_part)



def remove_duplicates(dict_list):
    seen = set()
    unique_list = []
    
    for d in dict_list:
        # Convert dict to frozenset of items for hashing
        dict_tuple = frozenset(d.items())
        if dict_tuple not in seen:
            seen.add(dict_tuple)
            unique_list.append(d)
    
    return unique_list