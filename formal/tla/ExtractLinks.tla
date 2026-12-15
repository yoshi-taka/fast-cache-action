---------------- MODULE ExtractLinks ----------------
\* Abstract model of hardlink resolution versus symlink creation in the tar
\* extractor. A hardlink source "s/f" resolves through "s": it is inside the
\* allowed roots while s is a real directory and outside once s is a symlink
\* to an outside directory.
\*
\* RecheckAtLink = FALSE models the old policy: the source was validated when
\* the hardlink entry was parsed. RecheckAtLink = TRUE models re-resolving the
\* source at link time (and rejecting anything through a symlink).
\*
\* With RecheckAtLink = FALSE, TLC finds `Contained` violated two ways:
\*   1. s was already a pre-existing symlink when the entry was parsed
\*      (the parse-time check only knows about archive-created symlinks)
\*   2. s became an archive-created symlink after the entry was parsed
\*      (hardlinks are resolved at the end, after every symlink entry)
\* With RecheckAtLink = TRUE neither trace violates `Contained`.

EXTENDS Naturals, TLC

CONSTANT RecheckAtLink

VARIABLES sKind, sOrigin, pending, linked, outsideLink, rejected

vars == <<sKind, sOrigin, pending, linked, outsideLink, rejected>>

Init ==
  \* A destination may start with s as a real directory or as a symlink
  \* that already existed before extraction.
  /\ sKind \in {"dir", "symlink"}
  /\ sOrigin = IF sKind = "symlink" THEN "pre-existing" ELSE "none"
  /\ pending = FALSE
  /\ linked = FALSE
  /\ outsideLink = FALSE
  /\ rejected = FALSE

\* An archive symlink entry replaces the real directory with a link to an
\* outside directory after the hardlink was parsed.
CreateArchiveSymlink ==
  /\ sKind = "dir"
  /\ sKind' = "symlink"
  /\ sOrigin' = "archive"
  /\ UNCHANGED <<pending, linked, outsideLink, rejected>>

\* Queue a hardlink whose source is s/f. The parse-time check only knows
\* about archive-created symlinks that already exist at this point.
QueueHardlink ==
  /\ ~pending /\ ~linked /\ ~rejected
  /\ ~(sKind = "symlink" /\ sOrigin = "archive")
  /\ pending' = TRUE
  /\ UNCHANGED <<sKind, sOrigin, linked, outsideLink, rejected>>

\* Old policy: no recheck. The link is created at the end from whatever
\* path s/f now resolves to, so a symlink made or seen in between escapes.
ResolveOldThroughSymlink ==
  /\ ~RecheckAtLink
  /\ pending
  /\ sKind = "symlink"
  /\ pending' = FALSE
  /\ outsideLink' = TRUE
  /\ linked' = FALSE
  /\ rejected' = FALSE
  /\ UNCHANGED <<sKind, sOrigin>>

ResolveOldInside ==
  /\ ~RecheckAtLink
  /\ pending
  /\ sKind /= "symlink"
  /\ pending' = FALSE
  /\ linked' = TRUE
  /\ outsideLink' = FALSE
  /\ rejected' = FALSE
  /\ UNCHANGED <<sKind, sOrigin>>

\* New policy: resolve the source again now and reject a symlink bridge.
ResolveNewThroughSymlink ==
  /\ RecheckAtLink
  /\ pending
  /\ sKind = "symlink"
  /\ pending' = FALSE
  /\ rejected' = TRUE
  /\ linked' = FALSE
  /\ outsideLink' = FALSE
  /\ UNCHANGED <<sKind, sOrigin>>

ResolveNewInside ==
  /\ RecheckAtLink
  /\ pending
  /\ sKind /= "symlink"
  /\ pending' = FALSE
  /\ linked' = TRUE
  /\ rejected' = FALSE
  /\ outsideLink' = FALSE
  /\ UNCHANGED <<sKind, sOrigin>>

Next ==
  \/ CreateArchiveSymlink
  \/ QueueHardlink
  \/ ResolveOldThroughSymlink
  \/ ResolveOldInside
  \/ ResolveNewThroughSymlink
  \/ ResolveNewInside

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ sKind \in {"dir", "symlink"}
  /\ sOrigin \in {"none", "archive", "pre-existing"}
  /\ pending \in BOOLEAN
  /\ linked \in BOOLEAN
  /\ outsideLink \in BOOLEAN
  /\ rejected \in BOOLEAN

\* No hardlink is ever created to an inode outside the allowed roots.
Contained == outsideLink = FALSE

\* A rejected source never coexists with a created link.
Sound == rejected => ~linked

=============================================================================
