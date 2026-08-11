import os
import re

def load_prompt(name: str, **kwargs) -> str:
    """
    Loads a prompt from a markdown file and injects variables.
    The prompt should be inside <template></template> tags.
    """
    # Assuming prompts are in /scraper/prompts/
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    prompt_path = os.path.join(base_dir, "prompts", f"{name}.md")
    
    if not os.path.exists(prompt_path):
        raise FileNotFoundError(f"Prompt file not found: {prompt_path}")
        
    with open(prompt_path, "r", encoding="utf-8") as f:
        content = f.read()
        
    # Extract template content
    match = re.search(r"<template>(.*?)</template>", content, re.DOTALL)
    if not match:
        raise ValueError(f"No <template> tag found in prompt file: {name}")
        
    template = match.group(1).strip()
    return template.format(**kwargs)
