---------------- MODULE ExtractLinks ----------------
\* Abstract model of hardlink resolution versus symlink creation in the tar
\* extractor. Hardlink sources are "s/f" and "t/f" and resolve through "s"
\* or "t": inside the allowed roots while the component is a real directory,
\* and either outside or still inside once it becomes a symlink.
\*
\* RecheckAtLink = FALSE models the old policy: the source was validated when
\* the hardlink entry was parsed. RecheckAtLink = TRUE models re-resolving the
\* source at link time: a symlink that leaves the allowed roots is rejected,
\* while one that stays inside is still usable.
\*
\* With RecheckAtLink = FALSE, TLC finds `Contained` violated when a symlink
\* to the outside exists at parse time (the parse-time check only knows about
\* archive-created symlinks) or is created afterwards (hardlinks resolve at
\* the end). With RecheckAtLink = TRUE neither trace violates `Contained`.

EXTENDS Naturals, FiniteSets, TLC

CONSTANT RecheckAtLink

VARIABLES sKind, sOrigin, sTarget, queued, linked, rejectedLinks, outsideLink

vars == <<sKind, sOrigin, sTarget, queued, linked, rejectedLinks, outsideLink>>

Links == {"h1", "h2"}

Init ==
  \* A destination may start with s as a real directory or as a symlink
  \* that already existed before extraction, pointing in or out.
  /\ sKind \in {"dir", "symlink"}
  /\ sOrigin = IF sKind = "symlink" THEN "pre-existing" ELSE "none"
  /\ sTarget \in {"inside", "outside"}
  /\ queued = {}
  /\ linked = {}
  /\ outsideLink = FALSE
  /\ rejectedLinks = {}

\* An archive symlink entry replaces the real directory with a link.
CreateArchiveSymlink ==
  /\ sKind = "dir"
  /\ \E target \in {"inside", "outside"} :
       /\ sKind' = "symlink"
       /\ sOrigin' = "archive"
       /\ sTarget' = target
       /\ UNCHANGED <<queued, linked, rejectedLinks, outsideLink>>

\* Queue a hardlink whose source is s/f. The parse-time check only knows
\* about archive-created symlinks that already exist at this point.
QueueHardlink ==
  /\ \E link \in Links :
       /\ link \notin queued \union linked
       /\ Cardinality(queued) < 2
       /\ ~(sKind = "symlink" /\ sOrigin = "archive")
       /\ queued' = queued \union {link}
       /\ UNCHANGED <<sKind, sOrigin, sTarget, linked, rejectedLinks, outsideLink>>

\* Old policy: no recheck. The link is created from whatever path s/f now
\* resolves to, so any symlink in between (in or out) is followed.
ResolveOld ==
  /\ ~RecheckAtLink
  /\ queued /= {}
  /\ \E link \in queued :
       /\ queued' = queued \ {link}
       /\ linked' = linked \union {link}
       /\ outsideLink' = (outsideLink \/ (sKind = "symlink" /\ sTarget = "outside"))
       /\ UNCHANGED <<sKind, sOrigin, sTarget, rejectedLinks>>

\* New policy: resolve the source again now. A symlink escaping the allowed
\* roots is rejected; an inside symlink still resolves to an allowed inode.
ResolveNew ==
  /\ RecheckAtLink
  /\ queued /= {}
  /\ \E link \in queued :
       /\ queued' = queued \ {link}
       /\ IF sKind = "symlink" /\ sTarget = "outside"
          THEN /\ rejectedLinks' = rejectedLinks \union {link}
               /\ linked' = linked
               /\ outsideLink' = FALSE
          ELSE /\ linked' = linked \union {link}
               /\ rejectedLinks' = rejectedLinks
               /\ outsideLink' = FALSE
       /\ UNCHANGED <<sKind, sOrigin, sTarget>>

Next ==
  \/ CreateArchiveSymlink
  \/ QueueHardlink
  \/ ResolveOld
  \/ ResolveNew

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ sKind \in {"dir", "symlink"}
  /\ sOrigin \in {"none", "archive", "pre-existing"}
  /\ sTarget \in {"inside", "outside"}
  /\ queued \subseteq Links
  /\ linked \subseteq Links
  /\ rejectedLinks \subseteq Links
  /\ outsideLink \in BOOLEAN

\* No hardlink is ever created to an inode outside the allowed roots.
Contained == outsideLink = FALSE

\* A link is never both created and rejected.
Sound == linked \cap rejectedLinks = {}

=============================================================================
