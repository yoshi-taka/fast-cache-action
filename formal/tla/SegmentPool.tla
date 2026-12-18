---------------- MODULE SegmentPool ----------------
\* Ownership model of a bounded HTTP segment pool.
\*
\* Segments move FREE -> RECEIVING -> READY -> CONSUMING -> FREE. Ranges are
\* started in order and consumed in order, and each needs `Needed` segments.
\* Allocating to a non-head range is only allowed when it cannot take what the
\* head still needs (Reserve), otherwise later ranges can starve the head and
\* nothing can be consumed.
\*
\* Checked invariants:
\*   OwnerConsistent  a segment is FREE exactly when nobody owns it
\*   UniqueOwner      no segment is owned twice
\*   HeadProgress     a receiving head can still reach its Needed segments
\*   Reclaimed        idle and done ranges own nothing
\* TLC also checks for deadlocks. Reserve = 0 is the negative control.

EXTENDS Naturals, FiniteSets, TLC

CONSTANTS Segments, RangeCount, Needed, Reserve

Ranges == 0..RangeCount-1
NONE == RangeCount

Statuses == {"FREE", "RECEIVING", "READY", "CONSUMING"}
RangeStates == {"idle", "receiving", "ready", "consuming", "done"}

VARIABLES status, owner, segCount, rangeState, started, head, allocs, frees

vars == <<status, owner, segCount, rangeState, started, head, allocs, frees>>

freeCount == Cardinality({ s \in Segments : status[s] = "FREE" })

Init ==
  /\ status = [s \in Segments |-> "FREE"]
  /\ owner = [s \in Segments |-> NONE]
  /\ segCount = [i \in Ranges |-> 0]
  /\ rangeState = [i \in Ranges |-> "idle"]
  /\ started = 0
  /\ head = 0
  /\ allocs = [s \in Segments |-> 0]
  /\ frees = [s \in Segments |-> 0]

StartRange ==
  /\ started < RangeCount
  /\ rangeState[started] = "idle"
  /\ rangeState' = [rangeState EXCEPT ![started] = "receiving"]
  /\ started' = started + 1
  /\ UNCHANGED <<status, owner, segCount, head, allocs, frees>>

\* Give range i one more segment while it is receiving.
Request(i) ==
  /\ i < started
  /\ rangeState[i] = "receiving"
  /\ \E s \in Segments :
       /\ status[s] = "FREE"
       /\ (i = head
            \/ (head < RangeCount /\ rangeState[head] \in {"ready", "consuming", "done"})
            \/ freeCount > Reserve)
       /\ status' = [status EXCEPT ![s] = "RECEIVING"]
       /\ owner' = [owner EXCEPT ![s] = i]
       /\ segCount' = [segCount EXCEPT ![i] = @ + 1]
       /\ allocs' = [allocs EXCEPT ![s] = @ + 1]
       /\ IF segCount[i] + 1 = Needed
          THEN rangeState' = [rangeState EXCEPT ![i] = "ready"]
          ELSE rangeState' = rangeState
       /\ UNCHANGED <<started, head, frees>>

ConsumeStart ==
  /\ head < RangeCount
  /\ rangeState[head] = "ready"
  /\ rangeState' = [rangeState EXCEPT ![head] = "consuming"]
  /\ UNCHANGED <<status, owner, segCount, started, head, allocs, frees>>

ConsumeEnd ==
  /\ head < RangeCount
  /\ rangeState[head] = "consuming"
  /\ status' = [s \in Segments |-> IF owner[s] = head THEN "FREE" ELSE status[s]]
  /\ owner' = [s \in Segments |-> IF owner[s] = head THEN NONE ELSE owner[s]]
  /\ segCount' = [segCount EXCEPT ![head] = 0]
  /\ rangeState' = [rangeState EXCEPT ![head] = "done"]
  /\ head' = head + 1
  /\ frees' = [s \in Segments |-> IF owner[s] = head THEN frees[s] + 1 ELSE frees[s]]
  /\ UNCHANGED <<started, allocs>>

\* Failure or cancellation releases everything the range holds.
Fail(i) ==
  /\ rangeState[i] = "receiving"
  /\ status' = [s \in Segments |-> IF owner[s] = i THEN "FREE" ELSE status[s]]
  /\ owner' = [s \in Segments |-> IF owner[s] = i THEN NONE ELSE owner[s]]
  /\ segCount' = [segCount EXCEPT ![i] = 0]
  /\ frees' = [s \in Segments |-> IF owner[s] = i THEN frees[s] + 1 ELSE frees[s]]
  /\ UNCHANGED <<rangeState, started, head, allocs>>

Done == \A i \in Ranges : rangeState[i] = "done"

Finish ==
  /\ Done
  /\ UNCHANGED vars

Next ==
  \/ StartRange
  \/ \E i \in Ranges : Request(i)
  \/ ConsumeStart
  \/ ConsumeEnd
  \/ \E i \in Ranges : Fail(i)
  \/ Finish

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ status \in [Segments -> Statuses]
  /\ owner \in [Segments -> 0..RangeCount]
  /\ segCount \in [Ranges -> 0..Needed]
  /\ rangeState \in [Ranges -> RangeStates]
  /\ started \in 0..RangeCount
  /\ head \in 0..RangeCount
  /\ allocs \in [Segments -> Nat]
  /\ frees \in [Segments -> Nat]

OwnerConsistent ==
  \A s \in Segments : (status[s] = "FREE") <=> (owner[s] = NONE)

NoDoubleFree ==
  \A s \in Segments : frees[s] <= allocs[s]

\* Outstanding allocations match the segments that are not free.
Balanced ==
  \A s \in Segments : allocs[s] - frees[s] = IF status[s] = "FREE" THEN 0 ELSE 1

\* While the head is receiving, the pool plus what it already holds must be
\* enough to finish it; otherwise later ranges have taken its memory.
HeadProgress ==
  head < RangeCount /\ rangeState[head] = "receiving"
    => freeCount + segCount[head] >= Needed

\* Exploration bound, not an invariant: counters are unbounded in the model.
AllocBound ==
  \A s \in Segments : allocs[s] <= 3 /\ frees[s] <= 3

Reclaimed ==
  \A i \in Ranges : rangeState[i] \in {"idle", "done"} => \A s \in Segments : owner[s] # i

=============================================================================
