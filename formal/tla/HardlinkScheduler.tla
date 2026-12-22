---------------- MODULE HardlinkScheduler ----------------
\* Ordering model of the parallel deferred-hardlink scheduler
\* (TarExtractor.resolveHardlinks in src/archive/reader.ts).
\*
\* Pending hardlinks keep archive order. A pass launches items in order while
\* the concurrency bound and the conflict predicate allow it; an item whose
\* source does not exist yet completes as "missing" and is retried in the next
\* pass, and a pass repeats only while some item linked successfully.
\*
\* Four items:
\*   1: target t1 <- source s   (s does not exist until item 3 links)
\*   2: target t1 <- source u   (duplicate target, later in the archive)
\*   3: target s  <- source v   (creates item 1's source)
\*   4: target x  <- source y   (independent; can run alongside others)
\*
\* RetryGuard = FALSE models a retry that overwrites a target already written
\* by a later duplicate; TLC must find TargetOrder violated. With
\* RetryGuard = TRUE the earlier retry is superseded and the last duplicate
\* target wins, matching sequential tar application.
\*
\* Checked invariants:
\*   ConflictExclusive  two conflicting items are never in flight together
\*   WindowBound        at most Concurrency items are in flight
\*   TargetOrder        the target owner is the highest linked archive rank
\*
\* This is an abstract model of the scheduler, not a proof of the filesystem
\* code; test/hardlink.test.ts covers the implementation.

EXTENDS Integers, FiniteSets, Sequences, TLC

CONSTANTS Items, Concurrency, RetryGuard

ASSUME Items # {}
ASSUME Concurrency \in Nat /\ Concurrency > 0
ASSUME RetryGuard \in BOOLEAN

\* Paths are component sequences; small integers stand for components.
Target(i) ==
  IF i = 1 \/ i = 2 THEN <<1>>
  ELSE IF i = 3 THEN <<2>>
  ELSE <<5>>

Source(i) ==
  IF i = 1 THEN <<2>>
  ELSE IF i = 2 THEN <<3>>
  ELSE IF i = 3 THEN <<4>>
  ELSE <<6>>

Paths == { Target(i) : i \in Items } \union { Source(i) : i \in Items }
Targets == { Target(i) : i \in Items }

\* Regular archive files that exist before hardlink resolution.
InitPresent == { <<3>>, <<4>>, <<6>> }

Prefix(p, q) == Len(p) =< Len(q) /\ p = SubSeq(q, 1, Len(p))

PathConflict(p, q) == p = q \/ Prefix(p, q) \/ Prefix(q, p)

\* Mirrors TarExtractor.hardlinksConflict.
Conflict(i, j) ==
  i # j /\
  (PathConflict(Target(i), Target(j)) \/
   PathConflict(Target(i), Source(j)) \/
   PathConflict(Target(j), Source(i)))

VARIABLES pending, launched, inflight, linked, present, owner, passProgress,
          deferred

vars == <<pending, launched, inflight, linked, present, owner, passProgress,
          deferred>>

Init ==
  /\ pending = Items
  /\ launched = {}
  /\ inflight = {}
  /\ linked = {}
  /\ present = InitPresent
  /\ owner = [t \in Targets |-> 0]
  /\ passProgress = FALSE
  /\ deferred = FALSE

MinOf(S) == CHOOSE m \in S : \A x \in S : m =< x

\* Launch the first pending item of this pass that does not conflict with an
\* in-flight item.
Launch(i) ==
  /\ i \in pending
  /\ i \notin launched
  /\ i = MinOf(pending \ launched)
  /\ Cardinality(inflight) < Concurrency
  /\ \A j \in inflight : ~Conflict(i, j)
  /\ launched' = launched \union { i }
  /\ inflight' = inflight \union { i }
  /\ UNCHANGED <<pending, linked, present, owner, passProgress, deferred>>

CompleteMissing(i) ==
  /\ i \in inflight
  /\ Source(i) \notin present
  /\ inflight' = inflight \ { i }
  /\ UNCHANGED <<pending, launched, linked, present, owner, passProgress,
                  deferred>>

\* The retry guard: a later archive entry already owns this target.
CompleteSuperseded(i) ==
  /\ i \in inflight
  /\ Source(i) \in present
  /\ RetryGuard
  /\ owner[Target(i)] > i
  /\ inflight' = inflight \ { i }
  /\ pending' = pending \ { i }
  /\ UNCHANGED <<launched, linked, present, owner, passProgress, deferred>>

CompleteLink(i) ==
  /\ i \in inflight
  /\ Source(i) \in present
  /\ ~(RetryGuard /\ owner[Target(i)] > i)
  /\ inflight' = inflight \ { i }
  /\ pending' = pending \ { i }
  /\ linked' = linked \union { i }
  /\ present' = present \union { Target(i) }
  /\ owner' = [owner EXCEPT ![Target(i)] = i]
  /\ passProgress' = TRUE
  /\ UNCHANGED <<launched, deferred>>

\* The pass is drained and made progress: retry the remaining items in order.
NextPass ==
  /\ inflight = {}
  /\ pending \ launched = {}
  /\ pending # {}
  /\ passProgress
  /\ launched' = {}
  /\ passProgress' = FALSE
  /\ UNCHANGED <<pending, inflight, linked, present, owner, deferred>>

\* No progress and nothing in flight: unresolved items are reported.
Defer ==
  /\ inflight = {}
  /\ pending # {}
  /\ pending \ launched = {}
  /\ ~passProgress
  /\ deferred' = TRUE
  /\ UNCHANGED <<pending, launched, inflight, linked, present, owner,
                  passProgress>>

Terminated == inflight = {} /\ (pending = {} \/ deferred)

Finish ==
  /\ Terminated
  /\ UNCHANGED vars

Next ==
  \/ \E i \in Items : Launch(i)
  \/ \E i \in Items : CompleteMissing(i)
  \/ \E i \in Items : CompleteSuperseded(i)
  \/ \E i \in Items : CompleteLink(i)
  \/ NextPass
  \/ Defer
  \/ Finish

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ pending \subseteq Items
  /\ launched \subseteq Items
  /\ inflight \subseteq Items
  /\ linked \subseteq Items
  /\ present \subseteq Paths
  /\ owner \in [Targets -> 0..Cardinality(Items)]
  /\ passProgress \in BOOLEAN
  /\ deferred \in BOOLEAN

ConflictExclusive ==
  \A i, j \in inflight : ~Conflict(i, j)

WindowBound ==
  Cardinality(inflight) =< Concurrency

MaxRank(S) == CHOOSE m \in S : \A x \in S : x =< m

TargetOrder ==
  \A t \in Targets :
    owner[t] = MaxRank({ i \in linked : Target(i) = t } \union { 0 })

=============================================================================
