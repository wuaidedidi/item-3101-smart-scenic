#!/usr/bin/env python3
"""打包项目为zip文件，排除不需要的文件和目录"""
import os
import zipfile
import sys

PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_NAME = os.path.basename(PROJECT_DIR)
OUTPUT_DIR = os.path.join(os.path.dirname(PROJECT_DIR), "交付产物")

EXCLUDE_DIRS = {
    "node_modules",
    "venv",
    ".venv",
    "__pycache__",
    ".pytest_cache",
    ".git",
    ".playwright-mcp",
    ".windsurf",
    ".agent",
    ".omc",
    "docs",
    "dist",
    ".next",
}

EXCLUDE_FILES = {
    "result.md",
    "rule.md",
    "nul",
    "轨迹.md",
    "项目轨迹.md",
    "CLAUDE.md",
    "pack.py",
    "_start_backend.bat",
    "_start_frontend.bat",
    ".gitignore",
}

EXCLUDE_EXTENSIONS = {
    ".log",
    ".pyc",
    ".pyo",
}


def should_exclude(rel_path):
    parts = rel_path.replace("\\", "/").split("/")
    for part in parts:
        if part in EXCLUDE_DIRS:
            return True
    filename = os.path.basename(rel_path)
    if filename in EXCLUDE_FILES:
        return True
    _, ext = os.path.splitext(filename)
    if ext.lower() in EXCLUDE_EXTENSIONS:
        return True
    return False


def pack_project():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    zip_path = os.path.join(OUTPUT_DIR, f"{PROJECT_NAME}.zip")

    file_count = 0
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(PROJECT_DIR):
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
            for f in files:
                abs_path = os.path.join(root, f)
                rel_path = os.path.relpath(abs_path, PROJECT_DIR)
                if should_exclude(rel_path):
                    continue
                arcname = os.path.join(PROJECT_NAME, rel_path)
                zf.write(abs_path, arcname)
                file_count += 1

    size_mb = os.path.getsize(zip_path) / (1024 * 1024)
    print(f"打包完成: {zip_path}")
    print(f"包含 {file_count} 个文件, 大小 {size_mb:.2f} MB")


if __name__ == "__main__":
    pack_project()
