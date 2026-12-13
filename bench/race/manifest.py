"""Digest content, permissions, second-resolution mtimes and link topology."""
import hashlib
import os
import stat
import sys

MAX_DIFFS = 5

digest = hashlib.sha256()
links = {}


def file_sha256(path):
    with open(path, "rb") as source:
        if hasattr(hashlib, "file_digest"):
            return hashlib.file_digest(source, "sha256")
        result = hashlib.sha256()
        for chunk in iter(lambda: source.read(1 << 20), b""):
            result.update(chunk)
        return result


def walk(path):
    info = os.lstat(path)
    digest.update(repr((path, info.st_mode, info.st_mtime_ns // 10**9)).encode())
    if stat.S_ISDIR(info.st_mode):
        for name in sorted(os.listdir(path)):
            walk(os.path.join(path, name))
    elif stat.S_ISLNK(info.st_mode):
        digest.update(os.readlink(path).encode())
    else:
        if info.st_nlink > 1:
            digest.update(links.setdefault((info.st_dev, info.st_ino), path).encode())
        digest.update(file_sha256(path).digest())


KINDS = {
    stat.S_IFDIR: "dir",
    stat.S_IFREG: "file",
    stat.S_IFLNK: "symlink",
    stat.S_IFIFO: "fifo",
    stat.S_IFCHR: "char",
    stat.S_IFBLK: "block",
    stat.S_IFSOCK: "socket",
}


def snapshot(root):
    """Map relative path -> comparable descriptor, including hardlink groups."""
    entries = {}
    inodes = {}

    def visit(path, rel):
        info = os.lstat(path)
        item = {
            "kind": stat.S_IFMT(info.st_mode),
            "mode": stat.S_IMODE(info.st_mode),
            "mtime": info.st_mtime_ns // 10**9,
        }
        if stat.S_ISDIR(info.st_mode):
            for name in sorted(os.listdir(path)):
                visit(os.path.join(path, name), os.path.join(rel, name) if rel else name)
        elif stat.S_ISLNK(info.st_mode):
            item["target"] = os.readlink(path)
        else:
            if stat.S_ISREG(info.st_mode):
                item["content"] = file_sha256(path).hexdigest()
            if info.st_nlink > 1:
                inodes.setdefault((info.st_dev, info.st_ino), []).append(rel)
        entries[rel] = item

    visit(root, "")
    for members in inodes.values():
        label = min(members)
        for member in members:
            entries[member]["link"] = label
    return entries


def short(value):
    return value[:8] if value else "none"


def describe(reference, candidate):
    expected, actual = snapshot(reference), snapshot(candidate)
    differences = 0
    for path in sorted(set(expected) | set(actual)):
        if path not in actual:
            reasons = ["missing from restored"]
        elif path not in expected:
            reasons = ["extra in restored"]
        else:
            a, b = expected[path], actual[path]
            reasons = []
            if a["kind"] != b["kind"]:
                reasons.append(f"type {KINDS.get(a['kind'], a['kind'])} != {KINDS.get(b['kind'], b['kind'])}")
            else:
                if a["mode"] != b["mode"]:
                    reasons.append(f"mode {a['mode']:04o} != {b['mode']:04o}")
                if a["mtime"] != b["mtime"]:
                    reasons.append(f"mtime {a['mtime']} != {b['mtime']}")
                if a.get("target") != b.get("target"):
                    reasons.append(f"link {a.get('target')!r} != {b.get('target')!r}")
                if a.get("content") != b.get("content"):
                    reasons.append(f"content {short(a.get('content'))} != {short(b.get('content'))}")
                if a.get("link") != b.get("link"):
                    reasons.append(f"hardlink group {a.get('link')!r} != {b.get('link')!r}")
        if reasons:
            differences += 1
            if differences <= MAX_DIFFS:
                print(f"{path or '.'}: {'; '.join(reasons)}")
    if differences > MAX_DIFFS:
        print(f"... {differences - MAX_DIFFS} more differing paths")
    print(f"{differences} differing paths")


if len(sys.argv) == 4 and sys.argv[1] == "--diff":
    describe(sys.argv[2], sys.argv[3])
else:
    walk("tree")
    print(digest.hexdigest())
