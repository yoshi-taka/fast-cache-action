// Symlink-aware extraction safety.
//
// The extractor accepts an entry only if its lexical target is inside an
// explicitly allowed root AND no archive-created symlink is one of its
// ancestors. This model checks that the second condition is necessary:
// without it, a symlink entry followed by a child entry escapes the root.

module path_safety

enum Comp { normal, dot, dotdot, root }

sig Path {
  comps: seq Comp
}

pred prefix[p, r: Path] {
  #p.comps >= #r.comps and
  all i: r.comps.inds | p.comps[i] = r.comps[i]
}

pred ancestor[a, b: Path] {
  prefix[b, a] and #a.comps < #b.comps
}

pred inside[p, root: Path] {
  prefix[p, root]
}

pred hasDotDot[p: Path] {
  some i: p.comps.inds | p.comps[i] = dotdot
}

abstract sig Entry {
  path: Path
}

sig File extends Entry {}
sig Dir extends Entry {}

sig Symlink extends Entry {
  target: Path
}

pred targetOutside[s: Symlink] {
  not inside[s.target, rootPath]
}

// An entry can be written when it is inside the root and no earlier symlink
// is an ancestor of its path.
pred canWrite[e: File, prior: set Entry] {
  inside[e.path, rootPath]
  no s: prior & Symlink | ancestor[s.path, e.path]
}

// The actual filesystem effect of following an earlier symlink ancestor.
pred escapesViaSymlink[e: File, prior: set Entry] {
  some s: prior & Symlink |
    ancestor[s.path, e.path] and targetOutside[s]
}

// The naive check: lexical prefix only, no symlink-ancestor rejection.
pred naiveCanWrite[e: File, prior: set Entry] {
  inside[e.path, rootPath]
}

// Checks

// With the ancestor check, no write can escape through a symlink.
check NoSymlinkEscape {
  all e: File, prior: set Entry |
    canWrite[e, prior] => not escapesViaSymlink[e, prior]
} for 3 but 4 Int

// Without the ancestor check, Alloy finds a concrete escape.
check NaiveCheckFails {
  all e: File, prior: set Entry |
    naiveCanWrite[e, prior] => not escapesViaSymlink[e, prior]
} for 3 but 4 Int
// expected to fail: this is the counterexample that motivates the check

// A lexical prefix check does not reject `..` components, so a path can
// start with the root and still resolve outside it.
check PrefixRejectsDotDot {
  all p: Path | inside[p, rootPath] => not hasDotDot[p]
} for 3 but 4 Int
// expected to fail: motivates path.resolve + allowed-root comparison

one sig rootPath extends Path {}
fact RootShape {
  #rootPath.comps = 1
  rootPath.comps[0] = root
}

run ShowInside {
  some p: Path | inside[p, rootPath] and #p.comps = 2
} for 4 but 4 Int

run ShowDotDot {
  some p: Path | inside[p, rootPath] and hasDotDot[p]
} for 4 but 4 Int

run ShowEscape {
  some e: File, prior: set Entry |
    naiveCanWrite[e, prior] and escapesViaSymlink[e, prior]
} for 4 but 5 Int
